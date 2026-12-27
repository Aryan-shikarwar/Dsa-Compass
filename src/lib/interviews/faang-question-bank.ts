import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";
import { CLIENT_PROBLEM_TESTCASES } from "@/lib/data/problem-testcases";

export type InterviewMode = "faang" | "faang-medium" | "faang-hard" | "mixed-classic";

export interface FaangQuestionProfile {
  slug: string;
  interviewFocus: string;
  optimalTime: string;
  optimalSpace: string;
  optimalPattern: string;
  optimalPatternSlug: string;
  optimalApproachSummary: string;
  keyConcepts: string[];
  edgeCases: string[];
  followUpQuestion: string;
}

export const FAANG_QUESTION_PROFILES: Record<string, FaangQuestionProfile> = {
  "3sum": {
    slug: "3sum",
    interviewFocus: "Sorting & Two Pointers",
    optimalTime: "O(n²)",
    optimalSpace: "O(1)",
    optimalPattern: "Sort + Two Pointers",
    optimalPatternSlug: "two-pointers",
    optimalApproachSummary:
      "Sort the array once, fix one anchor index while skipping duplicates, and sweep the remaining subarray with opposite left/right pointers.",
    keyConcepts: ["sort", "two pointer", "left", "right", "duplicate", "skip", "anchor", "sum"],
    edgeCases: ["duplicate triplets", "fewer than 3 elements", "all zeros or all negative/positive"],
    followUpQuestion:
      "How would you generalize this cleanly to kSum, and how do you avoid returning duplicate tuples without allocating a Set?",
  },
  "container-with-most-water": {
    slug: "container-with-most-water",
    interviewFocus: "Greedy Two Pointers",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalPattern: "Opposite Two Pointers",
    optimalPatternSlug: "two-pointers",
    optimalApproachSummary:
      "Start pointers at both ends and always advance the shorter wall inward, since moving the taller wall can never increase the limiting height.",
    keyConcepts: ["two pointer", "left", "right", "shorter", "min", "width", "area", "greedy"],
    edgeCases: ["equal heights", "minimum length of 2", "zeros inside the array"],
    followUpQuestion:
      "Can you prove mathematically why discarding the shorter wall never skips the global optimum?",
  },
  "longest-substring-without-repeating-characters": {
    slug: "longest-substring-without-repeating-characters",
    interviewFocus: "Dynamic Sliding Window",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Sliding Window + Hash Map/Set",
    optimalPatternSlug: "sliding-window",
    optimalApproachSummary:
      "Expand the right pointer while tracking active characters or last-seen indices, advancing the left boundary whenever a duplicate appears.",
    keyConcepts: ["sliding window", "map", "set", "left", "right", "duplicate", "last seen", "shrink"],
    edgeCases: ["empty string", "all identical characters", "unicode or whitespace characters"],
    followUpQuestion:
      "What changes if we know the input is strictly 7-bit ASCII vs arbitrary Unicode characters?",
  },
  "product-of-array-except-self": {
    slug: "product-of-array-except-self",
    interviewFocus: "Prefix & Suffix Accumulation",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalPattern: "Prefix / Suffix Products",
    optimalPatternSlug: "prefix-sum",
    optimalApproachSummary:
      "Store running prefix products directly in the output array on the first pass, then multiply by a running suffix scalar in reverse.",
    keyConcepts: ["prefix", "suffix", "division", "zero", "output array", "two pass", "running"],
    edgeCases: ["single zero", "two or more zeros", "negative numbers"],
    followUpQuestion:
      "How does your approach prevent division-by-zero bugs and stay within O(1) extra space excluding the output array?",
  },
  "group-anagrams": {
    slug: "group-anagrams",
    interviewFocus: "Canonical Key Hashing",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Hash Map with Frequency Key",
    optimalPatternSlug: "hashing",
    optimalApproachSummary:
      "Bucket words in a hash map keyed by either a 26-letter frequency signature (linear per word) or sorted characters.",
    keyConcepts: ["hash map", "frequency", "count", "signature", "key", "bucket", "sort"],
    edgeCases: ["empty strings", "single-character words", "no anagram pairs"],
    followUpQuestion:
      "When does a 26-bucket frequency signature beat sorting each word, and how would you handle Unicode strings?",
  },
  "top-k-frequent-elements": {
    slug: "top-k-frequent-elements",
    interviewFocus: "Bucket Sort / Heap Selection",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Frequency Map + Bucket Sort",
    optimalPatternSlug: "heaps",
    optimalApproachSummary:
      "Count occurrences with a hash map and group values into frequency-indexed buckets (O(n)) or maintain a min-heap of size k (O(n log k)).",
    keyConcepts: ["frequency", "map", "bucket", "heap", "min heap", "priority queue", "k"],
    edgeCases: ["k equals number of unique elements", "all elements identical", "negative numbers"],
    followUpQuestion:
      "If k is tiny (say k = 5) and n is in the billions from a live stream, would you choose bucket sort, min-heap, or quickselect?",
  },
  "longest-consecutive-sequence": {
    slug: "longest-consecutive-sequence",
    interviewFocus: "Sequence Start Hashing",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Hash Set Start Detection",
    optimalPatternSlug: "hashing",
    optimalApproachSummary:
      "Insert all numbers into a Hash Set and only expand forward from sequence starts (where num - 1 is absent) so each element is visited at most twice.",
    keyConcepts: ["set", "hash set", "start", "num - 1", "streak", "duplicate", "linear"],
    edgeCases: ["empty array", "duplicate values", "negative numbers and single element"],
    followUpQuestion:
      "Why is the nested while loop inside the for loop still amortized O(n) rather than O(n²)?",
  },
  "search-in-rotated-sorted-array": {
    slug: "search-in-rotated-sorted-array",
    interviewFocus: "Modified Binary Search",
    optimalTime: "O(log n)",
    optimalSpace: "O(1)",
    optimalPattern: "Binary Search (Sorted Half)",
    optimalPatternSlug: "binary-search",
    optimalApproachSummary:
      "At each midpoint, identify which half is strictly sorted, check whether target lies in that range, and discard the other half.",
    keyConcepts: ["binary search", "mid", "sorted half", "left", "right", "pivot", "target", "invariant"],
    edgeCases: ["unrotated array", "single-element array", "target at pivot or missing"],
    followUpQuestion:
      "What breaks in your condition if duplicate elements are allowed, and how would worst-case runtime change?",
  },
  "lru-cache": {
    slug: "lru-cache",
    interviewFocus: "System-Style Data Structure Design",
    optimalTime: "O(1)",
    optimalSpace: "O(n)",
    optimalPattern: "Hash Map + Doubly Linked List",
    optimalPatternSlug: "hashing",
    optimalApproachSummary:
      "Combine a hash map for O(1) key lookup with a doubly linked list (using sentinel head/tail nodes) to promote and evict entries in O(1).",
    keyConcepts: ["hash map", "doubly linked", "head", "tail", "evict", "capacity", "sentinel", "order"],
    edgeCases: ["capacity of 1", "updating an existing key", "get/put order refreshing recency"],
    followUpQuestion:
      "How would you adapt this design to be thread-safe under high read concurrency or add per-key TTL expiration?",
  },
  "number-of-islands": {
    slug: "number-of-islands",
    interviewFocus: "Grid Graph Traversal",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "DFS / BFS Flood Fill",
    optimalPatternSlug: "graph-traversal",
    optimalApproachSummary:
      "Scan the grid and launch DFS/BFS whenever unvisited land is found, marking connected cells visited to count each component exactly once.",
    keyConcepts: ["dfs", "bfs", "visited", "grid", "flood fill", "queue", "component", "bounds"],
    edgeCases: ["all water or all land", "1×1 grid", "call-stack depth on huge snaking island"],
    followUpQuestion:
      "If recursion depth overflows on a 10,000×10,000 grid, how would you rewrite it and what if you cannot mutate the input grid?",
  },
  "course-schedule": {
    slug: "course-schedule",
    interviewFocus: "Cycle Detection / Topological Sort",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Kahn's BFS / 3-State DFS",
    optimalPatternSlug: "topological-sort",
    optimalApproachSummary:
      "Build a directed adjacency list and detect cycles using either Kahn's in-degree BFS queue or DFS with visiting/visited states.",
    keyConcepts: ["graph", "topological", "in-degree", "kahn", "cycle", "dfs", "bfs", "adjacency"],
    edgeCases: ["disconnected components", "no prerequisites", "self-loop or 2-node cycle"],
    followUpQuestion:
      "How would you modify this to return a valid course order or identify the specific prerequisite cycle?",
  },
  "coin-change": {
    slug: "coin-change",
    interviewFocus: "Unbounded Knapsack DP",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Bottom-Up Dynamic Programming",
    optimalPatternSlug: "dynamic-programming",
    optimalApproachSummary:
      "Tabulate the minimum coins needed for every sub-amount from 0 to amount (O(amount × coins)) instead of greedy selection, which fails on non-canonical coins.",
    keyConcepts: ["dp", "tabulation", "memo", "subproblem", "amount", "greedy", "infinity", "transition"],
    edgeCases: ["amount is 0", "impossible amount returning -1", "non-canonical coins like [1,3,4]"],
    followUpQuestion:
      "Give a concrete counterexample where greedy coin selection fails, and explain how BFS compares to bottom-up DP here.",
  },
  "merge-intervals": {
    slug: "merge-intervals",
    interviewFocus: "Interval Sorting & Sweeping",
    optimalTime: "O(n log n)",
    optimalSpace: "O(n)",
    optimalPattern: "Sort by Start + Greedy Merge",
    optimalPatternSlug: "greedy",
    optimalApproachSummary:
      "Sort intervals by start time, then sweep once extending the previous interval's end whenever the next interval overlaps.",
    keyConcepts: ["sort", "start", "end", "overlap", "merge", "max", "sweep", "greedy"],
    edgeCases: ["touching endpoints [1,4] & [4,5]", "fully nested interval [1,10] & [2,5]", "single interval"],
    followUpQuestion:
      "If intervals arrive continuously as a sorted or unsorted stream, what data structure would you use to keep them merged?",
  },
  "validate-binary-search-tree": {
    slug: "validate-binary-search-tree",
    interviewFocus: "Tree Range Invariants",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "DFS Range Bounds / Inorder",
    optimalPatternSlug: "tree-traversal",
    optimalApproachSummary:
      "Propagate strict (min, max) bounds down every recursive call—or verify strictly increasing inorder traversal—rather than checking only immediate children.",
    keyConcepts: ["min", "max", "bound", "range", "inorder", "strict", "subtree", "dfs"],
    edgeCases: ["node violating an ancestor bound", "duplicate values", "single node or integer extreme values"],
    followUpQuestion:
      "Why is checking only node.left.val < node.val < node.right.val insufficient?",
  },
  "lowest-common-ancestor-of-a-binary-search-tree": {
    slug: "lowest-common-ancestor-of-a-binary-search-tree",
    interviewFocus: "BST Property Exploitation",
    optimalTime: "O(log n)",
    optimalSpace: "O(1)",
    optimalPattern: "Iterative BST Split-Point Search",
    optimalPatternSlug: "tree-traversal",
    optimalApproachSummary:
      "Walk down from the root moving left when both nodes are smaller and right when both are larger; the first split point (or match) is the LCA.",
    keyConcepts: ["bst", "split", "left", "right", "iterative", "ancestor", "height", "property"],
    edgeCases: ["p is an ancestor of q", "skewed BST (O(n) worst case)", "root itself is the LCA"],
    followUpQuestion:
      "How would your solution change if this were an arbitrary binary tree instead of a BST?",
  },
  "trapping-rain-water": {
    slug: "trapping-rain-water",
    interviewFocus: "Two-Pointer Invariant Optimization",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalPattern: "Opposite Two Pointers",
    optimalPatternSlug: "two-pointers",
    optimalApproachSummary:
      "Track leftMax and rightMax from both ends, always advancing the pointer with the smaller boundary because its trapped water is already strictly determined.",
    keyConcepts: ["two pointer", "leftmax", "rightmax", "prefix", "suffix", "water", "min", "boundary"],
    edgeCases: ["fewer than 3 bars", "strictly increasing/decreasing bars", "flat terrain or zeros"],
    followUpQuestion:
      "Compare the two-pointer O(1) space solution against prefix/suffix arrays and monotonic stack—when is each easier to explain?",
  },
  "minimum-window-substring": {
    slug: "minimum-window-substring",
    interviewFocus: "Hard Sliding Window Matching",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Sliding Window + Need/Have Counter",
    optimalPatternSlug: "sliding-window",
    optimalApproachSummary:
      "Maintain required character counts plus a matched counter so expanding right and shrinking left each run in amortized O(1) per character.",
    keyConcepts: ["sliding window", "need", "have", "formed", "shrink", "frequency", "map", "expand"],
    edgeCases: ["duplicate chars in target t", "no valid window exists", "t longer than s"],
    followUpQuestion:
      "How does tracking a `have === need` counter avoid rescanning the frequency map on every step?",
  },
  "largest-rectangle-in-histogram": {
    slug: "largest-rectangle-in-histogram",
    interviewFocus: "Monotonic Stack Boundary Finding",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Monotonic Increasing Stack",
    optimalPatternSlug: "monotonic-stack",
    optimalApproachSummary:
      "Keep bar indices in strictly increasing height order; when a shorter bar arrives, pop taller bars and compute each popped bar's widest span.",
    keyConcepts: ["monotonic", "stack", "pop", "width", "height", "increasing", "sentinel", "boundary"],
    edgeCases: ["strictly increasing bars left in stack", "all equal heights", "bar of height 0"],
    followUpQuestion:
      "How can you reuse this exact function to solve Maximal Rectangle in a 2D binary matrix?",
  },
  "binary-tree-maximum-path-sum": {
    slug: "binary-tree-maximum-path-sum",
    interviewFocus: "Postorder Tree DP",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Postorder Gain Propagation",
    optimalPatternSlug: "tree-traversal",
    optimalApproachSummary:
      "Compute each node's best single-branch downward gain (clamping negatives to 0), update a global max with the bent path through the node, and return only one branch upward.",
    keyConcepts: ["postorder", "dfs", "global", "clamp", "negative", "branch", "gain", "return"],
    edgeCases: ["all negative node values", "single-node tree", "path not passing through root"],
    followUpQuestion:
      "Why must the recursive return value choose at most one child branch while the global answer can use both?",
  },
  "merge-k-sorted-lists": {
    slug: "merge-k-sorted-lists",
    interviewFocus: "K-Way Merge & Heap/D&C",
    optimalTime: "O(n log k)",
    optimalSpace: "O(k)",
    optimalPattern: "Min-Heap / Divide & Conquer",
    optimalPatternSlug: "heaps",
    optimalApproachSummary:
      "Merge pairwise using divide-and-conquer or pull the smallest head repeatedly from a min-heap of size k so every node is processed in O(log k).",
    keyConcepts: ["heap", "min heap", "divide", "conquer", "pairwise", "dummy", "head", "log k"],
    edgeCases: ["empty outer list", "some lists null/empty", "k = 1 or duplicate node values"],
    followUpQuestion:
      "Compare space complexity and cache locality between a size-k min-heap and iterative divide-and-conquer merging.",
  },
  "find-median-from-data-stream": {
    slug: "find-median-from-data-stream",
    interviewFocus: "Dual-Heap Streaming Design",
    optimalTime: "O(log n)",
    optimalSpace: "O(n)",
    optimalPattern: "Two Heaps (Max + Min)",
    optimalPatternSlug: "heaps",
    optimalApproachSummary:
      "Partition the stream into a max-heap for the lower half and a min-heap for the upper half, rebalancing so sizes differ by at most 1 for O(1) median queries.",
    keyConcepts: ["max heap", "min heap", "two heap", "balance", "lower", "upper", "median", "stream"],
    edgeCases: ["single element stream", "even vs odd total count", "duplicate/negative numbers"],
    followUpQuestion:
      "If 99% of numbers fall within [0, 100], how would you optimize memory and time to O(1)?",
  },
  "sliding-window-maximum": {
    slug: "sliding-window-maximum",
    interviewFocus: "Monotonic Deque Optimization",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "Monotonic Decreasing Deque",
    optimalPatternSlug: "monotonic-stack",
    optimalApproachSummary:
      "Store candidate indices in a decreasing deque: evict out-of-window indices from the front and smaller values from the back so the front is always the window maximum.",
    keyConcepts: ["deque", "monotonic", "decreasing", "front", "back", "evict", "index", "window"],
    edgeCases: ["k = 1", "k equals array length", "strictly decreasing or all equal elements"],
    followUpQuestion:
      "Why do we store indices rather than raw values in the deque, and how does this beat a max-heap?",
  },
  "word-ladder": {
    slug: "word-ladder",
    interviewFocus: "Shortest Path BFS on Implicit Graph",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalPattern: "BFS / Bidirectional BFS",
    optimalPatternSlug: "graph-traversal",
    optimalApproachSummary:
      "Run level-order BFS from beginWord using pattern buckets (e.g., h*t) to generate neighbors quickly and guarantee the shortest transformation length.",
    keyConcepts: ["bfs", "queue", "shortest", "pattern", "visited", "level", "bidirectional", "wildcard"],
    edgeCases: ["endWord missing from dictionary", "unreachable transformation returning 0", "cycles between words"],
    followUpQuestion:
      "How does bidirectional BFS reduce the branching factor on large dictionaries?",
  },
  "median-of-two-sorted-arrays": {
    slug: "median-of-two-sorted-arrays",
    interviewFocus: "Partition Binary Search",
    optimalTime: "O(log n)",
    optimalSpace: "O(1)",
    optimalPattern: "Binary Search on Partition",
    optimalPatternSlug: "binary-search",
    optimalApproachSummary:
      "Binary search the partition index on the shorter array so left-half elements are all ≤ right-half elements, computing the median directly from the four border values.",
    keyConcepts: ["binary search", "partition", "shorter", "left", "right", "infinity", "half", "border"],
    edgeCases: ["one array empty", "odd vs even combined length", "non-overlapping ranges requiring ±Infinity sentinels"],
    followUpQuestion:
      "Why do we binary search on the shorter array specifically, and what happens if partition hits index 0 or length?",
  },
};

