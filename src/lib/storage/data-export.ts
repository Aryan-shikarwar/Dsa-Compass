import { z } from "zod";
import {
  getActiveStorageScope,
  getCpSolvedKey,
  getLocalCompletedKey,
  getLocalCompletedPrefix,
  getPotdHistoryKey,
  getScopedKey,
  getSelectedLanguageKey,
  LEGACY_KEYS,
  safeGetStorageItem,
  safeSetStorageItem,
  STORAGE_SCOPE_EVENT,
} from "./account-storage";
import { listAllNotebookEntries } from "./notebook-storage";
import { loadStudyPlan } from "@/lib/learning/study-planner";

export interface WorkspaceExportPayload {
  exportedAt: string;
  scope: string;
  privacyNote: string;
  preferences: {
    selectedLanguage: string | null;
  };
  localCompletedProblemIds: string[];
  competitivePracticeSolvedIds: string[];
  dailyChallengeHistory: Record<string, string[]>;
  studyPlan: ReturnType<typeof loadStudyPlan>;
  codeNotebook: ReturnType<typeof listAllNotebookEntries>;
  contestHistory: Array<Record<string, unknown>>;
  mockInterviewHistory: Array<Record<string, unknown>>;
}

/**
 * Builds an export containing ONLY the active user/guest scope's local workspace data.
 * Never includes credentials, session tokens, cookies, or another account's records.
 */
export function buildWorkspaceExportPayload(): WorkspaceExportPayload {
  const scope = getActiveStorageScope();
  const completedIds: string[] = [];
  let selectedLanguage: string | null = null;
  let cpSolved: string[] = [];
  let potdHistory: Record<string, string[]> = {};

  if (typeof window !== "undefined") {
    try {
      const ls = window.localStorage;
      selectedLanguage = safeGetStorageItem(getSelectedLanguageKey());
      const rawCp = safeGetStorageItem(getCpSolvedKey());
      if (rawCp) {
        const parsed = JSON.parse(rawCp);
        if (Array.isArray(parsed)) cpSolved = parsed;
      }
      const rawPotd = safeGetStorageItem(getPotdHistoryKey());
      if (rawPotd) {
        const parsed = JSON.parse(rawPotd);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          potdHistory = parsed as Record<string, string[]>;
        }
      }
      const donePrefix = getLocalCompletedPrefix();
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (k && k.startsWith(donePrefix) && safeGetStorageItem(k) === "true") {
          completedIds.push(k.slice(donePrefix.length));
        }
      }
    } catch {
      // ignore unavailable storage
    }
  }

  return {
    exportedAt: new Date().toISOString(),
    scope,
    privacyNote:
      "Contains only local workspace data for your active scope. No secrets, tokens, or other accounts are included.",
    preferences: { selectedLanguage },
    localCompletedProblemIds: completedIds,
    competitivePracticeSolvedIds: cpSolved,
    dailyChallengeHistory: potdHistory,
    studyPlan: loadStudyPlan(),
    codeNotebook: listAllNotebookEntries(),
    contestHistory: (() => {
      try {
        const raw = safeGetStorageItem(getScopedKey("dsa-compass-contest-history"));
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch {
        return [];
      }
    })(),
    mockInterviewHistory: (() => {
      try {
        const raw = safeGetStorageItem(getScopedKey("dsa-compass-mock-interviews"));
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch {
        return [];
      }
    })(),
  };
}

function escapeCsvCell(value: string): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildWorkspaceExportCsv(payload: WorkspaceExportPayload): string {
  const lines: string[] = ["category,identifier,detail,timestamp"];

  for (const id of payload.localCompletedProblemIds) {
    lines.push(
      [escapeCsvCell("local_practice_complete"), escapeCsvCell(id), escapeCsvCell("self-reported"), escapeCsvCell(payload.exportedAt)].join(",")
    );
  }
  for (const id of payload.competitivePracticeSolvedIds) {
    lines.push(
      [escapeCsvCell("arena_practice"), escapeCsvCell(id), escapeCsvCell("self-reported"), escapeCsvCell(payload.exportedAt)].join(",")
    );
  }
  for (const [date, ids] of Object.entries(payload.dailyChallengeHistory)) {
    for (const id of ids) {
      lines.push(
        [escapeCsvCell("daily_challenge"), escapeCsvCell(id), escapeCsvCell("self-reported"), escapeCsvCell(date)].join(",")
      );
    }
  }
  for (const [slug, entries] of Object.entries(payload.codeNotebook)) {
    for (const entry of entries) {
      lines.push(
        [
          escapeCsvCell("code_notebook"),
          escapeCsvCell(slug),
          escapeCsvCell(`${entry.language} | ${entry.outcome}`),
          escapeCsvCell(entry.createdAt),
        ].join(",")
      );
    }
  }
  return lines.join("\n");
}

const importWorkspaceSchema = z.object({
  preferences: z
    .object({
      selectedLanguage: z.string().max(32).nullable().optional(),
    })
    .optional(),
  localCompletedProblemIds: z.array(z.string().max(128)).max(500).optional(),
  competitivePracticeSolvedIds: z.array(z.string().max(128)).max(500).optional(),
  dailyChallengeHistory: z
    .record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.array(z.string().max(128)).max(50))
    .optional(),
  studyPlan: z.record(z.string(), z.unknown()).nullable().optional(),
  codeNotebook: z.record(z.string(), z.array(z.record(z.string(), z.unknown()))).optional(),
  contestHistory: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
  mockInterviewHistory: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
});

