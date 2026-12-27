import { getScopedKey } from "@/lib/storage/account-storage";

export const NOTEBOOK_STORAGE_BASE_KEY = "dsa-compass-code-notebook";
export const MAX_VERSIONS_PER_PROBLEM = 25;
export const MAX_CODE_CHARS_PER_VERSION = 100_000;

export type NotebookOutcome = "practice-pass" | "practice-fail" | "compile-only" | "manual";

export interface NotebookEntry {
  id: string;
  problemSlug: string;
  language: string;
  code: string;
  outcome: NotebookOutcome;
  passedCount?: number;
  totalCount?: number;
  timeComplexity?: string;
  spaceComplexity?: string;
  explanation?: string;
  isPreferred?: boolean;
  createdAt: string;
}

type NotebookMap = Record<string, NotebookEntry[]>;

function getNotebookStorageKey(userId?: string | null): string {
  return getScopedKey(NOTEBOOK_STORAGE_BASE_KEY, userId);
}

function readNotebookMap(userId?: string | null): NotebookMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(getNotebookStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as NotebookMap;
  } catch {
    return {};
  }
}

function writeNotebookMap(map: NotebookMap, userId?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getNotebookStorageKey(userId), JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

export function listNotebookEntries(problemSlug: string, userId?: string | null): NotebookEntry[] {
  const map = readNotebookMap(userId);
  return Array.isArray(map[problemSlug]) ? map[problemSlug]! : [];
}

export function listAllNotebookEntries(userId?: string | null): NotebookMap {
  return readNotebookMap(userId);
}

export function saveNotebookEntry(
  input: Omit<NotebookEntry, "id" | "createdAt">,
  userId?: string | null
): { ok: true; entry: NotebookEntry } | { ok: false; error: string } {
  if (!input.code.trim()) {
    return { ok: false, error: "Code snapshot cannot be empty." };
  }
  if (input.code.length > MAX_CODE_CHARS_PER_VERSION) {
    return { ok: false, error: "Code snapshot exceeds 100 KB limit." };
  }

  const entry: NotebookEntry = {
    ...input,
    id: `nb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };

  const map = readNotebookMap(userId);
  const existing = Array.isArray(map[input.problemSlug]) ? map[input.problemSlug]! : [];
  // Keep newest first, bounded to MAX_VERSIONS_PER_PROBLEM
  const updated = [entry, ...existing].slice(0, MAX_VERSIONS_PER_PROBLEM);
  map[input.problemSlug] = updated;
  writeNotebookMap(map, userId);

  return { ok: true, entry };
}

export function togglePreferredNotebookEntry(
  problemSlug: string,
  entryId: string,
  userId?: string | null
): NotebookEntry[] {
  const map = readNotebookMap(userId);
  const existing = Array.isArray(map[problemSlug]) ? map[problemSlug]! : [];
  const next = existing.map((e) => ({
    ...e,
    isPreferred: e.id === entryId ? !e.isPreferred : false,
  }));
  map[problemSlug] = next;
  writeNotebookMap(map, userId);
  return next;
}

export function deleteNotebookEntry(
  problemSlug: string,
  entryId: string,
  userId?: string | null
): NotebookEntry[] {
  const map = readNotebookMap(userId);
  const existing = Array.isArray(map[problemSlug]) ? map[problemSlug]! : [];
  const next = existing.filter((e) => e.id !== entryId);
  map[problemSlug] = next;
  writeNotebookMap(map, userId);
  return next;
}

export interface LineDiffRow {
  lineNumber: number;
  kind: "same" | "added" | "removed";
  text: string;
}

/**
 * Simple deterministic line-by-line diff between two saved code versions.
 */
export function diffCodeVersions(olderCode: string, newerCode: string): LineDiffRow[] {
  const oldLines = olderCode.split("\n");
  const newLines = newerCode.split("\n");
  const maxLen = Math.max(oldLines.length, newLines.length);
  const rows: LineDiffRow[] = [];

  for (let i = 0; i < maxLen; i++) {
    const a = oldLines[i];
    const b = newLines[i];
    if (a === b && a !== undefined) {
      rows.push({ lineNumber: i + 1, kind: "same", text: a });
    } else {
      if (a !== undefined) {
        rows.push({ lineNumber: i + 1, kind: "removed", text: a });
      }
      if (b !== undefined) {
        rows.push({ lineNumber: i + 1, kind: "added", text: b });
      }
    }
  }
  return rows;
}
