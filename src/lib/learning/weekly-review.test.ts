import { describe, it, expect } from "vitest";
import { buildWeeklyLearningReview } from "./weekly-review";

describe("buildWeeklyLearningReview", () => {
  it("returns Insufficient Data and honest empty recommendations when no records exist", () => {
    const rev = buildWeeklyLearningReview({
      todayKey: "2026-12-27",
      dailyHistory: {},
      localCompletedIds: [],
    });

    expect(rev.problemsCompleted).toBe(0);
    expect(rev.confidenceTrend).toBe("Insufficient Data");
    expect(rev.recommendations[0]).toContain("Two Sum");
  });

  it("computes real difficulty mix, topic counts, and overdue warnings", () => {
    const rev = buildWeeklyLearningReview({
      todayKey: "2026-12-27",
      dailyHistory: {
        "2026-12-27": ["potd-1"],
        "2026-12-26": ["potd-2"],
        "2026-12-25": ["potd-3"],
      },
      localCompletedIds: ["two-sum", "contains-duplicate", "coin-change"],
      overdueRevisions: 2,
    });

    expect(rev.problemsCompleted).toBe(3);
    expect(rev.difficultyMix.easy).toBe(2);
    expect(rev.difficultyMix.medium).toBe(1);
    expect(rev.revisionsMissed).toBe(2);
    expect(rev.confidenceTrend).toBe("Needs Review");
    expect(rev.recommendations.some((r) => r.includes("overdue"))).toBe(true);
  });
});