export interface WorkspaceImportResult {
  ok: boolean;
  importedItems: number;
  error?: string;
}

/**
 * Safely imports a previously exported DSA Compass JSON backup into the ACTIVE
 * storage scope only. Validates schema strictly, ignores unknown/secret keys,
 * and never overwrites existing account data destructively.
 */
export function importWorkspaceExportPayload(rawJson: string): WorkspaceImportResult {
  if (typeof rawJson !== "string" || rawJson.length > 2 * 1024 * 1024) {
    return { ok: false, importedItems: 0, error: "Import file is invalid or exceeds 2 MB limit." };
  }

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(rawJson);
  } catch {
    return { ok: false, importedItems: 0, error: "File is not valid JSON." };
  }

  const parsed = importWorkspaceSchema.safeParse(parsedRaw);
  if (!parsed.success) {
    return { ok: false, importedItems: 0, error: "JSON structure does not match a valid DSA Compass export." };
  }

  const data = parsed.data;
  let importedItems = 0;

  if (data.preferences?.selectedLanguage) {
    const langKey = getSelectedLanguageKey();
    if (safeGetStorageItem(langKey) === null) {
      if (safeSetStorageItem(langKey, data.preferences.selectedLanguage).ok) {
        importedItems++;
      }
    }
  }

  if (data.localCompletedProblemIds) {
    for (const id of data.localCompletedProblemIds) {
      const key = getLocalCompletedKey(id);
      if (safeGetStorageItem(key) === null) {
        if (safeSetStorageItem(key, "true").ok) {
          importedItems++;
        }
      }
    }
  }

  if (data.competitivePracticeSolvedIds) {
    const cpKey = getCpSolvedKey();
    let existing: string[] = [];
    try {
      const raw = safeGetStorageItem(cpKey);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) existing = arr;
      }
    } catch {
      existing = [];
    }
    const merged = new Set([...existing, ...data.competitivePracticeSolvedIds]);
    if (merged.size > existing.length) {
      if (safeSetStorageItem(cpKey, JSON.stringify(Array.from(merged))).ok) {
        importedItems += merged.size - existing.length;
      }
    }
  }

  if (data.dailyChallengeHistory) {
    const potdKey = getPotdHistoryKey();
    let existing: Record<string, string[]> = {};
    try {
      const raw = safeGetStorageItem(potdKey);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === "object" && !Array.isArray(obj)) {
          existing = obj as Record<string, string[]>;
        }
      }
    } catch {
      existing = {};
    }
    let added = 0;
    for (const [dk, ids] of Object.entries(data.dailyChallengeHistory)) {
      const cur = new Set(Array.isArray(existing[dk]) ? existing[dk] : []);
      const before = cur.size;
      for (const id of ids) cur.add(id);
      if (cur.size > before) {
        existing[dk] = Array.from(cur);
        added += cur.size - before;
      }
    }
    if (added > 0 && safeSetStorageItem(potdKey, JSON.stringify(existing)).ok) {
      importedItems += added;
    }
  }

  if (data.studyPlan) {
    const planKey = getScopedKey(LEGACY_KEYS.studyPlan);
    if (safeGetStorageItem(planKey) === null) {
      if (safeSetStorageItem(planKey, JSON.stringify(data.studyPlan)).ok) {
        importedItems++;
      }
    }
  }

  if (data.codeNotebook) {
    const nbKey = getScopedKey(LEGACY_KEYS.codeNotebook);
    if (safeGetStorageItem(nbKey) === null) {
      if (safeSetStorageItem(nbKey, JSON.stringify(data.codeNotebook)).ok) {
        importedItems++;
      }
    }
  }

  const mergeByIdArray = (baseKey: string, incoming: Array<Record<string, unknown>> | undefined) => {
    if (!incoming || incoming.length === 0) return;
    const key = getScopedKey(baseKey);
    let existing: Array<Record<string, unknown>> = [];
    try {
      const raw = safeGetStorageItem(key);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) existing = arr as Array<Record<string, unknown>>;
      }
    } catch {
      existing = [];
    }
    const seenIds = new Set(existing.map((r) => String(r["id"] ?? JSON.stringify(r))));
    let added = 0;
    for (const item of incoming) {
      const itemId = String(item["id"] ?? JSON.stringify(item));
      if (!seenIds.has(itemId)) {
        seenIds.add(itemId);
        existing.push(item);
        added++;
      }
    }
    if (added > 0 && safeSetStorageItem(key, JSON.stringify(existing.slice(0, 50))).ok) {
      importedItems += added;
    }
  };

  mergeByIdArray("dsa-compass-contest-history", data.contestHistory);
  mergeByIdArray("dsa-compass-mock-interviews", data.mockInterviewHistory);

  if (typeof window !== "undefined" && importedItems > 0 && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new Event(STORAGE_SCOPE_EVENT));
  }

  return { ok: true, importedItems };
}
