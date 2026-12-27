import type { HiddenTestCase } from "./problem-guides-types";

if (typeof window !== "undefined" && !process.env["VITEST"]) {
  throw new Error("potd-hidden-testcases-server.ts is server-only and must never run in the browser.");
}

/**
 * Server-only hidden test cases. NEVER import from any "use client" module.
 */
export const POTD_HIDDEN_TESTCASES: Record<string, HiddenTestCase[]> = {
  "gfg-kadane": [
          {
            id: "hid-1",
            args: [[-1]],
            expected: -1,
            failureClue: "Non-empty rule requires keeping single negative element.",
          },
          {
            id: "hid-2",
            args: [[1, -2, 3, 4, -5, 8]],
            expected: 10,
            failureClue: "Best segment [3,4,-5,8] sums to 10.",
          },
          {
            id: "hid-3",
            args: [[-5, -1, -9]],
            expected: -1,
            failureClue: "All-negative input chooses the largest single element.",
          },
        ],
  "gfg-missing-number": [
          {
            id: "hid-1",
            args: [[2]],
            expected: 1,
            failureClue: "Handles missing 1 when array has length 1.",
          },
          {
            id: "hid-2",
            args: [[1, 2, 3]],
            expected: 4,
            failureClue: "Handles missing n + 1 boundary element.",
          },
          {
            id: "hid-3",
            args: [[5, 3, 1, 2]],
            expected: 4,
            failureClue: "Works on unsorted input.",
          },
        ],
  "gfg-leaders-in-array": [
          {
            id: "hid-1",
            args: [[5]],
            expected: [5],
            failureClue: "Single element is always a leader.",
          },
          {
            id: "hid-2",
            args: [[1, 2, 3, 4]],
            expected: [4],
            failureClue: "Strictly increasing array only has rightmost element.",
          },
          {
            id: "hid-3",
            args: [[5, 5, 5]],
            expected: [5, 5, 5],
            failureClue: "Ties >= count as leaders.",
          },
        ],
  "gfg-min-platforms": [
          {
            id: "hid-1",
            args: [
              [900, 1000],
              [1000, 1100],
            ],
            expected: 2,
            failureClue:
              "Same-minute arrival & departure cannot reuse platform (arr[i] <= dep[j]).",
          },
          {
            id: "hid-2",
            args: [[900], [1200]],
            expected: 1,
            failureClue: "Single train needs 1 platform.",
          },
          {
            id: "hid-3",
            args: [
              [900, 930, 920],
              [950, 1000, 940],
            ],
            expected: 3,
            failureClue: "All 3 overlap at minute 930.",
          },
        ],
  "cc-max-subarray-k": [
          {
            id: "hid-1",
            args: [[-5, -2, -1, -4], 2],
            expected: -3,
            failureClue: "Handle negative window sums cleanly (-2 + -1 = -3).",
          },
          {
            id: "hid-2",
            args: [[4, 9, 1], 3],
            expected: 14,
            failureClue: "When k === nums.length return sum of whole array.",
          },
          {
            id: "hid-3",
            args: [[7, 1, 9, 3], 1],
            expected: 9,
            failureClue: "When k === 1 return max element.",
          },
        ],
  "cc-subarray-gcd-1": [
          {
            id: "hid-1",
            args: [[1]],
            expected: 1,
            failureClue: "Single element 1 has GCD 1.",
          },
          {
            id: "hid-2",
            args: [[7]],
            expected: -1,
            failureClue: "Single element > 1 has GCD > 1.",
          },
          {
            id: "hid-3",
            args: [[12, 18, 25]],
            expected: 3,
            failureClue: "gcd(gcd(12,18), 25) = gcd(6, 25) = 1.",
          },
        ],
};
