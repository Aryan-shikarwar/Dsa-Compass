import { COMPETITIVE_PROBLEMS, type CompetitiveProblem } from "./competitive-catalog";
import { getCpSolvedKey, STORAGE_SCOPE_EVENT } from "@/lib/storage/account-storage";

export const CP_STORAGE_KEY = "dsa-compass-cp-solved-ids";
export const CP_STORAGE_EVENT = "dsa-compass-cp-storage";

const TIER_BASE_DELTA: Record<number, number> = {
  800: 8,
  900: 11,
  1000: 15,
  1100: 19,
  1200: 24,
  1300: 30,
  1400: 37,
  1500: 44,
};

export interface CompetitiveRatingProfile {
  /** Platform-specific DSA Compass Arena XP (NOT an official Codeforces or CSES rating). */
  rating: number;
  baseRating: number;
  ratingGained: number;
  solvedCount: number;
  maxSolvedRating: number | null;
  rankTitle: "Newbie" | "Apprentice" | "Pupil" | "Specialist" | "Expert" | "Candidate Master";
  rankColorClass: string;
  badgeVariant: "neutral" | "easy" | "info" | "brand" | "medium" | "hard";
  nextRankTitle: string | null;
  pointsToNextRank: number;
}

/**
 * Computes the DSA Compass Arena XP awarded for completing a problem in the practice ladder.
 * Based on official Codeforces rating when present, or the ladder tier for unrated CSES tasks.
 * Never represents an official competitive programming rating delta.
 */
export function getQuestionRatingDelta(
  problem: Pick<CompetitiveProblem, "rating" | "order" | "level">
): number {
  const effectiveTier = problem.rating ?? 700 + problem.level * 100;
  const tierDelta =
    TIER_BASE_DELTA[effectiveTier] ?? Math.max(8, Math.round((effectiveTier - 600) / 20));
  return tierDelta;
}

/**
 * Returns the official platform difficulty rating (never artificially incremented).
 * Returns null for platforms without an official rating (e.g., CSES).
 */
export function getEffectiveQuestionRating(
  problem: Pick<CompetitiveProblem, "rating">
): number | null {
  return problem.rating;
}

/**
 * Returns the explicit DSA Compass Estimated Practice Tier (separate from official ratings).
 */
export function getEstimatedPracticeTier(
  problem: Pick<CompetitiveProblem, "level">
): string {
  return `Practice Tier ${problem.level} / 7`;
}

/**
 * Formats a problem's official rating honestly for UI display.
 */
export function formatOfficialRating(
  problem: Pick<CompetitiveProblem, "rating" | "platform">
): string {
  if (problem.rating === null) {
    return "Not rated";
  }
  return problem.platform === "codeforces" ? `CF ${problem.rating}` : String(problem.rating);
}

/**
 * Computes an idempotent breakdown of DSA Compass Arena XP awards.
 * Each unique canonical problem ID can award XP at most once.
 */
export function computeArenaXpBreakdown(solvedIds: ReadonlySet<string>): {
  uniqueSolvedIds: string[];
  totalXp: number;
  awards: Array<{ problemId: string; xp: number }>;
} {
  const seen = new Set<string>();
  const awards: Array<{ problemId: string; xp: number }> = [];
  let totalXp = 0;

  for (const prob of COMPETITIVE_PROBLEMS) {
    if (solvedIds.has(prob.id) && !seen.has(prob.id)) {
      seen.add(prob.id);
      const xp = getQuestionRatingDelta(prob);
      awards.push({ problemId: prob.id, xp });
      totalXp += xp;
    }
  }

  return {
    uniqueSolvedIds: Array.from(seen),
    totalXp,
    awards,
  };
}

/**
 * Calculates the user's independent Competitive Programming Rating based strictly
 * on the set of competitive problems solved (kept separate from DSA sheet progress).
 */
