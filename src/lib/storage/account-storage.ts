export const STORAGE_SCOPE_KEY = "dsa-compass-active-scope";
export const STORAGE_SCOPE_EVENT = "dsa-compass-storage-scope";

const GUEST_SCOPE = "guest";

export const LEGACY_KEYS = {
  selectedLanguage: "dsa-compass-selected-language",
  cpSolvedIds: "dsa-compass-cp-solved-ids",
  potdHistory: "dsa-compass-potd-history",
  codeDraftPrefix: "dsa-compass-code-draft:",
  localCompletedPrefix: "dsa-compass-local-completed:",
  codeNotebook: "dsa-compass-code-notebook",
  studyPlan: "dsa-compass-study-plan",
} as const;

export interface StorageWriteResult {
  ok: boolean;
  error?: "unavailable" | "quota_exceeded" | "unknown";
}

function getSafeLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function safeGetStorageItem(key: string): string | null {
  const ls = getSafeLocalStorage();
  if (!ls) return null;
  try {
    return ls.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorageItem(key: string, value: string): StorageWriteResult {
  const ls = getSafeLocalStorage();
  if (!ls) return { ok: false, error: "unavailable" };
  try {
    ls.setItem(key, value);
    return { ok: true };
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED") {
      return { ok: false, error: "quota_exceeded" };
    }
    return { ok: false, error: "unknown" };
  }
}

export function safeRemoveStorageItem(key: string): StorageWriteResult {
  const ls = getSafeLocalStorage();
  if (!ls) return { ok: false, error: "unavailable" };
  try {
    ls.removeItem(key);
    return { ok: true };
  } catch {
    return { ok: false, error: "unknown" };
  }
}

export function subscribeActiveStorageScope(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_SCOPE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_SCOPE_EVENT, callback);
  };
}

