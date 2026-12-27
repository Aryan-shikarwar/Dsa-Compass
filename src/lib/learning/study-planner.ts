import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";
import { getScopedKey, safeGetStorageItem, safeSetStorageItem } from "@/lib/storage/account-storage";

export const PLANNER_STORAGE_BASE_KEY = "dsa-compass-study-plan";

export interface StudyPlanConfig {
  targetDate: string; // YYYY-MM-DD
  dailyMinutes: number; // 20–240
  preferredDays: number[]; // 0=Sun..6=Sat
  priorityTopics: string[];
  skillLevel: "beginner" | "intermediate" | "advanced";
  targetProblems: number;
}

export interface StudyPlanTask {
  id: string;
  dateKey: string; // YYYY-MM-DD
  kind: "solve" | "revision";
  problemSlug: string;
  problemTitle: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedMinutes: number;
  completed: boolean;
  reason: string;
}

export interface StudyPlanFeasibility {
  isRealistic: boolean;
  availableDays: number;
  totalMinutesNeeded: number;
  totalMinutesAvailable: number;
  warning: string | null;
}

export interface StudyPlan {
  config: StudyPlanConfig;
  tasks: StudyPlanTask[];
  feasibility: StudyPlanFeasibility;
  createdAt: string;
  updatedAt: string;
}

const MINUTES_BY_DIFFICULTY = {
  easy: 25,
  medium: 40,
  hard: 60,
} as const;

function addDaysToKey(dateKey: string, delta: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y!, m! - 1, d!, 12, 0, 0);
  dt.setDate(dt.getDate() + delta);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}

function getDayOfWeek(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y!, m! - 1, d!, 12, 0, 0).getDay();
}

function countPreferredDaysBetween(
  startKey: string,
  endKey: string,
  preferredDays: number[]
): number {
  if (endKey < startKey) return 0;
  let cursor = startKey;
  let count = 0;
  for (let i = 0; i < 366; i++) {
    if (preferredDays.includes(getDayOfWeek(cursor))) {
      count++;
    }
    if (cursor >= endKey) break;
    cursor = addDaysToKey(cursor, 1);
  }
  return count;
}

/**
 * Generates a realistic study schedule using canonical problems.
 * Preserves completed task status for matching problemSlug when regenerating,
 * explains why each task was assigned, and flags impossible target dates.
 */
