import type { ClientProblemRunnerConfig, RunnerComparator, VisibleTestCase } from "../../problem-guides-types";

export function makeVisibleConfig(
  functionName: string,
  starterCode: string,
  cases: Array<[args: unknown[], expected: unknown, inputDisplay: string, expectedDisplay?: string]>,
  comparator: RunnerComparator = "exact"
): ClientProblemRunnerConfig {
  const visibleTestCases: VisibleTestCase[] = cases.map(([args, expected, inputDisplay, expectedDisplay], i) => ({
    id: `vis-${i + 1}`,
    label: `Case ${i + 1}`,
    inputDisplay,
    expectedDisplay: expectedDisplay ?? JSON.stringify(expected),
    args,
    expected,
  }));
  return {
    functionName,
    kind: "standard",
    comparator,
    starterCode,
    visibleTestCases,
    hiddenTestCases: [],
  };
}

/**
 * Visible browser-practice runner configs for all 30 Blind 75 extra problems
 * (completing 75/75 Blind 75 solvable in-app).
 */
export const NC150_VISIBLE_PART_1: Record<string, ClientProblemRunnerConfig> = {
  "maximum-subarray": makeVisibleConfig(
    "maxSubArray",
    "function maxSubArray(nums) {\n  // Return the largest sum of a contiguous subarray\n  \n}",
    [
      [[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6, "nums = [-2,1,-3,4,-1,2,1,-5,4]"],
      [[[1]], 1, "nums = [1]"],
      [[[5, 4, -1, 7, 8]], 23, "nums = [5,4,-1,7,8]"],
    ]
  ),
  "maximum-product-subarray": makeVisibleConfig(
    "maxProduct",
    "function maxProduct(nums) {\n  // Return the largest product of a contiguous subarray\n  \n}",
    [
      [[[2, 3, -2, 4]], 6, "nums = [2,3,-2,4]"],
      [[[-2, 0, -1]], 0, "nums = [-2,0,-1]"],
      [[[-2, 3, -4]], 24, "nums = [-2,3,-4]"],
    ]
  ),
  "sum-of-two-integers": makeVisibleConfig(
    "getSum",
    "function getSum(a, b) {\n  // Return sum of a and b without using + or -\n  \n}",
    [
      [[1, 2], 3, "a = 1, b = 2"],
      [[2, 3], 5, "a = 2, b = 3"],
      [[-3, 7], 4, "a = -3, b = 7"],
    ]
  ),
  "number-of-1-bits": makeVisibleConfig(
    "hammingWeight",
    "function hammingWeight(n) {\n  // Return the count of set bits (1s) in unsigned integer n\n  \n}",
    [
      [[11], 3, "n = 11 (1011)"],
      [[128], 1, "n = 128"],
      [[2147483645], 30, "n = 2147483645"],
    ]
  ),
  "counting-bits": makeVisibleConfig(
    "countBits",
    "function countBits(n) {\n  // Return array ans of length n+1 with count of 1-bits for each i\n  \n}",
    [
      [[2], [0, 1, 1], "n = 2"],
      [[5], [0, 1, 1, 2, 1, 2], "n = 5"],
      [[0], [0], "n = 0"],
    ]
  ),
  "missing-number": makeVisibleConfig(
    "missingNumber",
    "function missingNumber(nums) {\n  // Return the missing number in range [0, nums.length]\n  \n}",
    [
      [[[3, 0, 1]], 2, "nums = [3,0,1]"],
      [[[0, 1]], 2, "nums = [0,1]"],
      [[[9, 6, 4, 2, 3, 5, 7, 0, 1]], 8, "nums = [9,6,4,2,3,5,7,0,1]"],
    ]
  ),
  "reverse-bits": makeVisibleConfig(
    "reverseBits",
    "function reverseBits(n) {\n  // Reverse the 32 bits of unsigned integer n\n  \n}",
    [
      [[43261596], 964176192, "n = 43261596"],
      [[4294967293], 3221225471, "n = 4294967293"],
      [[0], 0, "n = 0"],
    ]
  ),
  "combination-sum-iv": makeVisibleConfig(
    "combinationSum4",
    "function combinationSum4(nums, target) {\n  // Return number of ordered combinations summing to target\n  \n}",
    [
      [[[1, 2, 3], 4], 7, "nums = [1,2,3], target = 4"],
      [[[9], 3], 0, "nums = [9], target = 3"],
      [[[1, 2], 3], 3, "nums = [1,2], target = 3"],
    ]
  ),
  "house-robber": makeVisibleConfig(
    "rob",
    "function rob(nums) {\n  // Return max sum without taking adjacent elements\n  \n}",
    [
      [[[1, 2, 3, 1]], 4, "nums = [1,2,3,1]"],
      [[[2, 7, 9, 3, 1]], 12, "nums = [2,7,9,3,1]"],
      [[[2, 1, 1, 2]], 4, "nums = [2,1,1,2]"],
    ]
  ),
  "house-robber-ii": makeVisibleConfig(
    "rob",
    "function rob(nums) {\n  // Circular houses: first and last are adjacent\n  \n}",
    [
      [[[2, 3, 2]], 3, "nums = [2,3,2]"],
      [[[1, 2, 3, 1]], 4, "nums = [1,2,3,1]"],
      [[[1, 2, 3]], 3, "nums = [1,2,3]"],
    ]
  ),
  "decode-ways": makeVisibleConfig(
    "numDecodings",
    "function numDecodings(s) {\n  // Return total ways to decode digit string (A=1..Z=26)\n  \n}",
    [
      [["12"], 2, 's = "12"'],
      [["226"], 3, 's = "226"'],
      [["06"], 0, 's = "06"'],
    ]
  ),
  "unique-paths": makeVisibleConfig(
    "uniquePaths",
    "function uniquePaths(m, n) {\n  // Return number of paths from top-left to bottom-right (down/right only)\n  \n}",
    [
      [[3, 7], 28, "m = 3, n = 7"],
      [[3, 2], 3, "m = 3, n = 2"],
      [[1, 1], 1, "m = 1, n = 1"],
    ]
  ),
  "jump-game": makeVisibleConfig(
    "canJump",
    "function canJump(nums) {\n  // Return true if you can reach the last index\n  \n}",
    [
      [[[2, 3, 1, 1, 4]], true, "nums = [2,3,1,1,4]"],
      [[[3, 2, 1, 0, 4]], false, "nums = [3,2,1,0,4]"],
      [[[0]], true, "nums = [0]"],
    ]
  ),
  "pacific-atlantic-water-flow": makeVisibleConfig(
    "pacificAtlantic",
    "function pacificAtlantic(heights) {\n  // Return [r, c] cells that can flow to both Pacific and Atlantic\n  \n}",
    [
      [[[[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]], [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]], "5x5 heights grid"],
      [[[[1]]], [[0, 0]], "heights = [[1]]"],
      [[[[2, 1], [1, 2]]], [[0, 0], [0, 1], [1, 0], [1, 1]], "heights = [[2,1],[1,2]]"],
    ],
    "unorderedNestedArray"
  ),
  "alien-dictionary": makeVisibleConfig(
    "alienOrder",
    "function alienOrder(words) {\n  // Return a valid character order or empty string if invalid\n  \n}",
    [
      [[["wrt", "wrf", "er", "ett", "rftt"]], "wertf", 'words = ["wrt","wrf","er","ett","rftt"]'],
      [[["z", "x"]], "zx", 'words = ["z","x"]'],
      [[["z", "x", "z"]], "", 'words = ["z","x","z"]'],
    ]
  ),
  "graph-valid-tree": makeVisibleConfig(
    "validTree",
    "function validTree(n, edges) {\n  // Return true if n nodes and undirected edges form a valid tree\n  \n}",
    [
      [[5, [[0, 1], [0, 2], [0, 3], [1, 4]]], true, "n = 5, edges = [[0,1],[0,2],[0,3],[1,4]]"],
      [[5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]], false, "n = 5, cycle present"],
      [[1, []], true, "n = 1, edges = []"],
    ]
  ),
  "number-of-connected-components-in-an-undirected-graph": makeVisibleConfig(
    "countComponents",
    "function countComponents(n, edges) {\n  // Return count of connected components in undirected graph\n  \n}",
    [
      [[5, [[0, 1], [1, 2], [3, 4]]], 2, "n = 5, edges = [[0,1],[1,2],[3,4]]"],
      [[5, [[0, 1], [1, 2], [2, 3], [3, 4]]], 1, "n = 5, connected chain"],
      [[3, []], 3, "n = 3, edges = []"],
    ]
  ),
  "meeting-rooms": makeVisibleConfig(
    "canAttendMeetings",
    "function canAttendMeetings(intervals) {\n  // Return true if no two intervals overlap\n  \n}",
    [
      [[[[0, 30], [5, 10], [15, 20]]], false, "intervals = [[0,30],[5,10],[15,20]]"],
      [[[[7, 10], [2, 4]]], true, "intervals = [[7,10],[2,4]]"],
      [[[[1, 5], [5, 10]]], true, "intervals = [[1,5],[5,10]]"],
    ]
  ),
  "meeting-rooms-ii": makeVisibleConfig(
    "minMeetingRooms",
    "function minMeetingRooms(intervals) {\n  // Return minimum conference rooms required\n  \n}",
    [
      [[[[0, 30], [5, 10], [15, 20]]], 2, "intervals = [[0,30],[5,10],[15,20]]"],
      [[[[7, 10], [2, 4]]], 1, "intervals = [[7,10],[2,4]]"],
      [[[[1, 10], [2, 7], [3, 19], [8, 12], [10, 20]]], 3, "5 overlapping intervals"],
    ]
  ),
  "merge-k-sorted-lists": makeVisibleConfig(
    "mergeKLists",
    "function mergeKLists(lists) {\n  // Array representation: merge k sorted arrays into one sorted array\n  \n}",
    [
      [[[[1, 4, 5], [1, 3, 4], [2, 6]]], [1, 1, 2, 3, 4, 4, 5, 6], "lists = [[1,4,5],[1,3,4],[2,6]]"],
      [[[]], [], "lists = []"],
      [[[[]]], [], "lists = [[]]"],
    ]
  ),
  "reorder-list": makeVisibleConfig(
    "reorderList",
    "function reorderList(values) {\n  // Array representation: return [L0, Ln, L1, Ln-1, ...]\n  \n}",
    [
      [[[1, 2, 3, 4]], [1, 4, 2, 3], "values = [1,2,3,4]"],
      [[[1, 2, 3, 4, 5]], [1, 5, 2, 4, 3], "values = [1,2,3,4,5]"],
      [[[1]], [1], "values = [1]"],
    ]
  ),
  "word-search": makeVisibleConfig(
    "exist",
    "function exist(board, word) {\n  // Return true if word exists in board via adjacent cells\n  \n}",
    [
      [[[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED"], true, 'word = "ABCCED"'],
      [[[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "SEE"], true, 'word = "SEE"'],
      [[[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCB"], false, 'word = "ABCB"'],
    ]
  ),
  "longest-palindromic-substring": makeVisibleConfig(
    "longestPalindrome",
    "function longestPalindrome(s) {\n  // Return the longest palindromic substring in s\n  \n}",
    [
      [["babad"], "bab", 's = "babad"'],
      [["cbbd"], "bb", 's = "cbbd"'],
      [["racecar"], "racecar", 's = "racecar"'],
    ]
  ),
  "palindromic-substrings": makeVisibleConfig(
    "countSubstrings",
    "function countSubstrings(s) {\n  // Return count of palindromic substrings in s\n  \n}",
    [
      [["abc"], 3, 's = "abc"'],
      [["aaa"], 6, 's = "aaa"'],
      [["aba"], 4, 's = "aba"'],
    ]
  ),
  "encode-and-decode-strings": makeVisibleConfig(
    "roundTripEncodeDecode",
    "function roundTripEncodeDecode(strs) {\n  // Encode list of strings into one string, then decode it back\n  \n}",
    [
      [[["lint", "code", "love", "you"]], ["lint", "code", "love", "you"], 'strs = ["lint","code","love","you"]'],
      [[["a#b", "", "c:d"]], ["a#b", "", "c:d"], 'strs = ["a#b","","c:d"]'],
      [[[]], [], "strs = []"],
    ]
  ),
  "serialize-and-deserialize-binary-tree": makeVisibleConfig(
    "roundTripTree",
    "function roundTripTree(levelOrder) {\n  // Serialize and deserialize level-order array representation\n  \n}",
    [
      [[[1, 2, 3, null, null, 4, 5]], [1, 2, 3, null, null, 4, 5], "tree = [1,2,3,null,null,4,5]"],
      [[[]], [], "tree = []"],
      [[[7]], [7], "tree = [7]"],
    ]
  ),
  "implement-trie-prefix-tree": makeVisibleConfig(
    "runTrieOps",
    "function runTrieOps(ops) {\n  // Process [op, word] pairs: insert, search, startsWith -> return results array\n  \n}",
    [
      [[[["insert", "apple"], ["search", "apple"], ["search", "app"], ["startsWith", "app"], ["insert", "app"], ["search", "app"]]], [null, true, false, true, null, true], "standard trie sequence"],
      [[[["search", "a"], ["startsWith", "a"]]], [false, false], "empty trie lookup"],
      [[[["insert", "go"], ["startsWith", "g"], ["startsWith", "go"], ["search", "g"]]], [null, true, true, false], "prefix vs full word"],
    ]
  ),
  "design-add-and-search-words-data-structure": makeVisibleConfig(
    "runWordDictOps",
    "function runWordDictOps(ops) {\n  // Process [op, word] pairs: addWord, search (supports '.' wildcard)\n  \n}",
    [
      [[[["addWord", "bad"], ["addWord", "dad"], ["addWord", "mad"], ["search", "pad"], ["search", "bad"], ["search", ".ad"], ["search", "b.."]]], [null, null, null, false, true, true, true], "wildcard dictionary ops"],
      [[[["addWord", "a"], ["search", "."], ["search", ".."]]], [null, true, false], "single char wildcard"],
      [[[["search", "x"]]], [false], "empty dictionary"],
    ]
  ),
  "word-search-ii": makeVisibleConfig(
    "findWords",
    "function findWords(board, words) {\n  // Return all words from list found in board\n  \n}",
    [
      [[[["o", "a", "a", "n"], ["e", "t", "a", "e"], ["i", "h", "k", "r"], ["i", "f", "l", "v"]], ["oath", "pea", "eat", "rain"]], ["eat", "oath"], "4x4 board, 4 words"],
      [[[["a", "b"], ["c", "d"]], ["abcb"]], [], "cannot reuse cell"],
      [[[["a"]], ["a", "b"]], ["a"], "single cell board"],
    ],
    "unorderedArray"
  ),
  "find-median-from-data-stream": makeVisibleConfig(
    "runMedianStream",
    "function runMedianStream(ops) {\n  // Process [op, val] pairs: addNum, findMedian -> return array of results\n  \n}",
    [
      [[[["addNum", 1], ["addNum", 2], ["findMedian", null], ["addNum", 3], ["findMedian", null]]], [null, null, 1.5, null, 2], "stream 1,2,3"],
      [[[["addNum", 5], ["findMedian", null]]], [null, 5], "single element"],
      [[[["addNum", -1], ["addNum", -2], ["findMedian", null], ["addNum", -3], ["findMedian", null]]], [null, null, -1.5, null, -2], "negative stream"],
    ]
  ),
};
