import { expandTuples, type CompactTuple } from "./roadmap-builder";

/**
 * Remaining 29 canonical problems completing Yangshun Tay's Blind 75 (46 existing + 29 = 75).
 * Source: https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-Your-Time-OVOisMSecure
 * Note: LeetCode Premium problems are included with their official LeetCode URLs.
 */
const BLIND_75_EXTRA_TUPLES: CompactTuple[] = [
  // Array
  ["maximum-subarray", "Maximum Subarray", "m", "Arrays & Hashing"],
  ["maximum-product-subarray", "Maximum Product Subarray", "m", "Arrays & Hashing"],
  // Binary / Bit Manipulation
  ["sum-of-two-integers", "Sum of Two Integers", "m", "Bit Manipulation"],
  ["number-of-1-bits", "Number of 1 Bits", "e", "Bit Manipulation"],
  ["counting-bits", "Counting Bits", "e", "Bit Manipulation"],
  ["missing-number", "Missing Number", "e", "Bit Manipulation"],
  ["reverse-bits", "Reverse Bits", "e", "Bit Manipulation"],
  // Dynamic Programming
  ["combination-sum-iv", "Combination Sum IV", "m", "Dynamic Programming"],
  ["house-robber", "House Robber", "m", "Dynamic Programming"],
  ["house-robber-ii", "House Robber II", "m", "Dynamic Programming"],
  ["decode-ways", "Decode Ways", "m", "Dynamic Programming"],
  ["unique-paths", "Unique Paths", "m", "Dynamic Programming"],
  ["jump-game", "Jump Game", "m", "Dynamic Programming"],
  // Graphs
  ["pacific-atlantic-water-flow", "Pacific Atlantic Water Flow", "m", "Graphs"],
  ["alien-dictionary", "Alien Dictionary", "h", "Graphs"],
  ["graph-valid-tree", "Graph Valid Tree", "m", "Graphs"],
  [
    "number-of-connected-components-in-an-undirected-graph",
    "Number of Connected Components in an Undirected Graph",
    "m",
    "Graphs",
  ],
  // Intervals (LeetCode Premium)
  ["meeting-rooms", "Meeting Rooms", "e", "Intervals"],
  ["meeting-rooms-ii", "Meeting Rooms II", "m", "Intervals"],
  // Linked List
  ["merge-k-sorted-lists", "Merge k Sorted Lists", "h", "Linked List"],
  ["reorder-list", "Reorder List", "m", "Linked List"],
  // Matrix / Backtracking
  ["word-search", "Word Search", "m", "Backtracking"],
  // Strings
  ["longest-palindromic-substring", "Longest Palindromic Substring", "m", "Strings"],
  ["palindromic-substrings", "Palindromic Substrings", "m", "Strings"],
  ["encode-and-decode-strings", "Encode and Decode Strings", "m", "Arrays & Hashing"],
  // Trees & Tries
  ["serialize-and-deserialize-binary-tree", "Serialize and Deserialize Binary Tree", "h", "Trees"],
  ["implement-trie-prefix-tree", "Implement Trie (Prefix Tree)", "m", "Tries"],
  [
    "design-add-and-search-words-data-structure",
    "Design Add and Search Words Data Structure",
    "m",
    "Tries",
  ],
  ["word-search-ii", "Word Search II", "h", "Tries"],
  // Heap (note: top-k-frequent-elements already in seed-catalog; add find-median-from-data-stream!)
  ["find-median-from-data-stream", "Find Median from Data Stream", "h", "Heap / Priority Queue"],
];

/**
 * Exact 29 extra slugs to bring Blind 75 from 46 -> 75 without double-counting
 * `top-k-frequent-elements` / `merge-k-sorted-lists`.
 */
export const BLIND_75_EXTRA = expandTuples(BLIND_75_EXTRA_TUPLES);
export const BLIND_75_EXACT_SLUGS = [
  "maximum-subarray",
  "maximum-product-subarray",
  "sum-of-two-integers",
  "number-of-1-bits",
  "counting-bits",
  "missing-number",
  "reverse-bits",
  "combination-sum-iv",
  "house-robber",
  "house-robber-ii",
  "decode-ways",
  "unique-paths",
  "jump-game",
  "pacific-atlantic-water-flow",
  "alien-dictionary",
  "graph-valid-tree",
  "number-of-connected-components-in-an-undirected-graph",
  "meeting-rooms",
  "meeting-rooms-ii",
  "merge-k-sorted-lists",
  "reorder-list",
  "word-search",
  "longest-palindromic-substring",
  "palindromic-substrings",
  "encode-and-decode-strings",
  "serialize-and-deserialize-binary-tree",
  "implement-trie-prefix-tree",
  "design-add-and-search-words-data-structure",
  "word-search-ii",
];