export function generateStudyPlan(
  config: StudyPlanConfig,
  existingPlan?: StudyPlan | null,
  startDateKey?: string
): StudyPlan {
  const today =
    startDateKey ||
    (() => {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
        now.getDate()
      ).padStart(2, "0")}`;
    })();

  const safeDailyMinutes = Math.max(20, Math.min(240, Math.round(config.dailyMinutes || 60)));
  const preferredDays =
    config.preferredDays.length > 0 ? config.preferredDays : [1, 2, 3, 4, 5];

  const completedSlugs = new Set<string>(
    existingPlan?.tasks.filter((t) => t.completed).map((t) => t.problemSlug) ?? []
  );

  const prioritySet = new Set(config.priorityTopics);
  const diffRank: Record<"easy" | "medium" | "hard", number> =
    config.skillLevel === "beginner"
      ? { easy: 0, medium: 1, hard: 2 }
      : config.skillLevel === "intermediate"
        ? { medium: 0, easy: 1, hard: 2 }
        : { hard: 0, medium: 1, easy: 2 };

  const orderedPool = [...SEED_CANONICAL_PROBLEMS].sort((a, b) => {
    const pa = prioritySet.has(a.topic) ? 0 : 1;
    const pb = prioritySet.has(b.topic) ? 0 : 1;
    if (pa !== pb) return pa - pb;
    if (diffRank[a.difficulty] !== diffRank[b.difficulty]) {
      return diffRank[a.difficulty] - diffRank[b.difficulty];
    }
    return a.title.localeCompare(b.title);
  });

  const targetCount = Math.max(
    1,
    Math.min(SEED_CANONICAL_PROBLEMS.length, Math.round(config.targetProblems || 15))
  );
  const selected = orderedPool.slice(0, targetCount);

  const tasks: StudyPlanTask[] = [];
  let cursor = today;
  let dayMinutesUsed = 0;
  let safetyCounter = 0;

  const advanceToPreferredDay = () => {
    while (!preferredDays.includes(getDayOfWeek(cursor)) && safetyCounter < 180) {
      cursor = addDaysToKey(cursor, 1);
      safetyCounter++;
    }
  };

  advanceToPreferredDay();

  let totalMinutesNeeded = 0;
  for (const prob of selected) {
    const est = MINUTES_BY_DIFFICULTY[prob.difficulty];
    totalMinutesNeeded += est;
    if (dayMinutesUsed > 0 && dayMinutesUsed + est > safeDailyMinutes) {
      cursor = addDaysToKey(cursor, 1);
      dayMinutesUsed = 0;
      advanceToPreferredDay();
    }

    const isPriority = prioritySet.has(prob.topic);
    const reason = isPriority
      ? `Priority topic (${prob.topic}) · ${config.skillLevel} ${prob.difficulty} ordering`
      : `Canonical breadth (${prob.topic}) · ${config.skillLevel} ${prob.difficulty} ramp`;

    tasks.push({
      id: `task-${prob.slug}`,
      dateKey: cursor,
      kind: "solve",
      problemSlug: prob.slug,
      problemTitle: prob.title,
      topic: prob.topic,
      difficulty: prob.difficulty,
      estimatedMinutes: est,
      completed: completedSlugs.has(prob.slug),
      reason,
    });

    dayMinutesUsed += est;
  }

  const availableDays = countPreferredDaysBetween(today, config.targetDate, preferredDays);
  const totalMinutesAvailable = availableDays * safeDailyMinutes;
  const isRealistic =
    config.targetDate >= today && availableDays > 0 && totalMinutesNeeded <= totalMinutesAvailable;

  let warning: string | null = null;
  if (config.targetDate < today) {
    warning = "Target date is in the past — schedule starts today instead.";
  } else if (!isRealistic) {
    warning = `Schedule needs ~${totalMinutesNeeded} min across ${selected.length} problems, but only ${totalMinutesAvailable} min are available before ${config.targetDate}. Reduce target problems, add preferred days, or extend your deadline.`;
  }

  const nowIso = new Date().toISOString();
  return {
    config: {
      ...config,
      dailyMinutes: safeDailyMinutes,
      preferredDays,
      targetProblems: targetCount,
    },
    tasks,
    feasibility: {
      isRealistic,
      availableDays,
      totalMinutesNeeded,
      totalMinutesAvailable,
      warning,
    },
    createdAt: existingPlan?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };
}

export function loadStudyPlan(): StudyPlan | null {
  const raw = safeGetStorageItem(getScopedKey(PLANNER_STORAGE_BASE_KEY));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StudyPlan;
    if (!parsed || !Array.isArray(parsed.tasks) || !parsed.config) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStudyPlan(plan: StudyPlan): void {
  safeSetStorageItem(
    getScopedKey(PLANNER_STORAGE_BASE_KEY),
    JSON.stringify({ ...plan, updatedAt: new Date().toISOString() })
  );
}

/**
 * Recommends one next canonical problem from the active study plan (or catalog),
 * respecting skipped overrides while never modifying or removing completed tasks.
 */
export function recommendNextProblem(
  plan: StudyPlan | null,
  skippedSlugs: ReadonlySet<string> = new Set()
): { slug: string; title: string; difficulty: "easy" | "medium" | "hard"; topic: string; reason: string } | null {
  if (plan) {
    const nextTask = plan.tasks.find((t) => !t.completed && !skippedSlugs.has(t.problemSlug));
    if (nextTask) {
      return {
        slug: nextTask.problemSlug,
        title: nextTask.problemTitle,
        difficulty: nextTask.difficulty,
        topic: nextTask.topic,
        reason: `${nextTask.reason} · Scheduled ${nextTask.dateKey} (~${nextTask.estimatedMinutes}m).`,
      };
    }
  }

  const fallback = SEED_CANONICAL_PROBLEMS.find((p) => !skippedSlugs.has(p.slug));
  if (!fallback) return null;
  return {
    slug: fallback.slug,
    title: fallback.title,
    difficulty: fallback.difficulty,
    topic: fallback.topic,
    reason: `Next unskipped canonical ${fallback.difficulty} problem in ${fallback.topic}.`,
  };
}