export function computeCompetitiveRatingProfile(
  solvedIds: ReadonlySet<string>
): CompetitiveRatingProfile {
  const baseRating = 800;
  let ratingGained = 0;
  let maxSolvedRating: number | null = null;
  let solvedCount = 0;

  for (const prob of COMPETITIVE_PROBLEMS) {
    if (solvedIds.has(prob.id)) {
      solvedCount += 1;
      ratingGained += getQuestionRatingDelta(prob);
      const effectiveRating = getEffectiveQuestionRating(prob);
      if (
        effectiveRating !== null &&
        (maxSolvedRating === null || effectiveRating > maxSolvedRating)
      ) {
        maxSolvedRating = effectiveRating;
      }
    }
  }

  const rating = baseRating + ratingGained;

  let rankTitle: CompetitiveRatingProfile["rankTitle"] = "Newbie";
  let rankColorClass = "text-slate-300";
  let badgeVariant: CompetitiveRatingProfile["badgeVariant"] = "neutral";
  let nextRankTitle: string | null = "Apprentice";
  let nextThreshold = 950;

  if (rating >= 1900) {
    rankTitle = "Candidate Master";
    rankColorClass = "text-fuchsia-400";
    badgeVariant = "hard";
    nextRankTitle = null;
    nextThreshold = rating;
  } else if (rating >= 1600) {
    rankTitle = "Expert";
    rankColorClass = "text-indigo-400";
    badgeVariant = "brand";
    nextRankTitle = "Candidate Master";
    nextThreshold = 1900;
  } else if (rating >= 1350) {
    rankTitle = "Specialist";
    rankColorClass = "text-cyan-400";
    badgeVariant = "info";
    nextRankTitle = "Expert";
    nextThreshold = 1600;
  } else if (rating >= 1150) {
    rankTitle = "Pupil";
    rankColorClass = "text-emerald-400";
    badgeVariant = "easy";
    nextRankTitle = "Specialist";
    nextThreshold = 1350;
  } else if (rating >= 950) {
    rankTitle = "Apprentice";
    rankColorClass = "text-lime-300";
    badgeVariant = "easy";
    nextRankTitle = "Pupil";
    nextThreshold = 1150;
  }

  return {
    rating,
    baseRating,
    ratingGained,
    solvedCount,
    maxSolvedRating,
    rankTitle,
    rankColorClass,
    badgeVariant,
    nextRankTitle,
    pointsToNextRank: nextRankTitle ? Math.max(0, nextThreshold - rating) : 0,
  };
}

export function subscribeCpStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CP_STORAGE_EVENT, callback);
  window.addEventListener(STORAGE_SCOPE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CP_STORAGE_EVENT, callback);
    window.removeEventListener(STORAGE_SCOPE_EVENT, callback);
  };
}

export function getCpSolvedSnapshot(): string {
  try {
    return localStorage.getItem(getCpSolvedKey()) || "[]";
  } catch {
    return "[]";
  }
}

export function parseCpSolvedSet(snapshot: string): Set<string> {
  try {
    const parsed = JSON.parse(snapshot);
    return new Set<string>(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set<string>();
  }
}

export function markCpProblemSolved(problemId: string): void {
  try {
    const key = getCpSolvedKey();
    const current = parseCpSolvedSet(getCpSolvedSnapshot());
    if (!current.has(problemId)) {
      current.add(problemId);
      localStorage.setItem(key, JSON.stringify(Array.from(current)));
      window.dispatchEvent(new Event(CP_STORAGE_EVENT));
    }
  } catch {
    // Ignore storage quota / privacy restrictions
  }
}

export function toggleCpProblemSolved(problemId: string): void {
  try {
    const key = getCpSolvedKey();
    const next = parseCpSolvedSet(getCpSolvedSnapshot());
    if (next.has(problemId)) {
      next.delete(problemId);
    } else {
      next.add(problemId);
    }
    localStorage.setItem(key, JSON.stringify(Array.from(next)));
    window.dispatchEvent(new Event(CP_STORAGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}
