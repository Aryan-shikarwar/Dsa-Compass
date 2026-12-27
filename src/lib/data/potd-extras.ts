import type { CompetitiveProblemGuideSpec } from "./competitive-guides-types";

export interface ExtraPotdProblemSpec {
  id: string;
  platform: "geeksforgeeks" | "codechef";
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  externalUrl: string;
  guideSpec: CompetitiveProblemGuideSpec;
}

export const EXTRA_POTD_PROBLEMS: ExtraPotdProblemSpec[] = [
  {
    id: "gfg-kadane",
    platform: "geeksforgeeks",
    title: "Kadane's Algorithm (Max Subarray Sum)",
    difficulty: "medium",
    topic: "Arrays · Dynamic Programming",
    externalUrl: "https://www.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1",
    guideSpec: {
      statement:
        "Given an integer array nums (including possible negative values), return the maximum sum of any contiguous non-empty subarray.",
      runner: {
        functionName: "maxSubarraySum",
        kind: "standard",
        comparator: "exact",
        starterCode: `function maxSubarraySum(nums) {\n  // Return max contiguous non-empty subarray sum\n  \n}`,
        visibleTestCases: [
          {
            id: "vis-1",
            label: "Case 1",
            inputDisplay: "nums = [2,3,-8,7,-1,2,3]",
            expectedDisplay: "11",
            args: [[2, 3, -8, 7, -1, 2, 3]],
            expected: 11,
          },
          {
            id: "vis-2",
            label: "Case 2",
            inputDisplay: "nums = [-2,-4]",
            expectedDisplay: "-2",
            args: [[-2, -4]],
            expected: -2,
          },
          {
            id: "vis-3",
            label: "Case 3",
            inputDisplay: "nums = [5,4,1,7,8]",
            expectedDisplay: "25",
            args: [[5, 4, 1, 7, 8]],
            expected: 25,
          },
        ],
      },
      guide: {
        mentalModel:
          "Track best ending here: either extend the previous subarray or start fresh at nums[i].",
        steps: [
          "Set cur = nums[0], best = nums[0].",
          "For i = 1..n-1: cur = Math.max(nums[i], cur + nums[i]); best = Math.max(best, cur).",
        ],
        examples: [
          {
            level: "easy",
            title: "All Negative",
            inputSummary: "[-2,-4]",
            walkthrough: "Starting fresh at -2 beats -6.",
            answer: "-2",
          },
          {
            level: "medium",
            title: "Drop Prefix Debt",
            inputSummary: "[2,3,-8,7,-1,2,3]",
            walkthrough: "Prefix sums drop to -3 before resetting cleanly at 7.",
            answer: "11",
          },
          {
            level: "hard",
            title: "Bridge Across Small Dip",
            inputSummary: "[1,-2,3,4,-5,8]",
            walkthrough: "[3,4,-5,8] yields 10 because 3+4-5 = 2 stays positive.",
            answer: "10",
          },
        ],
      },
      edgeCases: {
        summary:
          "Never initialize best = 0 — negative-only arrays must return their least-negative element.",
        pitfalls: [
          {
            title: "Returning 0 for All-Negative Arrays",
            whyItFails: "Empty subarrays are not allowed.",
            whatToGuard: "Initialize cur = best = nums[0].",
          },
        ],
      },
    },
  },
  {
    id: "gfg-missing-number",
    platform: "geeksforgeeks",
    title: "Missing in Array (1..N+1)",
    difficulty: "easy",
    topic: "Arrays · Math / Bitwise",
    externalUrl: "https://www.geeksforgeeks.org/problems/missing-number-in-array1416/1",
    guideSpec: {
      statement:
        "Given an array nums containing n distinct integers in the range [1, n + 1], return the single missing integer.",
      runner: {
        functionName: "findMissingNumber",
        kind: "standard",
        comparator: "exact",
        starterCode: `function findMissingNumber(nums) {\n  // Array holds n distinct ints from 1..n+1; return missing one\n  \n}`,
        visibleTestCases: [
          {
            id: "vis-1",
            label: "Case 1",
            inputDisplay: "nums = [1,2,3,5]",
            expectedDisplay: "4",
            args: [[1, 2, 3, 5]],
            expected: 4,
          },
          {
            id: "vis-2",
            label: "Case 2",
            inputDisplay: "nums = [8,2,4,5,3,7,1]",
            expectedDisplay: "6",
            args: [[8, 2, 4, 5, 3, 7, 1]],
            expected: 6,
          },
          {
            id: "vis-3",
            label: "Case 3",
            inputDisplay: "nums = [1]",
            expectedDisplay: "2",
            args: [[1]],
            expected: 2,
          },
        ],
      },
      guide: {
        mentalModel:
          "XOR all indices 1..n+1 with every number in nums, or subtract sum(nums) from (n+1)*(n+2)/2.",
        steps: ["Set m = nums.length + 1.", "Return (m * (m + 1)) / 2 - sum(nums)."],
        examples: [
          {
            level: "easy",
            title: "Missing Top Value",
            inputSummary: "[1]",
            walkthrough: "Range is 1..2 -> missing 2.",
            answer: "2",
          },
          {
            level: "medium",
            title: "Unsorted Gap",
            inputSummary: "[5,3,1,2]",
            walkthrough: "15 - 11 = 4.",
            answer: "4",
          },
          {
            level: "hard",
            title: "Permuted Sequence",
            inputSummary: "[8,2,4,5,3,7,1]",
            walkthrough: "Expected sum 36 minus actual 30 = 6.",
            answer: "6",
          },
        ],
      },
      edgeCases: {
        summary: "Notice range upper bound is nums.length + 1 (not nums.length).",
        pitfalls: [
          {
            title: "Using N = nums.length Without +1",
            whyItFails: "Input [1] has length 1 representing 1..2 -> missing 2.",
            whatToGuard: "Use m = nums.length + 1.",
          },
        ],
      },
    },
  },
  {
    id: "gfg-leaders-in-array",
    platform: "geeksforgeeks",
    title: "Array Leaders",
    difficulty: "easy",
    topic: "Arrays · Suffix Scan",
    externalUrl: "https://www.geeksforgeeks.org/problems/leaders-in-an-array-1587115620/1",
    guideSpec: {
      statement:
        "An element is a leader if it is greater than or equal to ALL elements strictly to its right (the rightmost element is always a leader). Return all leaders in left-to-right order.",
      runner: {
        functionName: "findArrayLeaders",
        kind: "standard",
        comparator: "exact",
        starterCode: `function findArrayLeaders(nums) {\n  // Return elements >= all elements to their right in original order\n  \n}`,
        visibleTestCases: [
          {
            id: "vis-1",
            label: "Case 1",
            inputDisplay: "nums = [16,17,4,3,5,2]",
            expectedDisplay: "[17,5,2]",
            args: [[16, 17, 4, 3, 5, 2]],
            expected: [17, 5, 2],
          },
          {
            id: "vis-2",
            label: "Case 2",
            inputDisplay: "nums = [10,4,2,4,1]",
            expectedDisplay: "[10,4,4,1]",
            args: [[10, 4, 2, 4, 1]],
            expected: [10, 4, 4, 1],
          },
          {
            id: "vis-3",
            label: "Case 3",
            inputDisplay: "nums = [30,10,10,5]",
            expectedDisplay: "[30,10,10,5]",
            args: [[30, 10, 10, 5]],
            expected: [30, 10, 10, 5],
          },
        ],
      },
      guide: {
        mentalModel:
          "Scan right-to-left keeping suffixMax; whenever nums[i] >= suffixMax push to answer and update suffixMax, then reverse at the end.",
        steps: [
          "Walk i = n-1 down to 0 collecting nums[i] >= maxSoFar.",
          "Reverse collected array so leaders appear left-to-right.",
        ],
        examples: [
          {
            level: "easy",
            title: "Strictly Increasing",
            inputSummary: "[1,2,3,4]",
            walkthrough: "Only rightmost element 4 has no larger element right of it.",
            answer: "[4]",
          },
          {
            level: "medium",
            title: "Equal Suffix Ties",
            inputSummary: "[10,4,2,4,1]",
            walkthrough: "Both 4s are >= everything to their right.",
            answer: "[10,4,4,1]",
          },
          {
            level: "hard",
            title: "Peaks Right-to-Left",
            inputSummary: "[16,17,4,3,5,2]",
            walkthrough: "Right scan finds 2, 5, 17 -> reverse to [17,5,2].",
            answer: "[17,5,2]",
          },
        ],
      },
      edgeCases: {
        summary: "Equal elements count (>=), and output order matches left-to-right index order.",
        pitfalls: [
          {
            title: "Forgetting to Reverse Suffix Scan Result",
            whyItFails: "Right-to-left scan emits leaders backwards.",
            whatToGuard: "Call .reverse() before returning.",
          },
        ],
      },
    },
  },
  {
    id: "gfg-min-platforms",
    platform: "geeksforgeeks",
    title: "Minimum Railway Platforms",
    difficulty: "medium",
    topic: "Greedy · Sorting / Two Pointers",
    externalUrl: "https://www.geeksforgeeks.org/problems/minimum-platforms-1587115620/1",
    guideSpec: {
      statement:
        "Given arrival and departure integer times (in HHMM minutes like 900, 940) of n trains, return the minimum number of platforms required so no train waits. Note: if a train arrives at the exact same minute another departs, 2 separate platforms are needed.",
      runner: {
        functionName: "minRailwayPlatforms",
        kind: "standard",
        comparator: "exact",
        starterCode: `function minRailwayPlatforms(arrivals, departures) {\n  // Return peak concurrent trains (arrival <= departure triggers overlap)\n  \n}`,
        visibleTestCases: [
          {
            id: "vis-1",
            label: "Case 1",
            inputDisplay: "arr=[900,940,950,1100,1500,1800], dep=[910,1200,1120,1130,1900,2000]",
            expectedDisplay: "3",
            args: [
              [900, 940, 950, 1100, 1500, 1800],
              [910, 1200, 1120, 1130, 1900, 2000],
            ],
            expected: 3,
          },
          {
            id: "vis-2",
            label: "Case 2",
            inputDisplay: "arr=[900,1100,1235], dep=[1000,1200,1240]",
            expectedDisplay: "1",
            args: [
              [900, 1100, 1235],
              [1000, 1200, 1240],
            ],
            expected: 1,
          },
          {
            id: "vis-3",
            label: "Case 3",
            inputDisplay: "arr=[1000,1000], dep=[1010,1020]",
            expectedDisplay: "2",
            args: [
              [1000, 1000],
              [1010, 1020],
            ],
            expected: 2,
          },
        ],
      },
      guide: {
        mentalModel:
          "Sort arrivals and departures independently, then merge them with two pointers: increment occupied count on arrival <= departure and decrement when departure < arrival.",
        steps: [
          "Sort copies of arrivals and departures numerically ascending.",
          "Sweep i (arrival) and j (departure): if arr[i] <= dep[j] { active++; best = max(best, active); i++; } else { active--; j++; }.",
        ],
        examples: [
          {
            level: "easy",
            title: "Disjoint Schedule",
            inputSummary: "arr=[900,1100,1235], dep=[1000,1200,1240]",
            walkthrough: "Zero overlaps -> 1 platform sufficient.",
            answer: "1",
          },
          {
            level: "medium",
            title: "Same-Minute Tie",
            inputSummary: "arr=[900,1000], dep=[1000,1100]",
            walkthrough: "Arrival at 1000 overlaps departing train at 1000 -> 2 platforms.",
            answer: "2",
          },
          {
            level: "hard",
            title: "Station Peak Window",
            inputSummary: "6 trains morning/afternoon",
            walkthrough: "Trains at 940, 950, and 1100 overlap at 1100 -> peak = 3.",
            answer: "3",
          },
        ],
      },
      edgeCases: {
        summary:
          "Use <= for arr[i] <= dep[j] because a departing train vacates after the arrival instant.",
        pitfalls: [
          {
            title: "Sorting Interval Pairs Together",
            whyItFails:
              "Platforms depend only on sorted event times across all trains, not matched train pairs.",
            whatToGuard: "Sort arrivals[] and departures[] separately.",
          },
        ],
      },
    },
  },
  {
    id: "cc-max-subarray-k",
    platform: "codechef",
    title: "Maximum Sum Subarray of Size K",
    difficulty: "easy",
    topic: "Sliding Window",
    externalUrl: "https://www.codechef.com/practice",
    guideSpec: {
      statement:
        "Given an integer array nums and positive integer k <= nums.length, return the maximum sum over all contiguous subarrays of exact length k.",
      runner: {
        functionName: "maxWindowSumOfSizeK",
        kind: "standard",
        comparator: "exact",
        starterCode: `function maxWindowSumOfSizeK(nums, k) {\n  // Max sum among all contiguous subarrays of length k\n  \n}`,
        visibleTestCases: [
          {
            id: "vis-1",
            label: "Case 1",
            inputDisplay: "nums = [2,1,5,1,3,2], k = 3",
            expectedDisplay: "9",
            args: [[2, 1, 5, 1, 3, 2], 3],
            expected: 9,
          },
          {
            id: "vis-2",
            label: "Case 2",
            inputDisplay: "nums = [2,3,4,1,5], k = 2",
            expectedDisplay: "7",
            args: [[2, 3, 4, 1, 5], 2],
            expected: 7,
          },
          {
            id: "vis-3",
            label: "Case 3",
            inputDisplay: "nums = [100,200,300,400], k = 2",
            expectedDisplay: "700",
            args: [[100, 200, 300, 400], 2],
            expected: 700,
          },
        ],
      },
      guide: {
        mentalModel:
          "Maintain a fixed-size sliding window sum: add entering nums[i] and subtract leaving nums[i - k].",
        steps: [
          "Sum first k elements into windowSum and set best = windowSum.",
          "For i = k..n-1: windowSum += nums[i] - nums[i - k]; best = Math.max(best, windowSum).",
        ],
        examples: [
          {
            level: "easy",
            title: "Whole Array Window",
            inputSummary: "nums=[4,9,1], k=3",
            walkthrough: "Only 1 window exists summing to 14.",
            answer: "14",
          },
          {
            level: "medium",
            title: "Negative Values",
            inputSummary: "nums=[-5,-2,-1,-4], k=2",
            walkthrough: "Initialize best to first window sum (-7), update to [-2,-1] = -3.",
            answer: "-3",
          },
          {
            level: "hard",
            title: "Rolling Window Slide",
            inputSummary: "nums=[2,1,5,1,3,2], k=3",
            walkthrough: "Window [5,1,3] hits max 9.",
            answer: "9",
          },
        ],
      },
      edgeCases: {
        summary:
          "Initialize best from first window sum, NOT 0 (negatives fail if initialized to 0).",
        pitfalls: [
          {
            title: "Initializing maxSum = 0",
            whyItFails: "All-negative arrays return 0 instead of largest negative sum.",
            whatToGuard: "Initialize best to sum of first k elements.",
          },
        ],
      },
    },
  },
  {
    id: "cc-subarray-gcd-1",
    platform: "codechef",
    title: "Largest Subarray with GCD 1",
    difficulty: "medium",
    topic: "Number Theory · GCD",
    externalUrl: "https://www.codechef.com/problems/AMSGAME1",
    guideSpec: {
      statement:
        "Given positive integer array nums, return nums.length if the greatest common divisor (GCD) of the entire array equals 1; otherwise return -1.",
      runner: {
        functionName: "largestCoprimeArrayLength",
        kind: "standard",
        comparator: "exact",
        starterCode: `function largestCoprimeArrayLength(nums) {\n  // Return nums.length if overall array GCD === 1, else -1\n  \n}`,
        visibleTestCases: [
          {
            id: "vis-1",
            label: "Case 1",
            inputDisplay: "nums = [2,3,5]",
            expectedDisplay: "3",
            args: [[2, 3, 5]],
            expected: 3,
          },
          {
            id: "vis-2",
            label: "Case 2",
            inputDisplay: "nums = [6,10,15]",
            expectedDisplay: "3",
            args: [[6, 10, 15]],
            expected: 3,
          },
          {
            id: "vis-3",
            label: "Case 3",
            inputDisplay: "nums = [4,8,12]",
            expectedDisplay: "-1",
            args: [[4, 8, 12]],
            expected: -1,
          },
        ],
      },
      guide: {
        mentalModel:
          "Because GCD can only shrink or stay equal as elements are appended, if ANY subarray has GCD 1 then the whole array also has GCD 1!",
        steps: [
          "Fold g = gcd(g, nums[i]) using Euclidean algorithm across all elements.",
          "Return g === 1 ? nums.length : -1.",
        ],
        examples: [
          {
            level: "easy",
            title: "Common Factor Present",
            inputSummary: "[4,8,12]",
            walkthrough: "All share factor 4 -> GCD = 4 != 1.",
            answer: "-1",
          },
          {
            level: "medium",
            title: "Pairwise Non-Coprime, Collectively Coprime",
            inputSummary: "[6,10,15]",
            walkthrough: "gcd(6,10)=2, gcd(2,15)=1 -> entire array valid.",
            answer: "3",
          },
          {
            level: "hard",
            title: "Single Element Edge",
            inputSummary: "[1] vs [7]",
            walkthrough: "gcd([1]) = 1 -> 1; gcd([7]) = 7 -> -1.",
            answer: "1 / -1",
          },
        ],
      },
      edgeCases: {
        summary:
          "Adding more numbers never increases GCD above 1, so whole array works whenever GCD === 1.",
        pitfalls: [
          {
            title: "Checking Pairwise Coprimality Only",
            whyItFails: "[6, 10, 15] has no pair with GCD 1, yet overall GCD IS 1.",
            whatToGuard: "Fold GCD across the entire array.",
          },
        ],
      },
    },
  },
];

export function getExtraPotdProblem(id: string): ExtraPotdProblemSpec | null {
  return EXTRA_POTD_PROBLEMS.find((p) => p.id === id) ?? null;
}
