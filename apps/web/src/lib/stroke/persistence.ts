import type { StrokePath } from "./types";

const STORAGE_KEY = "hand-strokes-local";

export function saveLocalSession(strokes: StrokePath[]) {
  if (typeof window === "undefined") return;
  try {
    const payload = {
      updatedAt: Date.now(),
      strokes
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // noop
  }
}

export function loadLocalSession(): StrokePath[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.strokes ?? [];
  } catch {
    return [];
  }
}

