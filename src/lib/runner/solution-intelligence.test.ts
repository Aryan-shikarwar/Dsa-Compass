import { describe, expect, it } from "vitest";
import {
  buildSolutionIntelligenceReport,
  estimateSpaceComplexity,
} from "./solution-intelligence";

describe("Solution Intelligence Engine", () => {
  it("returns cannot-determine and NOT ENOUGH EVIDENCE on unedited starter code", () => {
    const res = buildSolutionIntelligenceReport({
      problemSlug: "two-sum",
      code: "function twoSum(nums, target) { return []; }",
      starterCode: "function twoSum(nums, target) { return []; }",
      languageLabel: "JavaScript",
    });

    expect(res.qualityState).toBe("cannot-determine");
    expect(res.optimalityVerdict).toBe("NOT ENOUGH EVIDENCE");
    expect(res.correctness.judgeVerdict).toBe("Not Run");
  });

  it("flags nested-loop two-sum as inefficient / SUBOPTIMAL with spoiler-free improvement hint", () => {
    const res = buildSolutionIntelligenceReport({
      problemSlug: "two-sum",
      code: "function twoSum(nums, target) { for (let i = 0; i < nums.length; i++) { for (let j = i + 1; j < nums.length; j++) { if (nums[i] + nums[j] === target) return [i, j]; } } return []; }",
      starterCode: "function twoSum(nums, target) { return []; }",
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: true,
      totalPassed: 4,
      totalCount: 4,
    });

    expect(res.qualityState).toBe("inefficient");
    expect(res.optimalityVerdict).toBe("SUBOPTIMAL");
    expect(res.time.estimated).toBe("O(n²)");
    expect(res.time.referenceTime).toBe("O(n)");
    expect(res.improvement?.suggestedPattern).toBe("Hashing");
    expect(res.correctness.judgeVerdict).toBe("Practice Only (Unverified)");
    expect(res.improvement?.relatedResources.every((r) => r.href.startsWith("/"))).toBe(true);
  });

  it("marks linear hash map two-sum as excellent / NEAR OPTIMAL (not ACCEPTED) without trusted judge", () => {
    const res = buildSolutionIntelligenceReport({
      problemSlug: "two-sum",
      code: "function twoSum(nums, target) { const seen = new Map(); for (let i = 0; i < nums.length; i++) { if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i]; seen.set(nums[i], i); } return []; }",
      starterCode: "function twoSum(nums, target) { return []; }",
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: true,
      totalPassed: 4,
      totalCount: 4,
      durationMs: 2,
    });

    expect(res.qualityState).toBe("excellent");
    expect(res.optimalityVerdict).toBe("NEAR OPTIMAL");
    expect(res.correctness.judgeVerdict).toBe("Practice Only (Unverified)");
    expect(res.space.auxiliary).toBe("O(n)");
    expect(res.benchmark.measuredRuntimeMs).toBe(2);
  });

  it("displays ACCEPTED and OPTIMAL only when trustedJudgeAccepted is true", () => {
    const res = buildSolutionIntelligenceReport({
      problemSlug: "binary-search",
      code: "function search(nums, target) { let l = 0, r = nums.length - 1; while (l <= r) { const mid = (l + r) >> 1; if (nums[mid] === target) return mid; if (nums[mid] < target) l = mid + 1; else r = mid - 1; } return -1; }",
      starterCode: "function search(nums, target) { return -1; }",
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: true,
      totalPassed: 6,
      totalCount: 6,
      trustedJudgeAccepted: true,
    });

    expect(res.qualityState).toBe("excellent");
    expect(res.optimalityVerdict).toBe("OPTIMAL");
    expect(res.correctness.judgeVerdict).toBe("ACCEPTED");
  });

  it("flags sorting on a linear problem as can-improve / SUBOPTIMAL", () => {
    const res = buildSolutionIntelligenceReport({
      problemSlug: "contains-duplicate",
      code: "function containsDuplicate(nums) { nums.sort((a, b) => a - b); for (let i = 1; i < nums.length; i++) if (nums[i] === nums[i-1]) return true; return false; }",
      starterCode: "function containsDuplicate(nums) { return false; }",
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: true,
      totalPassed: 3,
      totalCount: 3,
    });

    expect(res.qualityState).toBe("can-improve");
    expect(res.optimalityVerdict).toBe("SUBOPTIMAL");
    expect(res.time.estimated).toBe("O(n log n)");
  });

  it("treats compile errors as cannot-determine and compile-only remote runs as unverified", () => {
    const errRes = buildSolutionIntelligenceReport({
      problemSlug: "two-sum",
      code: "function twoSum( { invalid",
      starterCode: "function twoSum(nums, target) { return []; }",
      languageLabel: "JavaScript",
      compiled: false,
      compileError: "SyntaxError: Unexpected token",
    });
    expect(errRes.qualityState).toBe("cannot-determine");
    expect(errRes.correctness.judgeVerdict).toBe("Not Accepted");

    const compileOnly = buildSolutionIntelligenceReport({
      problemSlug: "two-sum",
      code: "function twoSum(nums, target) { const mp = new Map(); for (let i = 0; i < nums.length; i++) mp.set(nums[i], i); return []; }",
      starterCode: "function twoSum(nums, target) { return []; }",
      languageLabel: "C++",
      compiled: true,
      isRemoteCompilerOnly: true,
    });
    expect(compileOnly.correctness.judgeVerdict).toBe("Compile Only (Unverified)");
    expect(compileOnly.optimalityVerdict).toBe("NOT ENOUGH EVIDENCE");
  });

  it("estimates auxiliary space and recursion stack accurately", () => {
    const mapSpace = estimateSpaceComplexity("function f(a){ const m = new Map(); return m.size; }");
    expect(mapSpace.auxiliary).toBe("O(n)");
    expect(mapSpace.dataStructures).toContain("Hash Map / Object");

    const constSpace = estimateSpaceComplexity("function f(a){ let s = 0; for (let i=0;i<a.length;i++) s+=a[i]; return s; }");
    expect(constSpace.auxiliary).toBe("O(1)");
    expect(constSpace.recursionStack).toContain("Iterative");
  });
});