export interface PickedInterviewQuestion {
  slug: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  platformUrl: string;
  profile: FaangQuestionProfile;
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

function toPickedQuestion(slug: string): PickedInterviewQuestion | null {
  const meta = SEED_CANONICAL_PROBLEMS.find((p) => p.slug === slug);
  const runner = CLIENT_PROBLEM_TESTCASES[slug];
  const profile = FAANG_QUESTION_PROFILES[slug];
  if (!meta || !runner || !profile) return null;
  return {
    slug: meta.slug,
    title: meta.title,
    difficulty: meta.difficulty,
    topic: meta.topic,
    platformUrl: meta.external_url,
    profile,
  };
}

/**
 * Picks 2 distinct random runnable FAANG-level interview questions from different
 * topics/patterns wherever possible. Every returned problem is guaranteed to have
 * in-browser starter code and visible test cases.
 */
export function pickRandomFaangPair(
  mode: InterviewMode = "faang",
  rng: () => number = Math.random
): PickedInterviewQuestion[] {
  const allFaang = Object.keys(FAANG_QUESTION_PROFILES)
    .map(toPickedQuestion)
    .filter((q): q is PickedInterviewQuestion => q !== null);

  const mediums = shuffle(
    allFaang.filter((q) => q.difficulty === "medium"),
    rng
  );
  const hards = shuffle(
    allFaang.filter((q) => q.difficulty === "hard"),
    rng
  );

  if (mode === "faang") {
    const first = mediums[0];
    if (!first) return shuffle(allFaang, rng).slice(0, 2);
    const second =
      hards.find((h) => h.topic !== first.topic) ?? hards[0] ?? mediums[1];
    return second ? [first, second] : [first];
  }

  if (mode === "faang-medium") {
    const first = mediums[0];
    if (!first) return shuffle(allFaang, rng).slice(0, 2);
    const second = mediums.find((m) => m.slug !== first.slug && m.topic !== first.topic) ?? mediums[1];
    return second ? [first, second] : [first];
  }

  if (mode === "faang-hard") {
    const first = hards[0];
    if (!first) return shuffle(allFaang, rng).slice(0, 2);
    const second = hards.find((h) => h.slug !== first.slug && h.topic !== first.topic) ?? hards[1];
    return second ? [first, second] : [first];
  }

  // mixed-classic: any 2 distinct topics across runnable FAANG bank
  const mixed = shuffle(allFaang, rng);
  const first = mixed[0];
  if (!first) return [];
  const second = mixed.find((q) => q.slug !== first.slug && q.topic !== first.topic) ?? mixed[1];
  return second ? [first, second] : [first];
}

export function getFaangProfile(slug: string): FaangQuestionProfile | null {
  return FAANG_QUESTION_PROFILES[slug] ?? null;
}
