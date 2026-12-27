import { describe, it, expect } from "vitest";
import {
  solveStatusEnum,
  updateProgressSchema,
  scheduleRevisionSchema,
  completeRevisionSchema,
  calculateNextRevision,
  calculateAdaptiveRevision,
  isValidSolveStatusTransition,
} from "./progress";

describe("Decoupled Progress Validation and Spaced Repetition", () => {
  const validProblemId = "550e8400-e29b-41d4-a716-446655440000";

  it("validates core solve statuses and rejects conflated revision states", () => {
    const validStatuses = ["attempted", "solved_independent", "solved_with_hints"] as const;

    for (const status of validStatuses) {
      const parsed = solveStatusEnum.safeParse(status);
      expect(parsed.success).toBe(true);
    }

    // Crucial: needs_revision and unsolved are NOT solve statuses
    expect(solveStatusEnum.safeParse("needs_revision").success).toBe(false);
    expect(solveStatusEnum.safeParse("unsolved").success).toBe(false);
    expect(solveStatusEnum.safeParse("done").success).toBe(false);
  });

  it("accepts valid decoupled progress updates", () => {
    const result = updateProgressSchema.safeParse({
      problemId: validProblemId,
      solveStatus: "solved_independent",
      isBookmarked: true,
      confidence: 5,
      notes: "Optimal O(N) two-pointer approach using hash table.",
    });

    expect(result.success).toBe(true);
  });

  it("enforces confidence boundaries between 1 and 5", () => {
    // Valid values
    for (let c = 1; c <= 5; c++) {
      const res = updateProgressSchema.safeParse({
        problemId: validProblemId,
        solveStatus: "attempted",
        confidence: c,
      });
      expect(res.success).toBe(true);
    }

    // Invalid values
    expect(
      updateProgressSchema.safeParse({
        problemId: validProblemId,
        solveStatus: "solved_independent",
        confidence: 0,
      }).success
    ).toBe(false);

    expect(
      updateProgressSchema.safeParse({
        problemId: validProblemId,
        solveStatus: "solved_independent",
        confidence: 6,
      }).success
    ).toBe(false);

    expect(
      updateProgressSchema.safeParse({
        problemId: validProblemId,
        solveStatus: "solved_independent",
        confidence: 3.5,
      }).success
    ).toBe(false);
  });

  it("rejects non-UUID problem identifiers", () => {
    expect(
      updateProgressSchema.safeParse({
        problemId: "invalid-id-123",
        solveStatus: "attempted",
      }).success
    ).toBe(false);
  });

  describe("Dedicated Revision Schemas", () => {
    it("validates scheduleRevisionSchema independently of solve status", () => {
      const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      const res = scheduleRevisionSchema.safeParse({
        problemId: validProblemId,
        nextRevisionAt: futureIso,
        intervalDays: 7,
        confidence: 4,
      });
      expect(res.success).toBe(true);
    });

    it("rejects past revision dates and non-policy intervalDays", () => {
      expect(
        scheduleRevisionSchema.safeParse({
          problemId: validProblemId,
          nextRevisionAt: "2020-01-01T00:00:00.000Z",
          intervalDays: 7,
        }).success
      ).toBe(false);
      expect(
        scheduleRevisionSchema.safeParse({
          problemId: validProblemId,
          intervalDays: 5,
        }).success
      ).toBe(false);
      expect(
        scheduleRevisionSchema.safeParse({
          problemId: validProblemId,
          intervalDays: 60,
        }).success
      ).toBe(true);
    });

    it("validates completeRevisionSchema with confidence scoring", () => {
      const res = completeRevisionSchema.safeParse({
        problemId: validProblemId,
        confidence: 5,
      });
      expect(res.success).toBe(true);
    });

    it("rejects invalid confidence in completeRevisionSchema", () => {
      const res = completeRevisionSchema.safeParse({
        problemId: validProblemId,
        confidence: 7,
      });
      expect(res.success).toBe(false);
    });
  });

  describe("Spaced Repetition Progression (calculateNextRevision)", () => {
    const fixedBaseDate = new Date("2026-10-25T12:00:00Z");

    it("progresses review intervals: 1d -> 3d -> 7d -> 21d -> 60d", () => {
      // Step 0: Initial solve -> review in 1 day
      const rev0 = calculateNextRevision(0, 4, fixedBaseDate);
      expect(rev0.intervalDays).toBe(1);
      expect(rev0.nextReviewAt.toISOString()).toBe("2026-10-26T12:00:00.000Z");

      // Step 1: Second review -> in 3 days
      const rev1 = calculateNextRevision(1, 4, fixedBaseDate);
      expect(rev1.intervalDays).toBe(3);
      expect(rev1.nextReviewAt.toISOString()).toBe("2026-10-28T12:00:00.000Z");

      // Step 2: Third review -> in 7 days
      const rev2 = calculateNextRevision(2, 4, fixedBaseDate);
      expect(rev2.intervalDays).toBe(7);
      expect(rev2.nextReviewAt.toISOString()).toBe("2026-11-01T12:00:00.000Z");

      // Step 3: Fourth review -> in 21 days
      const rev3 = calculateNextRevision(3, 4, fixedBaseDate);
      expect(rev3.intervalDays).toBe(21);
      expect(rev3.nextReviewAt.toISOString()).toBe("2026-11-15T12:00:00.000Z");
    });

    it("resets review interval to 1 day when student confidence is low (<= 2)", () => {
      // Even if at step 3 (normally 21 days), low confidence resets to 1 day
      const lowConfidenceReview = calculateNextRevision(3, 2, fixedBaseDate);
      expect(lowConfidenceReview.intervalDays).toBe(1);
      expect(lowConfidenceReview.nextReviewAt.toISOString()).toBe("2026-10-26T12:00:00.000Z");
    });
  });

  describe("Adaptive Spaced Repetition 2.0 (calculateAdaptiveRevision)", () => {
    const base = new Date("2026-12-23T12:00:00Z");

    it("supports SM-2 again/hard/good/easy and legacy aliases with bounded easeFactor", () => {
      const again = calculateAdaptiveRevision(3, "again", base, { easeFactor: 1.4 });
      expect(again.intervalDays).toBe(1);
      expect(again.rating).toBe("again");
      expect(again.easeFactor).toBe(1.3); // clamped floor
      expect(again.reason).toContain("Again");

      const forgot = calculateAdaptiveRevision(3, "forgot", base);
      expect(forgot.intervalDays).toBe(1);
      expect(forgot.rating).toBe("again");

      const hard = calculateAdaptiveRevision(3, "hard", base, { daysOverdue: 5 });
      expect(hard.intervalDays).toBe(7);
      expect(hard.reason).toContain("5d overdue");

      const good = calculateAdaptiveRevision(3, "good", base);
      expect(good.intervalDays).toBe(21);
      expect(good.rating).toBe("good");

      const easy = calculateAdaptiveRevision(3, "easy", base, { easeFactor: 2.75 });
      expect(easy.intervalDays).toBe(60);
      expect(easy.easeFactor).toBe(2.8); // clamped ceiling

      const capped = calculateAdaptiveRevision(10, "easy", base);
      expect(capped.intervalDays).toBe(60);
    });
  });

  describe("Solve Status Transition Validation", () => {
    it("validates permissible solve status transitions", () => {
      expect(isValidSolveStatusTransition(null, "attempted")).toBe(true);
      expect(isValidSolveStatusTransition("attempted", "solved_with_hints")).toBe(true);
      expect(isValidSolveStatusTransition("solved_with_hints", "solved_independent")).toBe(true);
      expect(isValidSolveStatusTransition("solved_independent", "solved_independent")).toBe(true);
    });
  });
});
