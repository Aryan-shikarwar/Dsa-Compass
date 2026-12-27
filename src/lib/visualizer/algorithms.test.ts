import { describe, it, expect } from "vitest";
import { ALGORITHMS, generateAlgorithmSteps } from "./algorithms";

describe("Deterministic Algorithm Visualizer Engines", () => {
  it("supports all 15 required algorithms and emits valid step traces", () => {
    expect(ALGORITHMS).toHaveLength(15);

    for (const algo of ALGORITHMS) {
      const steps = generateAlgorithmSteps(algo.id, algo.defaultInput);
      expect(steps.length, `${algo.id} must produce steps`).toBeGreaterThanOrEqual(2);
      expect(steps[0]?.stepIndex).toBe(0);
      expect(steps[steps.length - 1]?.operation.length).toBeGreaterThan(5);
    }
  });

  it("computes accurate final results for search, sort, recursion, and DP", () => {
    const bs = generateAlgorithmSteps("binary-search", "2, 5, 8, 12, 16, 23 | 16");
    expect(bs[bs.length - 1]?.foundIndices).toEqual([4]);

    const ms = generateAlgorithmSteps("merge-sort", "9, 3, 7, 1, 5");
    expect(ms[ms.length - 1]?.array).toEqual([1, 3, 5, 7, 9]);

    const qs = generateAlgorithmSteps("quick-sort", "10, 7, 8, 9, 1, 5");
    expect(qs[qs.length - 1]?.array).toEqual([1, 5, 7, 8, 9, 10]);

    const rec = generateAlgorithmSteps("recursion", "5");
    expect(rec[rec.length - 1]?.operation).toContain("120");

    const dp = generateAlgorithmSteps("dynamic-programming", "3, 3");
    expect(dp[dp.length - 1]?.dpTable?.[2]?.[2]).toBe(6);
  });
});
