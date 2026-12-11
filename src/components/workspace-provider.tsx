import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  WORKSPACE_KEY,
  createSeedWorkspace,
  parseWorkspace,
  type WorkspaceData,
  type WorkspaceTab,
} from "@/lib/workspace";

type WorkspaceContextValue = {
  data: WorkspaceData;
  hydrated: boolean;
  storageError: string;
  update: (recipe: (current: WorkspaceData) => WorkspaceData) => void;
  replace: (next: WorkspaceData) => void;
  resetDemo: () => void;
  markRecent: (id: number) => void;
  openTab: (tab: WorkspaceTab) => void;
  closeTab: (path: string) => void;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<WorkspaceData>(createSeedWorkspace);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    setData(parseWorkspace(localStorage.getItem(WORKSPACE_KEY)));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WORKSPACE_KEY, JSON.stringify(data));
      setStorageError("");
    } catch {
      setStorageError("本機儲存空間不足，請刪除較大的圖片或先匯出備份。此次變更尚未保存。 ");
    }
  }, [data, hydrated]);

  const update = useCallback((recipe: (current: WorkspaceData) => WorkspaceData) => {
    setData((current) => recipe(current));
  }, []);
  const replace = useCallback((next: WorkspaceData) => setData(next), []);
  const resetDemo = useCallback(() => setData(createSeedWorkspace()), []);
  const markRecent = useCallback((id: number) => {
    setData((current) => ({
      ...current,
      recentLessonIds: [id, ...current.recentLessonIds.filter((item) => item !== id)].slice(0, 12),
    }));
  }, []);
  const openTab = useCallback((tab: WorkspaceTab) => {
    setData((current) => ({
      ...current,
      tabs: [...current.tabs.filter((item) => item.path !== tab.path), tab].slice(-12),
    }));
  }, []);
  const closeTab = useCallback((path: string) => {
    setData((current) => ({ ...current, tabs: current.tabs.filter((tab) => tab.path !== path) }));
  }, []);

  const value = useMemo(
    () => ({ data, hydrated, storageError, update, replace, resetDemo, markRecent, openTab, closeTab }),
    [data, hydrated, storageError, update, replace, resetDemo, markRecent, openTab, closeTab],
  );
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}