import { z } from "zod";
import type { ProgressMap } from "@/lib/progress";

export const WORKSPACE_KEY = "aiacademy-workspace-v1";
export const BACKUP_APP = "ai-advisor-academy";

export type ProjectStatus = "planned" | "active" | "done";
export type Note = {
  id: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};
export type GalleryItem = {
  id: string;
  title: string;
  caption: string;
  image: string;
  createdAt: string;
};
export type LearningProject = {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  url: string;
  createdAt: string;
  updatedAt: string;
};
export type Todo = {
  id: string;
  text: string;
  done: boolean;
  dueDate: string;
  createdAt: string;
};
export type WorkspaceTab = { path: string; title: string };
export type WorkspaceData = {
  version: 1;
  notes: Note[];
  gallery: GalleryItem[];
  projects: LearningProject[];
  todos: Todo[];
  recentLessonIds: number[];
  tabs: WorkspaceTab[];
};
export type Backup = { workspace: WorkspaceData; progress: ProgressMap };

const iso = "2026-12-01T09:00:00.000Z";
const demoImage = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#B9D5E7"/><stop offset=".55" stop-color="#E8E9E1"/><stop offset="1" stop-color="#E9C5CF"/></linearGradient></defs><rect width="1200" height="800" rx="48" fill="url(#g)"/><circle cx="920" cy="190" r="180" fill="#fff" opacity=".35"/><rect x="150" y="150" width="560" height="390" rx="28" fill="#fff" opacity=".72"/><rect x="205" y="210" width="250" height="24" rx="12" fill="#6395BC"/><rect x="205" y="275" width="430" height="16" rx="8" fill="#A8BAC6"/><rect x="205" y="320" width="360" height="16" rx="8" fill="#C4CED3"/><rect x="205" y="405" width="150" height="70" rx="18" fill="#D9A7B6" opacity=".75"/><rect x="380" y="405" width="150" height="70" rx="18" fill="#6395BC" opacity=".75"/></svg>`,
)}`;

const noteSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  body: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
});
const gallerySchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  caption: z.string(),
  image: z.string().startsWith("data:image/"),
  createdAt: z.string(),
});
const projectSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string(),
  status: z.enum(["planned", "active", "done"]),
  dueDate: z.string(),
  url: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
const todoSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  done: z.boolean(),
  dueDate: z.string(),
  createdAt: z.string(),
});
const tabSchema = z.object({ path: z.string().startsWith("/"), title: z.string() });
export const workspaceSchema = z.object({
  version: z.literal(1),
  notes: z.array(noteSchema),
  gallery: z.array(gallerySchema),
  projects: z.array(projectSchema),
  todos: z.array(todoSchema),
  recentLessonIds: z.array(z.number().int().positive()),
  tabs: z.array(tabSchema),
});
const progressSchema = z.record(z.string(), z.enum(["unread", "reading", "done"]));
const backupSchema = z.object({
  app: z.literal(BACKUP_APP),
  version: z.literal(1),
  exportedAt: z.string(),
  workspace: workspaceSchema,
  progress: progressSchema,
});

export function createSeedWorkspace(): WorkspaceData {
  return {
    version: 1,
    notes: [
      {
        id: "demo-note-prompt",
        title: "示範｜Prompt 設計檢查清單",
        body: "## 開始前先確認\n\n- **角色**：AI 要扮演誰？\n- **任務**：只描述一個明確成果\n- **限制**：語氣、長度與不可臆測的資訊\n\n> 先用小型虛構案例驗證，再套用到真實流程。\n\n`清楚輸入 → 穩定輸出 → 人工檢查`",
        tags: ["Prompt", "示範"],
        createdAt: iso,
        updatedAt: iso,
      },
      {
        id: "demo-note-rag",
        title: "示範｜RAG 知識庫觀察",
        body: "檢索品質比文件數量更重要。先建立一組已知答案的測試問題，記錄召回段落與答案是否一致。\n\n### 本週嘗試\n\n1. 清理重複文件\n2. 調整切段大小\n3. 保留引用來源",
        tags: ["RAG", "學習紀錄"],
        createdAt: iso,
        updatedAt: iso,
      },
    ],
    gallery: [
      {
        id: "demo-gallery-dashboard",
        title: "示範｜柔藍學習儀表板",
        caption: "以霧藍、米白與淡粉組成的虛構版面靈感。",
        image: demoImage,
        createdAt: iso,
      },
    ],
    projects: [
      {
        id: "demo-project-retail",
        title: "示範｜門市商品知識助手",
        description: "整理虛構商品 FAQ，練習建立可引用的零售知識庫。",
        status: "active",
        dueDate: "2026-12-18",
        url: "https://example.com/demo-retail-project",
        createdAt: iso,
        updatedAt: iso,
      },
      {
        id: "demo-project-sheet",
        title: "示範｜Google Sheets 營運報表",
        description: "以虛構門市資料練習 SQL 分組與每週摘要。",
        status: "planned",
        dueDate: "2026-12-25",
        url: "",
        createdAt: iso,
        updatedAt: iso,
      },
    ],
    todos: [
      { id: "demo-todo-1", text: "複習 MCP 工具權限", done: false, dueDate: "2026-12-09", createdAt: iso },
      { id: "demo-todo-2", text: "整理三個 Prompt 反例", done: false, dueDate: "2026-12-12", createdAt: iso },
      { id: "demo-todo-3", text: "閱讀第 1 堂課", done: true, dueDate: "", createdAt: iso },
    ],
    recentLessonIds: [],
    tabs: [{ path: "/", title: "學習首頁" }],
  };
}

export function createId(prefix: string) {
  const value = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${value}`;
}

export function parseWorkspace(raw: string | null): WorkspaceData {
  if (!raw) return createSeedWorkspace();
  try {
    return workspaceSchema.parse(JSON.parse(raw));
  } catch {
    return createSeedWorkspace();
  }
}

export function serializeBackup(workspace: WorkspaceData, progress: ProgressMap, exportedAt = new Date().toISOString()) {
  return JSON.stringify({ app: BACKUP_APP, version: 1, exportedAt, workspace, progress }, null, 2);
}

export function parseBackup(raw: string): Backup {
  const parsed = backupSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) throw new Error("備份格式不符，請選擇由本網站匯出的 JSON 檔案。");
  return { workspace: parsed.data.workspace, progress: parsed.data.progress };
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]) {
  const map = new Map(current.map((item) => [item.id, item]));
  incoming.forEach((item) => map.set(item.id, item));
  return [...map.values()];
}

export function mergeWorkspace(current: WorkspaceData, incoming: WorkspaceData): WorkspaceData {
  const tabMap = new Map(current.tabs.map((tab) => [tab.path, tab]));
  incoming.tabs.forEach((tab) => tabMap.set(tab.path, tab));
  return {
    version: 1,
    notes: mergeById(current.notes, incoming.notes),
    gallery: mergeById(current.gallery, incoming.gallery),
    projects: mergeById(current.projects, incoming.projects),
    todos: mergeById(current.todos, incoming.todos),
    recentLessonIds: [...new Set([...incoming.recentLessonIds, ...current.recentLessonIds])].slice(0, 12),
    tabs: [...tabMap.values()].slice(-12),
  };
}

export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("請選擇 JPG、PNG、GIF 或 WebP 圖片。"));
      return;
    }
    if (file.size > 1_500_000) {
      reject(new Error("圖片請小於 1.5 MB，避免超出瀏覽器本機儲存容量。"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("圖片讀取失敗。"));
    reader.onerror = () => reject(new Error("圖片讀取失敗，請重新選擇。"));
    reader.readAsDataURL(file);
  });
}