export function normalizeScope(userId?: string | null): string {
  const trimmed = userId?.trim();
  if (!trimmed) return GUEST_SCOPE;
  // Keep localStorage keys predictable and free of delimiter collisions
  return `user:${trimmed.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}

export function getActiveStorageScope(): string {
  return safeGetStorageItem(STORAGE_SCOPE_KEY) || GUEST_SCOPE;
}

export function setActiveStorageScope(userId?: string | null): string {
  const nextScope = normalizeScope(userId);
  const previousScope = safeGetStorageItem(STORAGE_SCOPE_KEY);
  safeSetStorageItem(STORAGE_SCOPE_KEY, nextScope);
  if (
    typeof window !== "undefined" &&
    previousScope !== nextScope &&
    typeof window.dispatchEvent === "function"
  ) {
    window.dispatchEvent(new Event(STORAGE_SCOPE_EVENT));
  }
  return nextScope;
}

export function getScopedKey(baseKey: string, userId?: string | null): string {
  const scope = userId !== undefined ? normalizeScope(userId) : getActiveStorageScope();
  return `${baseKey}:${scope}`;
}

export function getCodeDraftKey(problemId: string, lang: string, userId?: string | null): string {
  const scope = userId !== undefined ? normalizeScope(userId) : getActiveStorageScope();
  return `${LEGACY_KEYS.codeDraftPrefix}${scope}:${problemId}:${lang}`;
}

export function getLocalCompletedPrefix(userId?: string | null): string {
  const scope = userId !== undefined ? normalizeScope(userId) : getActiveStorageScope();
  return `${LEGACY_KEYS.localCompletedPrefix}${scope}:`;
}

export function getLocalCompletedKey(problemId: string, userId?: string | null): string {
  return `${getLocalCompletedPrefix(userId)}${problemId}`;
}

export function getCpSolvedKey(userId?: string | null): string {
  return getScopedKey(LEGACY_KEYS.cpSolvedIds, userId);
}

export function getPotdHistoryKey(userId?: string | null): string {
  return getScopedKey(LEGACY_KEYS.potdHistory, userId);
}

export function getSelectedLanguageKey(userId?: string | null): string {
  return getScopedKey(LEGACY_KEYS.selectedLanguage, userId);
}

function collectGuestMigrationPairs(
  userId: string
): Array<{ fromKey: string; toKey: string }> {
  const ls = getSafeLocalStorage();
  if (!ls || !userId.trim()) return [];
  const userScope = normalizeScope(userId);
  const pairs: Array<{ fromKey: string; toKey: string }> = [
    { fromKey: LEGACY_KEYS.selectedLanguage, toKey: getSelectedLanguageKey(userId) },
    { fromKey: getSelectedLanguageKey(null), toKey: getSelectedLanguageKey(userId) },
    { fromKey: LEGACY_KEYS.cpSolvedIds, toKey: getCpSolvedKey(userId) },
    { fromKey: getCpSolvedKey(null), toKey: getCpSolvedKey(userId) },
    { fromKey: LEGACY_KEYS.potdHistory, toKey: getPotdHistoryKey(userId) },
    { fromKey: getPotdHistoryKey(null), toKey: getPotdHistoryKey(userId) },
    {
      fromKey: getScopedKey(LEGACY_KEYS.codeNotebook, null),
      toKey: getScopedKey(LEGACY_KEYS.codeNotebook, userId),
    },
    {
      fromKey: getScopedKey(LEGACY_KEYS.studyPlan, null),
      toKey: getScopedKey(LEGACY_KEYS.studyPlan, userId),
    },
  ];

  let keys: string[] = [];
  try {
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k) keys.push(k);
    }
  } catch {
    keys = [];
  }

  const guestDraftPrefix = `${LEGACY_KEYS.codeDraftPrefix}${GUEST_SCOPE}:`;
  const guestDonePrefix = `${LEGACY_KEYS.localCompletedPrefix}${GUEST_SCOPE}:`;

  for (const key of keys) {
    if (key.startsWith(guestDraftPrefix)) {
      const suffix = key.slice(guestDraftPrefix.length);
      pairs.push({
        fromKey: key,
        toKey: `${LEGACY_KEYS.codeDraftPrefix}${userScope}:${suffix}`,
      });
    } else if (key.startsWith(guestDonePrefix)) {
      const suffix = key.slice(guestDonePrefix.length);
      pairs.push({
        fromKey: key,
        toKey: `${LEGACY_KEYS.localCompletedPrefix}${userScope}:${suffix}`,
      });
    }
  }

  return pairs;
}

/**
 * Counts how many guest-scoped (or legacy unscoped) local keys could be safely
 * migrated to the given authenticated user without overwriting existing data.
 */
export function countUnmigratedGuestKeys(userId: string): number {
  if (!userId.trim()) return 0;
  const pairs = collectGuestMigrationPairs(userId);
  const seenTargets = new Set<string>();
  let count = 0;
  for (const { fromKey, toKey } of pairs) {
    if (fromKey === toKey || seenTargets.has(toKey)) continue;
    const val = safeGetStorageItem(fromKey);
    if (val !== null && safeGetStorageItem(toKey) === null) {
      seenTargets.add(toKey);
      count++;
    }
  }
  return count;
}

/**
 * Deliberately copies guest-scoped local progress into an authenticated user's
 * namespace WITHOUT deleting the original guest records or overwriting any
 * existing records belonging to the target user.
 */
export function migrateGuestStorageToUser(userId: string): {
  migratedKeys: number;
  failedKeys: number;
} {
  if (typeof window === "undefined" || !userId.trim()) {
    return { migratedKeys: 0, failedKeys: 0 };
  }

  let migratedKeys = 0;
  let failedKeys = 0;
  const pairs = collectGuestMigrationPairs(userId);

  for (const { fromKey, toKey } of pairs) {
    if (fromKey === toKey) continue;
    const val = safeGetStorageItem(fromKey);
    if (val !== null && safeGetStorageItem(toKey) === null) {
      const res = safeSetStorageItem(toKey, val);
      if (res.ok) {
        migratedKeys++;
      } else {
        failedKeys++;
      }
    }
  }

  if (migratedKeys > 0 && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new Event(STORAGE_SCOPE_EVENT));
  }

  return { migratedKeys, failedKeys };
}
