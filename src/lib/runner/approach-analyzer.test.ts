import { describe, it, expect } from "vitest";
import { analyzeApproachCloseness, estimateTimeComplexity } from "./approach-analyzer";

describe("Approach Closeness Analyzer", () => {
  it("gives 100% score and optimal comment when all test cases pass", () => {
    const res = analyzeApproachCloseness({
      problemSlug: "binary-search",
      code: "function search(nums, target) { let l = 0, r = nums.length - 1; while (l <= r) { const mid = (l + r) >> 1; if (nums[mid] === target) return mid; } return -1; }",
      starterCode: "function search(nums, target) { return -1; }",
      compiled: true,
      allPassed: true,
      totalPassed: 6,
      totalCount: 6,
    });

    expect(res.score).toBe(100);
    expect(res.verdict).toBe("optimal");
    expect(res.comment).not.toMatch(/Binary Search|Hash Map|Two Pointers|Stack/i);
    expect(res.comment.toLowerCase()).toContain("efficiency");
  });

  it("warns about time or space optimization when nested loops pass tests on linear problems", () => {
    const res = analyzeApproachCloseness({
      problemSlug: "two-sum",
      code: "function twoSum(nums, target) { for (let i = 0; i < nums.length; i++) { for (let j = i + 1; j < nums.length; j++) { if (nums[i] + nums[j] === target) return [i, j]; } } }",
      starterCode: "function twoSum(nums, target) { return []; }",
      compiled: true,
      allPassed: true,
      totalPassed: 4,
      totalCount: 4,
    });

    expect(res.score).toBe(86);
    expect(res.verdict).toBe("on-track");
    expect(res.comment.toLowerCase()).toContain("time or space complexity");
    expect(res.comment).not.toMatch(/hash/i);
  });

  it("recognizes correct Binary Search approach even when boundary bug fails tests", () => {
    const res = analyzeApproachCloseness({
      problemSlug: "binary-search",
      code: "function search(nums, target) { let left = 0, right = nums.length - 1; while (left < right) { const mid = Math.floor((left + right) / 2); if (nums[mid] < target) left = mid; else right = mid; } return -1; }",
      starterCode: "function search(nums, target) { return -1; }",
      compiled: true,
      allPassed: false,
      totalPassed: 2,
      totalCount: 6,
    });

    expect(res.score).toBeGreaterThanOrEqual(50);
    expect(res.verdict).toBe("on-track");
    expect(res.comment).toContain("right direction");
  });

  it("gives low closeness and off-track comment when using an unrelated approach", () => {
    const res = analyzeApproachCloseness({
      problemSlug: "binary-search",
      code: "function search(nums, target) { let ans = 999; ans = ans + 1; return ans; }",
      starterCode: "function search(nums, target) { return -1; }",
      compiled: true,
      allPassed: false,
      totalPassed: 0,
      totalCount: 6,
    });

    expect(res.score).toBeLessThanOrEqual(35);
    expect(res.verdict).toBe("off-track");
    expect(res.comment.toLowerCase()).toContain("not on track");
  });

  it("scores local C++ compiled solutions by pattern alignment", () => {
    const goodCpp = analyzeApproachCloseness({
      problemSlug: "two-sum",
      code: "class Solution { public: vector<int> twoSum(vector<int>& nums, int target) { unordered_map<int,int> mp; for (int i=0;i<nums.size();i++) { if (mp.count(target-nums[i])) return {mp[target-nums[i]], i}; mp[nums[i]]=i; } return {}; } };",
      starterCode:
        "class Solution { public: vector<int> twoSum(vector<int>& nums, int target) {} };",
      compiled: true,
      isLocalCompilerOnly: true,
    });
    expect(goodCpp.score).toBeGreaterThanOrEqual(75);
    expect(goodCpp.verdict).toBe("on-track");

    const unedited = analyzeApproachCloseness({
      problemSlug: "two-sum",
      code: "class Solution { public: vector<int> twoSum(vector<int>& nums, int target) {} };",
      starterCode:
        "class Solution { public: vector<int> twoSum(vector<int>& nums, int target) {} };",
      compiled: false,
      isLocalCompilerOnly: true,
    });
    expect(unedited.score).toBeLessThanOrEqual(10);
    expect(unedited.timeComplexity).toBeNull();
  });

  it("estimates asymptotic time complexity for compiled code across common patterns", () => {
    expect(estimateTimeComplexity("function f(x) { return x + 1; }")).toBe("O(1)");
    expect(
      estimateTimeComplexity(
        "function search(nums, target) {\n  let l = 0, r = nums.length - 1;\n  while (l <= r) {\n    const mid = (l + r) >> 1;\n    if (nums[mid] === target) return mid;\n  }\n  return -1;\n}"
      )
    ).toBe("O(log n)");
    expect(
      estimateTimeComplexity("def solve(nums):\n  for x in nums:\n    print(x)\n  return 0")
    ).toBe("O(n)");
    expect(
      estimateTimeComplexity(
        "sort(nums.begin(), nums.end());\nint i = 0, j = nums.size() - 1;\nwhile (i < j)\n{\n  i++;\n}"
      )
    ).toBe("O(n log n)");
    expect(
      estimateTimeComplexity(
        "for (let i = 0; i < n; i++) {\n  for (let j = i + 1; j < n; j++) {\n    sum++;\n  }\n}"
      )
    ).toBe("O(n²)");
  });
});
