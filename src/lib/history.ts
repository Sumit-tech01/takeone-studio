import { type ReleaseType } from "./schema";

const HISTORY_KEY = "takeone:history";
const MAX_HISTORY = 50;

export interface HistoryItem {
  id: string;
  createdAt: string;
  request: {
    releaseType: ReleaseType;
    topic: string;
    tone?: string;
    language?: string;
  };
  response: {
    titles: string[];
    description: string;
    hashtags: string[];
  };
}

export function loadHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

export function saveHistory(item: HistoryItem): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const existing = loadHistory();
    const updated = [item, ...existing].slice(0, MAX_HISTORY);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return loadHistory();
  }
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}
