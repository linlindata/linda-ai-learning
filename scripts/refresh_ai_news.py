import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
queries={'模型發布':'AI 模型 OR 大語言模型','工具更新':'ChatGPT OR Claude OR Gemini OR AI工具','Agent 與 MCP':'AI Agent OR MCP 人工智慧','企業應用':'企業 AI 導入','研究技術':'人工智慧 研究 OR AI 技術'}
def collect(pair):
    cat,q=pair
    url='https://news.google.com/rss/search?'+urllib.parse.urlencode({'q':q+' when:7d','hl':'zh-TW','gl':'TW','ceid':'TW:zh-Hant'})
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
    with urllib.request.urlopen(req,timeout=25) as res:
        root=ET.fromstring(res.read(4000000))
    out=[]
    for x in root.findall('./channel/item')[:35]:
        try:
            link=x.findtext('link','')
            if not link.startswith('https://news.google.com/'): continue
            out.append(dict(title=x.findtext('title',''),url=link,date=parsedate_to_datetime(x.findtext('pubDate')).isoformat(),source=x.findtext('source','Google News'),cat=cat))
        except (ValueError,TypeError): continue
    return out
items={}
p=Path('ai-news.json')
if p.exists():
    for x in json.loads(p.read_text()).get('items',[]): items[x['url']]=x
errors=[]
with ThreadPoolExecutor(max_workers=5) as pool:
    jobs=[pool.submit(collect,pair) for pair in queries.items()]
    for job in jobs:
        try:
            for x in job.result(): items[x['url']]=x
        except Exception as e: errors.append(str(e))
if len(errors)==len(queries): raise RuntimeError(str(errors))
p.write_text(json.dumps({'updated':datetime.now(timezone.utc).isoformat(),'errors':errors,'items':sorted(items.values(),key=lambda x:x['date'],reverse=True)[:500]},ensure_ascii=False,indent=2))
print(len(items),errors)
