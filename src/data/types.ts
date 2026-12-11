export type Lesson = {
  id: number;
  cat: string;
  title: string;
  summary: string;
  minutes: number;
  principle: string[];
  arch: [string, string][];
  steps: string[];
  caseIntro: string;
  caseSteps: string[];
  sheet?: string;
  pitfalls: string[];
  videos: string[];
};

export const categories = [
  { key: "prompt", name: "Prompt 與 LLM 基礎" },
  { key: "tools", name: "Claude 與 Codex" },
  { key: "agent", name: "Agent 與 MCP" },
  { key: "rag", name: "RAG 與 LLM API" },
  { key: "data", name: "Python 與 SQL" },
  { key: "biz", name: "企業導入與治理" },
] as const;

export function L(
  id: number, cat: string, title: string, summary: string, minutes: number,
  principle: string[], arch: [string, string][], steps: string[],
  caseIntro: string, caseSteps: string[], pitfalls: string[], videos: string[], sheet?: string,
): Lesson {
  return { id, cat, title, summary, minutes, principle, arch, steps, caseIntro, caseSteps, pitfalls, videos, ...(sheet === undefined ? {} : { sheet }) };
}