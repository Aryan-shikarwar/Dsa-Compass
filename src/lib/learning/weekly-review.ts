import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";

export interface WeeklyReviewSummary {
  weekStartKey: string;
  weekEndKey: string;
  problemsAttempted: number;
  problemsCompleted: number;
  difficultyMix: { easy: number; medium: number; hard: number };
  topicsPracticed: Array<{ topic: string; count: number }>;
  revisionsCompleted: number;
  revisionsMissed: number;
  confidenceTrend: "Insufficient Data" | "Improving" | "Steady" | "Needs Review";
  weakPatterns: string[];
  recommendations: string[];
  isSelfReportedLocal: boolean;
}

/**
 * Generates an honest Weekly Learning Review from real stored daily-challenge logs
 * and local completions. Never invents streaks, mastery percentages, or fake history.
 */
export function buildWeeklyLearningReview(input: {
  todayKey: string;
  dailyHistory: Record<string, string[]>;
  localCompletedIds: string[];
  overdueRevisions?: number;
  revisionsCompletedThisWeek?: number;
}): WeeklyReviewSummary {
  const [y, m, d] = input.todayKey.split("-").map(Number);
  const endDate = new Date(y!, m! - 1, d!, 12, 0, 0);
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 6);

  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
      dt.getDate()
    ).padStart(2, "0")}`;

  const weekKeys: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(endDate);
    dt.setDate(dt.getDate() - i);
    weekKeys.push(fmt(dt));
  }

  let weeklyDailyCount = 0;
  for (const dk of weekKeys) {
    weeklyDailyCount += Array.isArray(input.dailyHistory[dk]) ? input.dailyHistory[dk]!.length : 0;
  }

  const completedSet = new Set(input.localCompletedIds);
  const diffMix = { easy: 0, medium: 0, hard: 0 };
  const topicCounts = new Map<string, number>();

  for (const prob of SEED_CANONICAL_PROBLEMS) {
    if (completedSet.has(prob.id) || completedSet.has(prob.slug)) {
      diffMix[prob.difficulty] += 1;
      topicCounts.set(prob.topic, (topicCounts.get(prob.topic) ?? 0) + 1);
    }
  }

  const topicsPracticed = Array.from(topicCounts.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);

  const totalCompleted = completedSet.size;
  const revisionsMissed = input.overdueRevisions ?? 0;
  const revisionsCompleted = input.revisionsCompletedThisWeek ?? 0;

  const weakPatterns: string[] = [];
  const recommendations: string[] = [];

  if (weeklyDailyCount === 0 && totalCompleted === 0) {
    recommendations.push("Start with Two Sum or Binary Search to establish your first week of real evidence.");
    recommendations.push("Use the Study Planner to schedule 20–40 minutes on preferred weekdays.");
  } else {
    if (revisionsMissed > 0) {
      recommendations.push(`Clear ${revisionsMissed} overdue revision(s) before starting new hard problems.`);
    }
    if (diffMix.hard === 0 && totalCompleted >= 3) {
      recommendations.push("Mix in one Medium/Hard problem next week to broaden pattern depth.");
    }
    if (topicsPracticed.length > 0 && topicsPracticed.length < 3) {
      weakPatterns.push("Limited topic breadth (fewer than 3 distinct topics completed)");
      recommendations.push("Explore a new pattern in the Pattern Mastery Library next week.");
    }
    if (recommendations.length === 0) {
      recommendations.push("Maintain steady weekly pacing and continue scheduling SM-2 recalls.");
    }
  }

  const confidenceTrend: WeeklyReviewSummary["confidenceTrend"] =
    totalCompleted < 2
      ? "Insufficient Data"
      : revisionsMissed > 0
        ? "Needs Review"
        : weeklyDailyCount >= 3
          ? "Improving"
          : "Steady";

  return {
    weekStartKey: fmt(startDate),
    weekEndKey: fmt(endDate),
    problemsAttempted: Math.max(totalCompleted, weeklyDailyCount),
    problemsCompleted: totalCompleted,
    difficultyMix: diffMix,
    topicsPracticed,
    revisionsCompleted,
    revisionsMissed,
    confidenceTrend,
    weakPatterns,
    recommendations,
    isSelfReportedLocal: true,
  };
}
