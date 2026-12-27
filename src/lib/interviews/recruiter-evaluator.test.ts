import { describe, it, expect } from "vitest";
import {
  FAANG_QUESTION_PROFILES,
  pickRandomFaangPair,
  getFaangProfile,
} from "./faang-question-bank";
import {
  buildCombinedInterviewDebrief,
  evaluateInterviewAttempt,
} from "./recruiter-evaluator";
import { CLIENT_PROBLEM_TESTCASES } from "@/lib/data/problem-testcases";

describe("FAANG Question Bank", () => {
  it("contains only runnable canonical problems with visible test cases", () => {
    const slugs = Object.keys(FAANG_QUESTION_PROFILES);
    expect(slugs.length).toBeGreaterThanOrEqual(20);
    for (const slug of slugs) {
      expect(CLIENT_PROBLEM_TESTCASES[slug]).toBeDefined();
      expect(CLIENT_PROBLEM_TESTCASES[slug]!.visibleTestCases.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("picks 2 distinct random FAANG-level questions in default mode (1 medium + 1 hard)", () => {
    const pair = pickRandomFaangPair("faang", () => 0.25);
    expect(pair).toHaveLength(2);
    expect(pair[0]!.slug).not.toBe(pair[1]!.slug);
    expect(pair[0]!.difficulty).toBe("medium");
    expect(pair[1]!.difficulty).toBe("hard");
    expect(pair[0]!.topic).not.toBe(pair[1]!.topic);
  });

  it("supports medium-only and hard-only pairs with distinct slugs", () => {
    const meds = pickRandomFaangPair("faang-medium", () => 0.6);
    expect(meds).toHaveLength(2);
    expect(meds[0]!.difficulty).toBe("medium");
    expect(meds[1]!.difficulty).toBe("medium");
    expect(meds[0]!.slug).not.toBe(meds[1]!.slug);

    const hards = pickRandomFaangPair("faang-hard", () => 0.4);
    expect(hards).toHaveLength(2);
    expect(hards[0]!.difficulty).toBe("hard");
    expect(hards[1]!.difficulty).toBe("hard");
    expect(hards[0]!.slug).not.toBe(hards[1]!.slug);
  });
});

describe("Recruiter Evaluator", () => {
  it("gives Strong Hire and best-method conclusion for optimal passing code with clear explanation", () => {
    const profile = getFaangProfile("container-with-most-water")!;
    const evalRes = evaluateInterviewAttempt({
      problemSlug: "container-with-most-water",
      problemTitle: "Container With Most Water",
      profile,
      starterCode: "function maxArea(height) { return 0; }",
      code: `function maxArea(height) {
        let left = 0;
        let right = height.length - 1;
        let best = 0;
        while (left < right) {
          const area = Math.min(height[left], height[right]) * (right - left);
          best = Math.max(best, area);
          if (height[left] < height[right]) left++;
          else right--;
        }
        return best;
      }`,
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: true,
      totalPassed: 3,
      totalCount: 3,
      explanation:
        "First, instead of checking every pair in brute force O(n²), I maintain two pointers starting at left and right. In each step, I compute the area using the shorter wall and move that shorter pointer inward because moving the taller wall can only shrink width without increasing limiting height. This visits each element once.",
      statedTimeComplexity: "O(n)",
      statedSpaceComplexity: "O(1)",
      edgeCasesMentioned: "equal heights, minimum length of 2, and zeros inside the array",
      hintsUsed: false,
    });

    expect(evalRes.optimalityConclusion).toBe("best-method");
    expect(evalRes.hiringSignal).toBe("strong-hire");
    expect(evalRes.recruiterMessage.toLowerCase()).toContain("best asymptotic approach");
  });

  it("flags suboptimal brute-force code as could-be-better and names the better pattern", () => {
    const profile = getFaangProfile("container-with-most-water")!;
    const evalRes = evaluateInterviewAttempt({
      problemSlug: "container-with-most-water",
      problemTitle: "Container With Most Water",
      profile,
      starterCode: "function maxArea(height) { return 0; }",
      code: `function maxArea(height) {
        let best = 0;
        for (let i = 0; i < height.length; i++) {
          for (let j = i + 1; j < height.length; j++) {
            best = Math.max(best, Math.min(height[i], height[j]) * (j - i));
          }
        }
        return best;
      }`,
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: true,
      totalPassed: 3,
      totalCount: 3,
      explanation: "I checked every pair using nested loops and tracked the max area.",
      statedTimeComplexity: "O(n)", // Deliberately wrong!
      statedSpaceComplexity: "O(1)",
      edgeCasesMentioned: "",
      hintsUsed: false,
    });

    expect(evalRes.optimalityConclusion).toBe("could-be-better");
    expect(evalRes.hiringSignal).not.toBe("strong-hire");
    expect(evalRes.optimalityHeadline).toContain("Opposite Two Pointers");
    expect(evalRes.explanationHighlights.statedTimeMatches).toBe(false);
    expect(evalRes.recruiterMessage).toContain("not the best method");
  });

  it("never awards Strong Hire when explanation is empty or tests fail", () => {
    const profile = getFaangProfile("longest-consecutive-sequence")!;
    const silentPass = evaluateInterviewAttempt({
      problemSlug: "longest-consecutive-sequence",
      problemTitle: "Longest Consecutive Sequence",
      profile,
      starterCode: "function longestConsecutive(nums) { return 0; }",
      code: `function longestConsecutive(nums) {
        const set = new Set(nums);
        let best = 0;
        for (const n of set) {
          if (!set.has(n - 1)) {
            let len = 1;
            while (set.has(n + len)) len++;
            best = Math.max(best, len);
          }
        }
        return best;
      }`,
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: true,
      totalPassed: 3,
      totalCount: 3,
      explanation: "",
    });
    expect(silentPass.hiringSignal).toBe("borderline");

    const failing = evaluateInterviewAttempt({
      problemSlug: "longest-consecutive-sequence",
      problemTitle: "Longest Consecutive Sequence",
      profile,
      starterCode: "function longestConsecutive(nums) { return 0; }",
      code: `function longestConsecutive(nums) { return 1; }`,
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: false,
      totalPassed: 1,
      totalCount: 3,
      explanation: "I just returned 1 as a placeholder.",
    });
    expect(failing.hiringSignal).toBe("no-hire");
    expect(failing.optimalityConclusion).toBe("needs-correctness");

    const unrunStub = evaluateInterviewAttempt({
      problemSlug: "container-with-most-water",
      problemTitle: "Container With Most Water",
      profile: getFaangProfile("container-with-most-water")!,
      starterCode: "function maxArea(height) { return 0; }",
      code: "function maxArea(height) { return 49; }",
      languageLabel: "JavaScript",
      explanation: "Just a stub before running tests.",
    });
    expect(unrunStub.optimalityConclusion).toBe("insufficient-evidence");
    expect(unrunStub.hiringSignal).toBe("no-hire");
  });

  it("builds a combined 2-question debrief accurately", () => {
    const profile = getFaangProfile("container-with-most-water")!;
    const ev1 = evaluateInterviewAttempt({
      problemSlug: "container-with-most-water",
      problemTitle: "Container With Most Water",
      profile,
      starterCode: "function maxArea(height) { return 0; }",
      code: `function maxArea(height) { let l=0,r=height.length-1,b=0; while(l<r){b=Math.max(b,Math.min(height[l],height[r])*(r-l)); if(height[l]<height[r])l++;else r--;} return b; }`,
      languageLabel: "JavaScript",
      compiled: true,
      allPassed: true,
      totalPassed: 3,
      totalCount: 3,
      explanation:
        "First I initialize two pointers at left and right, compute area from the shorter wall, then move it inward to maximize width and height greedily without brute force.",
      statedTimeComplexity: "O(n)",
      statedSpaceComplexity: "O(1)",
      edgeCasesMentioned: "equal heights, zeros",
    });

    const debrief = buildCombinedInterviewDebrief([ev1], 2, 1800, 45);
    expect(debrief.evaluatedCount).toBe(1);
    expect(debrief.totalQuestions).toBe(2);
    expect(debrief.summary).toContain("1/2");
  });
});
