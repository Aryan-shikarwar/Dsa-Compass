import { describe, it, expect } from "vitest";
import { COMPETITIVE_LEVELS, COMPETITIVE_PROBLEMS } from "./competitive-catalog";
import {
  computeCompetitiveRatingProfile,
  getEffectiveQuestionRating,
  getQuestionRatingDelta,
} from "./competitive-rating";
import { getProblemRunnerConfig } from "./problem-testcases";
import { getServerProblemRunnerConfig } from "./problem-testcases-server";
import { getProblemHint } from "./problem-hints";
import { getProblemEdgeCases } from "./problem-edge-cases";

describe("Competitive Coding Ladder Integrity", () => {
  it("contains 7 progressive toughness levels with strictly 10 questions per level", () => {
    expect(COMPETITIVE_LEVELS.length).toBe(7);
    expect(COMPETITIVE_PROBLEMS.length).toBe(70);

    for (let i = 0; i < COMPETITIVE_LEVELS.length; i++) {
      const level = COMPETITIVE_LEVELS[i]!;
      expect(level.level).toBe(i + 1);
      if (i > 0) {
        expect(level.rating).toBeGreaterThan(COMPETITIVE_LEVELS[i - 1]!.rating);
      }

      const problemsInLevel = COMPETITIVE_PROBLEMS.filter((p) => p.level === level.level);
      expect(problemsInLevel.length).toBe(10);
    }
  });

  it("ensures every problem has unique ID, sequential order, valid platform URL, and hint", () => {
    const ids = new Set<string>();

    COMPETITIVE_PROBLEMS.forEach((prob, idx) => {
      expect(ids.has(prob.id)).toBe(false);
      ids.add(prob.id);
      expect(prob.order).toBe(idx + 1);
      expect(prob.tags.length).toBeGreaterThan(0);
      expect(prob.hint.trim().length).toBeGreaterThan(10);
      expect(prob.url).toMatch(
        /^(https:\/\/codeforces\.com\/problemset\/problem\/\d+\/[A-Za-z0-9]+|https:\/\/cses\.fi\/problemset\/task\/\d+)$/
      );
    });
  });

  it("provides runnable terminals, hints, and edge cases for all 70 CP problems", () => {
    for (const prob of COMPETITIVE_PROBLEMS) {
      const runner = getServerProblemRunnerConfig(prob.id);
      expect(runner, `Missing runner for ${prob.id}`).not.toBeNull();
      expect(runner!.visibleTestCases.length).toBeGreaterThanOrEqual(3);
      expect(runner!.hiddenTestCases.length).toBeGreaterThanOrEqual(3);

      const clientRunner = getProblemRunnerConfig(prob.id);
      expect(clientRunner!.hiddenTestCases).toEqual([]);

      const hint = getProblemHint(prob.id);
      expect(hint, `Missing hint guide for ${prob.id}`).not.toBeNull();
      expect(hint!.examples.length).toBe(3);

      const edgeCases = getProblemEdgeCases(prob.id);
      expect(edgeCases, `Missing edge cases for ${prob.id}`).not.toBeNull();
    }
  });

  it("returns verified official Codeforces ratings and null for unrated CSES tasks", () => {
    const emptyProfile = computeCompetitiveRatingProfile(new Set());
    expect(emptyProfile.rating).toBe(800);
    expect(emptyProfile.rankTitle).toBe("Newbie");

    // Official CF API verified values
    expect(getEffectiveQuestionRating(COMPETITIVE_PROBLEMS.find((p) => p.id === "cf-4a")!)).toBe(
      800
    );
    expect(getEffectiveQuestionRating(COMPETITIVE_PROBLEMS.find((p) => p.id === "cf-489b")!)).toBe(
      1200
    );
    expect(getEffectiveQuestionRating(COMPETITIVE_PROBLEMS.find((p) => p.id === "cf-520b")!)).toBe(
      1400
    );
    expect(getEffectiveQuestionRating(COMPETITIVE_PROBLEMS.find((p) => p.id === "cf-455a")!)).toBe(
      1500
    );
    // CSES tasks have no official Codeforces rating
    expect(
      getEffectiveQuestionRating(COMPETITIVE_PROBLEMS.find((p) => p.id === "cses-1090")!)
    ).toBeNull();

    const easySolve = computeCompetitiveRatingProfile(new Set(["cf-4a"]));
    const hardSolve = computeCompetitiveRatingProfile(new Set(["cf-455a"]));

    expect(hardSolve.rating).toBeGreaterThan(easySolve.rating);
    expect(
      getQuestionRatingDelta(COMPETITIVE_PROBLEMS.find((p) => p.id === "cf-455a")!)
    ).toBeGreaterThan(
      getQuestionRatingDelta(COMPETITIVE_PROBLEMS.find((p) => p.id === "cf-4a")!)
    );
  });
});
