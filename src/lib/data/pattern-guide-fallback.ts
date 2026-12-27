import { SEED_CANONICAL_PROBLEMS } from "./seed-catalog";
import { PATTERN_LIBRARY, type PatternEntry } from "./pattern-library";
import { CLIENT_PROBLEM_TESTCASES } from "./problem-testcases";
import type { ProblemHintGuide } from "./problem-guides-types";
import type { ProblemEdgeCaseGuide } from "./problem-edge-cases-part1";

function findMatchingPattern(slug: string): PatternEntry {
  const prob = SEED_CANONICAL_PROBLEMS.find((p) => p.slug === slug);
  const hay = `${slug} ${prob?.topic ?? ""} ${prob?.subtopic ?? ""}`.toLowerCase();

  const matchRules: Array<[RegExp, string]> = [
    [/binary-search|koko|rotated|median-of-two|search-a-2d|search-insert|peak|sqrtx|nth-root|aggressive-cows|allocate/, "binary-search"],
    [/sliding-window|substring|permutation-in-string|anagrams/, "sliding-window"],
    [/two-sum-ii|two-pointer|3sum|4sum|palindrome|container|trapping|boats/, "two-pointers"],
    [/stack|parenthes|temperatures|car-fleet|rpn|calculator|histogram|largest-rectangle|asteroid|decode-string/, "monotonic-stack"],
    [/prefix|subarray-sum|xor-k|product-array/, "prefix-sum"],
    [/heap|kth-largest|median-from-data|k-closest|last-stone|task-scheduler|twitter|ugly|ipo|ropes|huffman/, "heaps"],
    [/union|redundant-connection|connected-components|accounts-merge|provinces|equations/, "union-find"],
    [/course-schedule|alien-dictionary|topological|itinerary/, "topological-sort"],
    [/tree|bst|trie|invert|balanced|diameter|right-side|good-nodes|path-sum|leaves|ancestor|inorder|preorder|postorder/, "tree-traversal"],
    [/graph|island|water-flow|rotting|walls-and-gates|surrounded|word-ladder|network-delay|dijkstra|bellman|floyd|mst|bipartite|flood|lock|snakes|town-judge|enclaves|keys-and-rooms|province/, "graph-traversal"],
    [/subset|combination|permutation|n-queens|word-search|sudoku|rat-in-a-maze|m-coloring|letter-combinations|restore-ip|matchsticks/, "backtracking"],
    [/jump-game|gas-station|hand-of-straights|merge-triplets|partition-labels|interval|meeting-room|candy|lemonade|arrows|greedy|meetings|platforms|fractional/, "greedy"],
    [/dp|dynamic|robber|stair|decode-ways|unique-paths|coin-change|target-sum|interleaving|subsequence|edit-distance|burst-balloons|regex|knapsack|mcm|rod|triangle|falling-path|square|egg-drop|fibonacci|tribonacci|product-subarray|max-subarray|maximum-subarray|word-break|partition-equal|stock/, "dynamic-programming"],
  ];

  for (const [re, patSlug] of matchRules) {
    if (re.test(hay)) {
      const found = PATTERN_LIBRARY.find((p) => p.slug === patSlug);
      if (found) return found;
    }
  }
  return PATTERN_LIBRARY.find((p) => p.slug === "hashing") ?? PATTERN_LIBRARY[0]!;
}

/**
 * Generates an accurate, conceptual, zero-spoiler Hint Guide derived from the
 * problem's matched algorithmic pattern and visible test examples.
 * Never fabricates custom story statements or complete code solutions.
 */
export function buildPatternHintGuide(slug: string): ProblemHintGuide | null {
  const prob = SEED_CANONICAL_PROBLEMS.find((p) => p.slug === slug);
  if (!prob) return null;

  const pattern = findMatchingPattern(slug);
  const cfg = CLIENT_PROBLEM_TESTCASES[slug];
  const vis = cfg?.visibleTestCases ?? [];

  const ex = (idx: number, level: "easy" | "medium" | "hard", title: string) => {
    const tc = vis[idx];
    if (tc) {
      return {
        level,
        title,
        inputSummary: tc.inputDisplay,
        walkthrough: `Given ${tc.inputDisplay}, the expected result is ${tc.expectedDisplay}. Try tracing this case by hand before checking any hints.`,
        answer: tc.expectedDisplay,
      };
    }
    return {
      level,
      title,
      inputSummary: `${prob.title} (${prob.difficulty.toUpperCase()})`,
      walkthrough: `Try working through a tiny example on paper first to make sure you understand what the question is asking.`,
      answer: `Check your answer on ${prob.platform === "geeksforgeeks" ? "GeeksforGeeks" : "LeetCode"}.`,
    };
  };

  return {
    mentalModel: `In simple words, this is a "${pattern.name}" problem. ${pattern.whatItIs} The main rule to remember as you solve it is: ${pattern.coreInvariant}`,
    steps: pattern.stepByStep,
    examples: [
      ex(0, "easy", vis[0] ? "Try a Small Case First" : "Spot the Big Idea"),
      ex(1, "medium", vis[1] ? "Walk Through the Second Case" : "Follow the Main Rule"),
      ex(2, "hard", vis[2] ? "Test a Trickier Case" : "Check Tricky Inputs"),
    ],
  };
}

/**
 * Generates a pattern-specific Edge-Case Checklist for any canonical roadmap problem
 * that does not yet have a hand-authored per-problem edge-case file.
 */
export function buildPatternEdgeCaseGuide(slug: string): ProblemEdgeCaseGuide | null {
  const prob = SEED_CANONICAL_PROBLEMS.find((p) => p.slug === slug);
  if (!prob) return null;

  const pattern = findMatchingPattern(slug);
  return {
    summary: `Before submitting ${prob.title}, double-check these common ${pattern.name.toLowerCase()} mistakes so you don't trip on tricky test cases.`,
    pitfalls: [
      ...pattern.commonMistakes.slice(0, 3).map((mistake) => ({
        title: mistake,
        whyItFails: `This can break the main rule that keeps your ${pattern.name.toLowerCase()} solution correct.`,
        whatToGuard: `Trace a small input by hand and check that your rule still holds at every step.`,
      })),
      {
        title: "Tiny, Empty, Repeated, or Negative Inputs",
        whyItFails: "Starting a best answer at 0 or assuming at least 2 items often fails when numbers are negative or the input is very small.",
        whatToGuard: "Always test an empty list, a 1-item list, repeated values, and negative numbers (when allowed).",
      },
    ],
  };
}
