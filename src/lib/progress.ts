import { useEffect, useState, useCallback } from "react";

export const PROGRESS_KEY = "aiacademy-progress-v1";
export type Status = "unread" | "reading" | "done";
export type ProgressMap = Record<string, Status>;

export function parseProgress(raw: string | null): ProgressMap {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function setStatus(map: ProgressMap, id: string, s: Status): ProgressMap {
  const next = { ...map };
  if (s === "unread") delete next[id];
  else next[id] = s;
  return next;
}

export function countDone(map: ProgressMap) {
  return Object.values(map).filter((s) => s === "done").length;
}

export function useProgress() {
  const [map, setMap] = useState<ProgressMap>({});
  useEffect(() => {
    const sync = () => setMap(parseProgress(localStorage.getItem(PROGRESS_KEY)));
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("aiacademy-progress-import", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("aiacademy-progress-import", sync);
    };
  }, []);
  const update = useCallback((id: string, s: Status) => {
    setMap((m) => {
      const n = setStatus(m, id, s);
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(n));
      window.dispatchEvent(new CustomEvent("aiacademy-progress-import"));
      return n;
    });
  }, []);
  return { map, update };
}