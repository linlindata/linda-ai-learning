import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import {
  BookOpenText, CalendarDays, DatabaseBackup, FolderKanban, Images, LayoutDashboard,
  LibraryBig, Menu, NotebookPen, Plus, Sparkles, X,
} from "lucide-react";
import { Toaster } from "sonner";
import { getLesson, lessons } from "@/data/lessons";
import { useProgress, countDone } from "@/lib/progress";
import { useWorkspace } from "@/components/workspace-provider";
import { QuickAddDrawer } from "@/components/quick-add-drawer";

const navItems = [
  { path: "/", title: "學習首頁", icon: LayoutDashboard },
  { path: "/lessons", title: "課程總覽", icon: LibraryBig },
  { path: "/notes", title: "個人筆記", icon: NotebookPen },
  { path: "/gallery", title: "靈感畫廊", icon: Images },
  { path: "/projects", title: "學習專案", icon: FolderKanban },
  { path: "/backup", title: "備份與資料", icon: DatabaseBackup },
] as const;

function titleForPath(path: string) {
  if (path.startsWith("/lesson/")) {
    const lesson = getLesson(Number(path.split("/").pop()));
    if (lesson) return `${lesson.id}. ${lesson.title}`;
  }
  return navItems.find((item) => item.path === path)?.title ?? "學習首頁";
}

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { data, storageError, openTab, closeTab } = useWorkspace();
  const { map } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const done = countDone(map);

  useEffect(() => {
    const known = navItems.some((item) => item.path === pathname) || /^\/lesson\/\d+$/.test(pathname);
    if (known) openTab({ path: pathname, title: titleForPath(pathname) });
    setMobileOpen(false);
  }, [pathname, openTab]);

  const go = (path: string) => router.history.push(path);
  const removeTab = (path: string) => {
    closeTab(path);
    if (path === pathname && path !== "/") go("/");
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <Link to="/" className="flex items-center gap-3 px-6 pb-7 pt-7" onClick={() => setMobileOpen(false)}>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-nav text-nav-foreground shadow-sm"><Sparkles size={21} /></span>
        <span className="min-w-0"><span className="block truncate font-serif text-lg font-bold">AI 顧問學院</span><span className="mt-0.5 block text-[11px] tracking-[0.14em] opacity-75">KNOWLEDGE STUDIO</span></span>
      </Link>
      <nav aria-label="主要導覽" className="space-y-1.5 px-3">
        {navItems.map((item) => {
          const active = item.path === "/" ? pathname === "/" : pathname.startsWith(item.path) || (item.path === "/lessons" && pathname.startsWith("/lesson/"));
          return <Link key={item.path} to={item.path} onClick={() => { openTab(item); setMobileOpen(false); }} className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${active ? "bg-nav text-nav-foreground shadow-sm" : "hover:bg-sidebar-hover"}`}><item.icon size={18} className="shrink-0" strokeWidth={active ? 2.2 : 1.8} /><span>{item.title}</span>{item.path === "/lessons" && <span className="ml-auto rounded-full bg-card/45 px-2 py-0.5 text-[10px]">34</span>}</Link>;
        })}
      </nav>
      <div className="mx-5 mt-7 border-t border-nav/15 pt-5">
        <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-2"><BookOpenText size={15} />閱讀進度</span><span className="font-semibold">{done}/{lessons.length}</span></div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-nav/15"><div className="h-full rounded-full bg-nav transition-all" style={{ width: `${done / lessons.length * 100}%` }} /></div>
      </div>
      <div className="mt-auto px-5 pb-6 pt-8">
        <div className="rounded-2xl bg-card/45 p-4 text-xs leading-5"><div className="flex items-center gap-2 font-semibold"><CalendarDays size={15} />自己的步調，持續累積</div><p className="mt-1.5 opacity-75">無考試、無評分。教材、筆記與靈感都留在你的本機工作台。</p></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-nav/35 lg:hidden" onMouseDown={(e) => e.target === e.currentTarget && setMobileOpen(false)}><aside className="h-full w-[min(82vw,19rem)] shadow-2xl">{sidebar}</aside></div>}
      <div className="min-w-0 lg:pl-64">
        <header className="sticky top-0 z-20 bg-nav text-nav-foreground shadow-sm">
          <div className="flex h-16 items-center gap-2 px-3 sm:px-5">
            <button onClick={() => setMobileOpen(true)} aria-label="開啟導覽選單" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-nav-hover lg:hidden"><Menu size={21} /></button>
            <div className="flex min-w-0 flex-1 items-end gap-1 self-stretch overflow-x-auto pt-3 [scrollbar-width:none]">
              {data.tabs.map((tab) => {
                const active = tab.path === pathname;
                return <div key={tab.path} className={`group flex h-11 min-w-32 max-w-56 shrink-0 items-center rounded-t-xl text-xs ${active ? "bg-background text-foreground" : "bg-nav-hover/55 text-nav-foreground/80 hover:bg-nav-hover"}`}>
                  <button onClick={() => go(tab.path)} className="min-w-0 flex-1 truncate px-3.5 py-3 text-left">{tab.title}</button>
                  {tab.path !== "/" && <button onClick={() => removeTab(tab.path)} aria-label={`關閉分頁 ${tab.title}`} className="mr-2 grid h-6 w-6 shrink-0 place-items-center rounded-md opacity-60 hover:bg-muted hover:opacity-100"><X size={13} /></button>}
                </div>;
              })}
            </div>
            <button onClick={() => setQuickOpen(true)} className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-accent px-3 text-xs font-semibold text-accent-foreground shadow-sm hover:bg-accent/90 sm:px-4"><Plus size={17} /><span className="hidden sm:inline">快速新增</span></button>
          </div>
        </header>
        {storageError && <p role="alert" className="bg-destructive px-4 py-2 text-center text-xs text-destructive-foreground">{storageError}</p>}
        <div className="min-w-0">{children}</div>
      </div>
      <QuickAddDrawer open={quickOpen} onClose={() => setQuickOpen(false)} />
      <Toaster position="bottom-center" richColors closeButton />
    </div>
  );
}