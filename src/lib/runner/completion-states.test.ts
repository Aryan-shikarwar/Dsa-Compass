import { describe, it, expect } from "vitest";
import { COMPLETION_STATE_META, deriveClientSubmissionState } from "./completion-states";
import { SUPPORTED_LANGUAGES, getExecutableLanguages } from "./languages";
import {
  computeArenaXpBreakdown,
  computeCompetitiveRatingProfile,
  formatOfficialRating,
  getEstimatedPracticeTier,
} from "@/lib/data/competitive-rating";
import { COMPETITIVE_PROBLEMS } from "@/lib/data/competitive-catalog";

describe("Explicit Problem Completion States", () => {
  it("defines all 7 required states with honest trust labels", () => {
    const keys = Object.keys(COMPLETION_STATE_META);
    expect(keys).toEqual([
      "DRAFT",
      "COMPILED",
      "ATTEMPTED",
      "PRACTICE_TESTS_PASSED",
      "SOLVED_WITH_HINTS",
      "SOLVED_INDEPENDENTLY",
      "VERIFIED_ACCEPTED",
    ]);
    expect(COMPLETION_STATE_META.SOLVED_WITH_HINTS.trustBadge).toBe("Self-Reported");
    expect(COMPLETION_STATE_META.SOLVED_INDEPENDENTLY.trustBadge).toBe("Self-Reported");
    expect(COMPLETION_STATE_META.VERIFIED_ACCEPTED.trustBadge).toBe("Server Verified");
  });

  it("never marks clean compile or partial passes as solved or VERIFIED_ACCEPTED", () => {
    expect(
      deriveClientSubmissionState({
        compiled: false,
        totalPassed: 0,
        totalCount: 3,
        allPassed: false,
      })
    ).toBe("ATTEMPTED");

    expect(
      deriveClientSubmissionState({
        compiled: true,
        totalPassed: 0,
        totalCount: 0,
        allPassed: false,
        isSyntaxCheckOnly: true,
      })
    ).toBe("COMPILED");

    expect(
      deriveClientSubmissionState({
        compiled: true,
        totalPassed: 0,
        totalCount: 3,
        allPassed: false,
      })
    ).toBe("COMPILED");

    expect(
      deriveClientSubmissionState({
        compiled: true,
        totalPassed: 2,
        totalCount: 3,
        allPassed: false,
      })
    ).toBe("ATTEMPTED");

    expect(
      deriveClientSubmissionState({
        compiled: true,
        totalPassed: 3,
        totalCount: 3,
        allPassed: true,
      })
    ).toBe("PRACTICE_TESTS_PASSED");
  });
});

describe("Executable Language Gating", () => {
  it("enables strictly genuinely executable browser languages and disables remote languages", () => {
    const enabled = getExecutableLanguages().map((l) => l.id);
    expect(enabled).toEqual(["javascript", "typescript", "python"]);

    const disabled = SUPPORTED_LANGUAGES.filter((l) => !l.executable);
    expect(disabled.length).toBeGreaterThanOrEqual(10);
    for (const lang of disabled) {
      expect(lang.executionMode).toBe("remote-sandbox");
      expect(lang.runtimeLabel).toMatch(/Unavailable/i);
    }
  });
});

describe("Idempotent DSA Compass Arena XP & Metadata Separation", () => {
  it("awards XP at most once per unique problem ID and separates rating/tier/XP", () => {
    const first = computeArenaXpBreakdown(new Set(["cf-4a", "cf-489b"]));
    const second = computeArenaXpBreakdown(new Set(["cf-4a", "cf-489b", "cf-4a", "cf-489b"]));

    expect(first.totalXp).toBe(second.totalXp);
    expect(first.awards).toHaveLength(2);
    expect(second.awards).toHaveLength(2);

    const profile = computeCompetitiveRatingProfile(new Set(["cf-4a", "cf-489b"]));
    expect(profile.ratingGained).toBe(first.totalXp);

    const cf489b = COMPETITIVE_PROBLEMS.find((p) => p.id === "cf-489b")!;
    expect(formatOfficialRating(cf489b)).toBe("CF 1200");
    expect(getEstimatedPracticeTier(cf489b)).toBe("Practice Tier 6 / 7");

    const cses1090 = COMPETITIVE_PROBLEMS.find((p) => p.id === "cses-1090")!;
    expect(formatOfficialRating(cses1090)).toBe("Not rated");
    expect(getEstimatedPracticeTier(cses1090)).toBe("Practice Tier 7 / 7");
  });
});
