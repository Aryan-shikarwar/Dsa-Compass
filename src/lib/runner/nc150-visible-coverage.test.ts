import { describe, expect, it } from "vitest";
import { getProblemRunnerConfig } from "@/lib/data/problem-testcases";
import { getRoadmapManifestById } from "@/lib/data/roadmap-manifest";
import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";

describe("NeetCode 150 & Blind 75 Full In-App Runner Coverage", () => {
  it("enables in-app Solve runner with >=3 unique visible test cases for ALL 150 NeetCode 150 problems", () => {
    const nc = getRoadmapManifestById("neetcode-150")!;
    expect(nc.problem_ids.length).toBe(150);

    const byId = new Map(SEED_CANONICAL_PROBLEMS.map((p) => [p.id, p]));
    for (const id of nc.problem_ids) {
      const prob = byId.get(id)!;
      expect(prob.hasInAppRunner, `Missing hasInAppRunner on ${prob.slug}`).toBe(true);
      const cfg = getProblemRunnerConfig(prob.slug);
      expect(cfg, `Missing runner config for ${prob.slug}`).not.toBeNull();
      expect(cfg!.visibleTestCases.length).toBeGreaterThanOrEqual(3);
      expect(cfg!.hiddenTestCases).toEqual([]);
      const seenArgs = new Set(cfg!.visibleTestCases.map((tc) => JSON.stringify(tc.args)));
      expect(seenArgs.size, `Duplicate visible args in ${prob.slug}`).toBe(
        cfg!.visibleTestCases.length
      );
      expect(cfg!.starterCode).toMatch(new RegExp(`(?:function|class)\\s+${cfg!.functionName}\\b`));
    }
  });

  it("enables in-app Solve runner with >=3 unique visible test cases for ALL 75 Blind 75 problems", () => {
    const b75 = getRoadmapManifestById("blind-75")!;
    expect(b75.problem_ids.length).toBe(75);

    const byId = new Map(SEED_CANONICAL_PROBLEMS.map((p) => [p.id, p]));
    for (const id of b75.problem_ids) {
      const prob = byId.get(id)!;
      expect(prob.hasInAppRunner, `Missing hasInAppRunner on ${prob.slug}`).toBe(true);
      const cfg = getProblemRunnerConfig(prob.slug);
      expect(cfg, `Missing runner config for ${prob.slug}`).not.toBeNull();
      expect(cfg!.visibleTestCases.length).toBeGreaterThanOrEqual(3);
      expect(cfg!.hiddenTestCases).toEqual([]);
    }
  });
});
