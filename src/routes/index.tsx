import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight, BookOpenText, CalendarDays, Check, CheckSquare2, ChevronLeft, ChevronRight,
  Circle, Clock3, DatabaseBackup, ExternalLink, FolderKanban, Images, Lightbulb,
  NotebookPen, Plus, Sparkles, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/components/workspace-provider";
import { getLesson, lessons } from "@/data/lessons";
import type { Lesson } from "@/data/types";
import { useProgress, countDone } from "@/lib/progress";
import { createId } from "@/lib/workspace";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "學習首頁｜AI 顧問專家學院" },
    { name: "description", content: "你的繁體中文 AI 學習工作台：34 堂深度課程、個人筆記、月曆待辦、靈感畫廊與學習專案。" },
    { property: "og:title", content: "AI 顧問專家學院｜個人學習工作台" },
    { property: "og:description", content: "在柔和清爽的工作台裡閱讀完整教材、整理筆記並管理學習專案。" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Dashboard,
});

function localDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function CalendarCard() {
  const { data } = useWorkspace();
  const [month, setMonth] = useState(() => new Date(2026, 11, 1));
  const [selected, setSelected] = useState("");
  useEffect(() => setMonth(new Date()), []);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const days = useMemo(() => {
    const first = new Date(year, monthIndex, 1);
    const offset = (first.getDay() + 6) % 7;
    const total = new Date(year, monthIndex + 1, 0).getDate();
    return [...Array<null>(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  }, [year, monthIndex]);
  const selectedItems = selected ? [
    ...data.todos.filter((todo) => todo.dueDate === selected).map((todo) => ({ id: todo.id, title: todo.text, kind: "待辦" })),
    ...data.projects.filter((project) => project.dueDate === selected).map((project) => ({ id: project.id, title: project.title, kind: "專案" })),
  ] : [];

  return (
    <section className="panel p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold"><CalendarDays size={18} className="text-accent" />學習月曆</h2>
        <div className="flex items-center gap-1">
          <button aria-label="上一個月" onClick={() => setMonth(new Date(year, monthIndex - 1, 1))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted"><ChevronLeft size={16} /></button>
          <span className="min-w-24 text-center text-xs font-semibold">{year} 年 {monthIndex + 1} 月</span>
          <button aria-label="下一個月" onClick={() => setMonth(new Date(year, monthIndex + 1, 1))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-7 text-center text-[10px] text-muted-foreground">{["一", "二", "三", "四", "五", "六", "日"].map((day) => <span key={day} className="py-1">{day}</span>)}</div>
      <div className="grid grid-cols-7 gap-y-1">
        {days.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />;
          const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const hasEvent = data.todos.some((todo) => todo.dueDate === key && !todo.done) || data.projects.some((project) => project.dueDate === key && project.status !== "done");
          const today = key === localDateKey(new Date());
          return <button key={key} onClick={() => setSelected(selected === key ? "" : key)} aria-label={`${key}${hasEvent ? "，有學習事項" : ""}`} className={`relative mx-auto grid h-8 w-8 place-items-center rounded-lg text-xs transition ${selected === key ? "bg-primary text-primary-foreground" : today ? "bg-secondary font-bold text-primary" : "hover:bg-muted"}`}>{day}{hasEvent && <span className={`absolute bottom-0.5 h-1 w-1 rounded-full ${selected === key ? "bg-primary-foreground" : "bg-accent"}`} />}</button>;
        })}
      </div>
      {selected && <div className="mt-4 rounded-xl bg-muted p-3"><p className="text-xs font-semibold">{selected}</p>{selectedItems.length ? <ul className="mt-2 space-y-1.5">{selectedItems.map((item) => <li key={item.id} className="text-xs leading-5"><span className="mr-2 text-accent">{item.kind}</span>{item.title}</li>)}</ul> : <p className="mt-1.5 text-xs text-muted-foreground">這天沒有安排，適合自由閱讀。</p>}</div>}
    </section>
  );
}

function TodoCard() {
  const { data, update } = useWorkspace();
  const [text, setText] = useState("");
  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    const todo = { id: createId("todo"), text: text.trim(), done: false, dueDate: "", createdAt: new Date().toISOString() };
    update((current) => ({ ...current, todos: [todo, ...current.todos] }));
    setText(""); toast.success("已加入待辦");
  };
  return (
    <section className="panel p-5">
      <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-base font-bold"><CheckSquare2 size={18} className="text-accent" />待辦事項</h2><span className="text-xs text-muted-foreground">{data.todos.filter((todo) => !todo.done).length} 項待完成</span></div>
      <form onSubmit={add} className="mt-4 flex gap-2"><input value={text} onChange={(e) => setText(e.target.value)} className="field min-w-0" placeholder="新增一個學習待辦…" /><button aria-label="新增待辦" className="grid h-10 w-10 shrink-0 place-items-center self-center rounded-xl bg-primary text-primary-foreground"><Plus size={18} /></button></form>
      <ul className="mt-4 space-y-1">
        {data.todos.slice(0, 6).map((todo) => <li key={todo.id} className="group flex items-center gap-2 rounded-lg px-1 py-2 hover:bg-muted/60">
          <button aria-label={todo.done ? `將 ${todo.text} 標為未完成` : `完成 ${todo.text}`} onClick={() => update((current) => ({ ...current, todos: current.todos.map((item) => item.id === todo.id ? { ...item, done: !item.done } : item) }))} className="shrink-0 text-accent">{todo.done ? <Check size={17} /> : <Circle size={17} />}</button>
          <span className={`min-w-0 flex-1 truncate text-xs ${todo.done ? "text-muted-foreground line-through" : ""}`}>{todo.text}</span>
          {todo.dueDate && <span className="shrink-0 text-[10px] text-muted-foreground">{todo.dueDate.slice(5)}</span>}
          <button aria-label={`刪除待辦 ${todo.text}`} onClick={() => update((current) => ({ ...current, todos: current.todos.filter((item) => item.id !== todo.id) }))} className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100"><Trash2 size={13} /></button>
        </li>)}
      </ul>
    </section>
  );
}

function Dashboard() {
  const { data } = useWorkspace();
  const { map } = useProgress();
  const done = countDone(map);
  const recent = data.recentLessonIds.map(getLesson).filter((lesson): lesson is Lesson => Boolean(lesson));
  const continueLesson = lessons.find((lesson) => map[String(lesson.id)] === "reading") ?? lessons.find((lesson) => map[String(lesson.id)] !== "done") ?? recent[0] ?? lessons[0]!;
  const recentList = recent.length ? recent.slice(0, 4) : lessons.slice(0, 4);
  const shortcuts = [
    { path: "/notes", title: "寫筆記", detail: `${data.notes.length} 則筆記`, icon: NotebookPen },
    { path: "/gallery", title: "收靈感", detail: `${data.gallery.length} 張圖片`, icon: Images },
    { path: "/projects", title: "管專案", detail: `${data.projects.filter((p) => p.status === "active").length} 個進行中`, icon: FolderKanban },
    { path: "/backup", title: "做備份", detail: "匯出 JSON", icon: DatabaseBackup },
  ] as const;

  return (
    <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">
      <section className="home-gradient relative overflow-hidden rounded-3xl border border-card/60 px-6 py-8 shadow-card sm:px-9 sm:py-10">
        <div className="relative z-10 max-w-2xl">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary"><Sparkles size={15} />LINDA · AI LEARNING SPACE</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">今天，想學會什麼？</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-primary/75">從下一堂課開始，理解技術原理、閱讀實戰案例，再自由選擇是否記錄心得。不需要考試，也不必每天完成一堂。</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/lesson/$id" params={{ id: String(continueLesson.id) }} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90">繼續第 {continueLesson.id} 堂<ArrowRight size={17} /></Link>
            <span className="text-xs text-primary/70">已完成 {done} / {lessons.length} 堂</span>
          </div>
          <div className="mt-5 h-1.5 max-w-md overflow-hidden rounded-full bg-card/60"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${done / lessons.length * 100}%` }} /></div>
        </div>
        <div aria-hidden className="absolute -right-8 -top-12 h-56 w-56 rounded-full border-[32px] border-card/25 sm:right-8" /><div aria-hidden className="absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-rose-soft/30 blur-2xl" />
      </section>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.8fr)]">
        <div className="min-w-0 space-y-6">
          <section className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold tracking-wider text-accent">TODAY'S LEARNING</p><h2 className="mt-1 text-xl font-bold">今日學習導航</h2></div><Link to="/lessons" className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary">全部課程<ArrowRight size={14} /></Link></div>
            <Link to="/lesson/$id" params={{ id: String(continueLesson.id) }} className="group mt-5 flex gap-4 rounded-2xl bg-secondary/65 p-4 sm:p-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-card font-serif text-xl font-bold text-primary shadow-sm">{String(continueLesson.id).padStart(2, "0")}</span>
              <div className="min-w-0"><h3 className="text-lg font-bold leading-snug">{continueLesson.title}</h3><p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{continueLesson.summary}</p><p className="mt-3 flex items-center gap-1.5 text-[11px] text-primary"><Clock3 size={13} />約 {continueLesson.minutes} 分鐘<span className="ml-2 flex items-center gap-1 font-semibold">打開教材<ArrowRight size={13} /></span></p></div>
            </Link>
          </section>

          <section className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold"><BookOpenText size={19} className="text-accent" />最近閱讀</h2><span className="text-[11px] text-muted-foreground">{recent.length ? "依最近開啟排序" : "為你推薦的起點"}</span></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {recentList.map((lesson) => <Link key={lesson.id} to="/lesson/$id" params={{ id: String(lesson.id) }} className="group flex min-w-0 items-center gap-3 rounded-xl border p-3 hover:border-accent hover:bg-secondary/35"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted font-serif text-xs font-bold text-primary">{String(lesson.id).padStart(2, "0")}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{lesson.title}</span><span className="mt-1 block text-[10px] text-muted-foreground">{map[String(lesson.id)] === "done" ? "已讀完" : map[String(lesson.id)] === "reading" ? "閱讀中" : "尚未開始"}</span></span><ChevronRight size={15} className="shrink-0 text-muted-foreground" /></Link>)}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2"><Lightbulb size={18} className="text-accent" /><h2 className="text-lg font-bold">快捷連結</h2></div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{shortcuts.map((item) => <Link key={item.path} to={item.path} className="panel group p-4 hover:border-accent"><item.icon size={20} className="text-accent" /><span className="mt-3 block text-sm font-semibold">{item.title}</span><span className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">{item.detail}<ExternalLink size={11} /></span></Link>)}</div>
          </section>
        </div>
        <div className="min-w-0 space-y-6"><CalendarCard /><TodoCard /></div>
      </div>
    </main>
  );
}