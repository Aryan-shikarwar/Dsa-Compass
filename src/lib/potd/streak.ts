import { getPotdHistoryKey, STORAGE_SCOPE_EVENT } from "@/lib/storage/account-storage";

export const POTD_STORAGE_KEY = "dsa-compass-potd-history";
export const POTD_STORAGE_EVENT = "dsa-compass-potd-storage";

export type PotdHistoryMap = Record<string, string[]>;

export interface PotdStreakStats {
  currentStreak: number;
  bestStreak: number;
  totalDaysActive: number;
  solvedTodayIds: string[];
  todayCompletedCount: number;
  isStreakAliveToday: boolean;
}

/**
 * Formats a Date into YYYY-MM-DD in local wall-clock time.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(dateKey: string, deltaDays: number): string {
  const [yStr, mStr, dStr] = dateKey.split("-");
  const date = new Date(Number(yStr), Number(mStr) - 1, Number(dStr), 12, 0, 0);
  date.setDate(date.getDate() + deltaDays);
  return getLocalDateKey(date);
}

/**
 * Computes current active POTD streak, best streak, and today's completions
 * from a date-keyed map of solved POTD entry IDs.
 */
export function calculatePotdStreak(
  history: PotdHistoryMap,
  todayKey: string = getLocalDateKey()
): PotdStreakStats {
  const activeDates = Object.keys(history)
    .filter((key) => Array.isArray(history[key]) && history[key]!.length > 0)
    .sort();

  const activeSet = new Set(activeDates);
  const solvedTodayIds = Array.isArray(history[todayKey]) ? [...history[todayKey]!] : [];
  const todayCompletedCount = solvedTodayIds.length;
  const isStreakAliveToday = todayCompletedCount > 0;

  // Compute current streak anchored at today (or yesterday if user hasn't solved one today yet)
  const yesterdayKey = addDays(todayKey, -1);
  let cursor = isStreakAliveToday ? todayKey : activeSet.has(yesterdayKey) ? yesterdayKey : null;
  let currentStreak = 0;

  while (cursor && activeSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Compute historical best consecutive-day run
  let bestStreak = 0;
  let running = 0;
  let prevDate: string | null = null;

  for (const dateKey of activeDates) {
    if (prevDate && addDays(prevDate, 1) === dateKey) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > bestStreak) {
      bestStreak = running;
    }
    prevDate = dateKey;
  }

  return {
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak),
    totalDaysActive: activeDates.length,
    solvedTodayIds,
    todayCompletedCount,
    isStreakAliveToday,
  };
}

export function subscribePotdStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(POTD_STORAGE_EVENT, callback);
  window.addEventListener(STORAGE_SCOPE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(POTD_STORAGE_EVENT, callback);
    window.removeEventListener(STORAGE_SCOPE_EVENT, callback);
  };
}

export function getPotdHistorySnapshot(): string {
  try {
    return localStorage.getItem(getPotdHistoryKey()) || "{}";
  } catch {
    return "{}";
  }
}

export function parsePotdHistory(snapshot: string): PotdHistoryMap {
  try {
    const parsed = JSON.parse(snapshot);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    return parsed as PotdHistoryMap;
  } catch {
    return {};
  }
}

export function markPotdItemSolved(itemId: string, dateKey: string = getLocalDateKey()): void {
  try {
    const key = getPotdHistoryKey();
    const history = parsePotdHistory(getPotdHistorySnapshot());
    const existing = Array.isArray(history[dateKey]) ? history[dateKey]! : [];
    if (!existing.includes(itemId)) {
      history[dateKey] = [...existing, itemId];
      localStorage.setItem(key, JSON.stringify(history));
      window.dispatchEvent(new Event(POTD_STORAGE_EVENT));
    }
  } catch {
    // Ignore storage write errors
  }
}

export function togglePotdItemSolved(itemId: string, dateKey: string = getLocalDateKey()): void {
  try {
    const key = getPotdHistoryKey();
    const history = parsePotdHistory(getPotdHistorySnapshot());
    const existing = Array.isArray(history[dateKey]) ? history[dateKey]! : [];
    if (existing.includes(itemId)) {
      history[dateKey] = existing.filter((id) => id !== itemId);
    } else {
      history[dateKey] = [...existing, itemId];
    }
    localStorage.setItem(key, JSON.stringify(history));
    window.dispatchEvent(new Event(POTD_STORAGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}
