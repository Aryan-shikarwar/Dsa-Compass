import type { ClientProblemRunnerConfig } from "../../problem-guides-types";
import { makeVisibleConfig } from "./nc150-visible-part1";

/**
 * Visible browser-practice runner configs — Part 2 (36 NeetCode 150 unique problems).
 */
export const NC150_VISIBLE_PART_2: Record<string, ClientProblemRunnerConfig> = {
  "valid-sudoku": makeVisibleConfig(
    "isValidSudoku",
    "function isValidSudoku(board) {\n  // Return true if the 9x9 Sudoku board is valid so far\n  \n}",
    [
      [[[["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]], true, "valid 9x9 board"],
      [[[["8","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]], false, "duplicate 8 in column 0"],
      [[[[".",".",".",".",".",".",".",".","."],[".",".",".",".",".",".",".",".","."],[".",".",".",".",".",".",".",".","."],[".",".",".",".",".",".",".",".","."],[".",".",".",".",".",".",".",".","."],[".",".",".",".",".",".",".",".","."],[".",".",".",".",".",".",".",".","."],[".",".",".",".",".",".",".",".","."],[".",".",".",".",".",".",".",".","."]]], true, "empty board"],
    ]
  ),
  "two-sum-ii-input-array-is-sorted": makeVisibleConfig(
    "twoSum",
    "function twoSum(numbers, target) {\n  // Return 1-indexed [i, j] summing to target on sorted array\n  \n}",
    [
      [[[2, 7, 11, 15], 9], [1, 2], "numbers = [2,7,11,15], target = 9"],
      [[[2, 3, 4], 6], [1, 3], "numbers = [2,3,4], target = 6"],
      [[[-1, 0], -1], [1, 2], "numbers = [-1,0], target = -1"],
    ]
  ),
  "permutation-in-string": makeVisibleConfig(
    "checkInclusion",
    "function checkInclusion(s1, s2) {\n  // Return true if s2 contains any permutation of s1\n  \n}",
    [
      [["ab", "eidbaooo"], true, 's1 = "ab", s2 = "eidbaooo"'],
      [["ab", "eidboaoo"], false, 's1 = "ab", s2 = "eidboaoo"'],
      [["adc", "dcda"], true, 's1 = "adc", s2 = "dcda"'],
    ]
  ),
  "sliding-window-maximum": makeVisibleConfig(
    "maxSlidingWindow",
    "function maxSlidingWindow(nums, k) {\n  // Return max value for every contiguous window of size k\n  \n}",
    [
      [[[1, 3, -1, -3, 5, 3, 6, 7], 3], [3, 3, 5, 5, 6, 7], "nums = [1,3,-1,-3,5,3,6,7], k = 3"],
      [[[1], 1], [1], "nums = [1], k = 1"],
      [[[9, 11], 2], [11], "nums = [9,11], k = 2"],
    ]
  ),
  "evaluate-reverse-polish-notation": makeVisibleConfig(
    "evalRPN",
    "function evalRPN(tokens) {\n  // Evaluate postfix expression truncating division toward zero\n  \n}",
    [
      [[["2", "1", "+", "3", "*"]], 9, 'tokens = ["2","1","+","3","*"]'],
      [[["4", "13", "5", "/", "+"]], 6, 'tokens = ["4","13","5","/","+"]'],
      [[["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]], 22, "complex RPN expression"],
    ]
  ),
  "generate-parentheses": makeVisibleConfig(
    "generateParenthesis",
    "function generateParenthesis(n) {\n  // Return all valid combinations of n pairs of parentheses\n  \n}",
    [
      [[3], ["((()))", "(()())", "(())()", "()(())", "()()()"], "n = 3"],
      [[1], ["()"], "n = 1"],
      [[2], ["(())", "()()"], "n = 2"],
    ],
    "unorderedArray"
  ),
  "daily-temperatures": makeVisibleConfig(
    "dailyTemperatures",
    "function dailyTemperatures(temperatures) {\n  // Return days until warmer temperature for each day\n  \n}",
    [
      [[[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0], "temperatures = [73,74,75,71,69,72,76,73]"],
      [[[30, 40, 50, 60]], [1, 1, 1, 0], "increasing"],
      [[[30, 60, 90]], [1, 1, 0], "strictly rising"],
    ]
  ),
  "car-fleet": makeVisibleConfig(
    "carFleet",
    "function carFleet(target, position, speed) {\n  // Return number of car fleets arriving at target\n  \n}",
    [
      [[12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]], 3, "target = 12, 5 cars"],
      [[10, [3], [3]], 1, "single car"],
      [[100, [0, 2, 4], [4, 2, 1]], 1, "merge into 1 fleet"],
    ]
  ),
  "search-a-2d-matrix": makeVisibleConfig(
    "searchMatrix",
    "function searchMatrix(matrix, target) {\n  // Return true if target exists in sorted 2D matrix\n  \n}",
    [
      [[[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], true, "target = 3"],
      [[[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], false, "target = 13"],
      [[[[1]], 1], true, "1x1 hit"],
    ]
  ),
  "koko-eating-bananas": makeVisibleConfig(
    "minEatingSpeed",
    "function minEatingSpeed(piles, h) {\n  // Return minimum integer speed k to finish all piles in h hours\n  \n}",
    [
      [[[3, 6, 7, 11], 8], 4, "piles = [3,6,7,11], h = 8"],
      [[[30, 11, 23, 4, 20], 5], 30, "piles = [30,11,23,4,20], h = 5"],
      [[[30, 11, 23, 4, 20], 6], 23, "piles = [30,11,23,4,20], h = 6"],
    ]
  ),
  "time-based-key-value-store": makeVisibleConfig(
    "runTimeMapOps",
    "function runTimeMapOps(ops) {\n  // Process [\"set\",k,v,t] and [\"get\",k,t] operations -> return results\n  \n}",
    [
      [[[["set", "foo", "bar", 1], ["get", "foo", 1], ["get", "foo", 3], ["set", "foo", "bar2", 4], ["get", "foo", 4], ["get", "foo", 5]]], [null, "bar", "bar", null, "bar2", "bar2"], "standard TimeMap ops"],
      [[[["get", "a", 1]]], [""], "missing key"],
      [[[["set", "x", "v1", 5], ["get", "x", 2], ["get", "x", 5]]], [null, "", "v1"], "timestamp before first set"],
    ]
  ),
  "median-of-two-sorted-arrays": makeVisibleConfig(
    "findMedianSortedArrays",
    "function findMedianSortedArrays(nums1, nums2) {\n  // Return median of two sorted arrays in O(log(min(m,n)))\n  \n}",
    [
      [[[1, 3], [2]], 2, "nums1 = [1,3], nums2 = [2]"],
      [[[1, 2], [3, 4]], 2.5, "nums1 = [1,2], nums2 = [3,4]"],
      [[[], [1]], 1, "one empty array"],
    ]
  ),
  "copy-list-with-random-pointer": makeVisibleConfig(
    "cloneRandomList",
    "function cloneRandomList(nodes) {\n  // Deep copy array of [val, randomIdx|null] pairs\n  \n}",
    [
      [[[[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]], [[7, null], [13, 0], [11, 4], [10, 2], [1, 0]], "5-node random list"],
      [[[[1, 1], [2, 1]]], [[1, 1], [2, 1]], "2-node list"],
      [[[]], [], "empty list"],
    ]
  ),
  "add-two-numbers": makeVisibleConfig(
    "addTwoNumbers",
    "function addTwoNumbers(l1, l2) {\n  // Digits stored in reverse array order -> return sum digits in reverse\n  \n}",
    [
      [[[2, 4, 3], [5, 6, 4]], [7, 0, 8], "342 + 465 = 807"],
      [[[0], [0]], [0], "0 + 0 = 0"],
      [[[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], [8, 9, 9, 9, 0, 0, 0, 1], "carry propagation"],
    ]
  ),
  "find-the-duplicate-number": makeVisibleConfig(
    "findDuplicate",
    "function findDuplicate(nums) {\n  // Return the single repeated integer in [1..n]\n  \n}",
    [
      [[[1, 3, 4, 2, 2]], 2, "nums = [1,3,4,2,2]"],
      [[[3, 1, 3, 4, 2]], 3, "nums = [3,1,3,4,2]"],
      [[[3, 3, 3, 3, 3]], 3, "all same"],
    ]
  ),
  "reverse-nodes-in-k-group": makeVisibleConfig(
    "reverseKGroup",
    "function reverseKGroup(values, k) {\n  // Reverse array in contiguous groups of size k (leave tail as-is)\n  \n}",
    [
      [[[1, 2, 3, 4, 5], 2], [2, 1, 4, 3, 5], "k = 2"],
      [[[1, 2, 3, 4, 5], 3], [3, 2, 1, 4, 5], "k = 3"],
      [[[1, 2, 3], 1], [1, 2, 3], "k = 1"],
    ]
  ),
  "diameter-of-binary-tree": makeVisibleConfig(
    "diameterOfBinaryTree",
    "function diameterOfBinaryTree(levelOrder) {\n  // Return longest edge path between any two nodes in tree\n  \n}",
    [
      [[[1, 2, 3, 4, 5]], 3, "tree = [1,2,3,4,5]"],
      [[[1, 2]], 1, "tree = [1,2]"],
      [[[1]], 0, "single node"],
    ]
  ),
  "balanced-binary-tree": makeVisibleConfig(
    "isBalanced",
    "function isBalanced(levelOrder) {\n  // Return true if tree is height-balanced\n  \n}",
    [
      [[[3, 9, 20, null, null, 15, 7]], true, "balanced"],
      [[[1, 2, 2, 3, 3, null, null, 4, 4]], false, "unbalanced"],
      [[[]], true, "empty tree"],
    ]
  ),
  "binary-tree-right-side-view": makeVisibleConfig(
    "rightSideView",
    "function rightSideView(levelOrder) {\n  // Return rightmost visible node value at each depth\n  \n}",
    [
      [[[1, 2, 3, null, 5, null, 4]], [1, 3, 4], "tree = [1,2,3,null,5,null,4]"],
      [[[1, null, 3]], [1, 3], "right skewed"],
      [[[]], [], "empty"],
    ]
  ),
  "count-good-nodes-in-binary-tree": makeVisibleConfig(
    "goodNodes",
    "function goodNodes(levelOrder) {\n  // Count nodes >= all ancestors along root-to-node path\n  \n}",
    [
      [[[3, 1, 4, 3, null, 1, 5]], 4, "tree = [3,1,4,3,null,1,5]"],
      [[[3, 3, null, 4, 2]], 3, "tree = [3,3,null,4,2]"],
      [[[1]], 1, "single node"],
    ]
  ),
  "kth-largest-element-in-a-stream": makeVisibleConfig(
    "runKthLargest",
    "function runKthLargest(k, nums, adds) {\n  // Initialize with k & nums, then return kth largest after each add\n  \n}",
    [
      [[3, [4, 5, 8, 2], [3, 5, 10, 9, 4]], [4, 5, 5, 8, 8], "k = 3 stream"],
      [[1, [], [-3, -2, -4, 0, 4]], [-3, -2, -2, 0, 4], "k = 1 empty init"],
      [[2, [1, 2], [3, 0]], [2, 2], "k = 2"],
    ]
  ),
  "last-stone-weight": makeVisibleConfig(
    "lastStoneWeight",
    "function lastStoneWeight(stones) {\n  // Repeatedly smash two heaviest stones; return final weight or 0\n  \n}",
    [
      [[[2, 7, 4, 1, 8, 1]], 1, "stones = [2,7,4,1,8,1]"],
      [[[1]], 1, "stones = [1]"],
      [[[2, 2]], 0, "equal cancel"],
    ]
  ),
  "k-closest-points-to-origin": makeVisibleConfig(
    "kClosest",
    "function kClosest(points, k) {\n  // Return k points closest to [0, 0]\n  \n}",
    [
      [[[[1, 3], [-2, 2]], 1], [[-2, 2]], "k = 1"],
      [[[[3, 3], [5, -1], [-2, 4]], 2], [[3, 3], [-2, 4]], "k = 2"],
      [[[[0, 1], [1, 0]], 2], [[0, 1], [1, 0]], "tie"],
    ],
    "unorderedNestedArray"
  ),
  "kth-largest-element-in-an-array": makeVisibleConfig(
    "findKthLargest",
    "function findKthLargest(nums, k) {\n  // Return the kth largest element in unsorted array\n  \n}",
    [
      [[[3, 2, 1, 5, 6, 4], 2], 5, "nums = [3,2,1,5,6,4], k = 2"],
      [[[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], 4, "duplicates k = 4"],
      [[[1], 1], 1, "single"],
    ]
  ),
  "task-scheduler": makeVisibleConfig(
    "leastInterval",
    "function leastInterval(tasks, n) {\n  // Return minimum intervals to execute all tasks with cooldown n\n  \n}",
    [
      [[["A", "A", "A", "B", "B", "B"], 2], 8, "n = 2"],
      [[["A", "C", "A", "B", "D", "B"], 1], 6, "n = 1"],
      [[["A", "A", "A", "B", "B", "B"], 0], 6, "n = 0"],
    ]
  ),
  "design-twitter": makeVisibleConfig(
    "runTwitterOps",
    "function runTwitterOps(ops) {\n  // Process postTweet, getNewsFeed, follow, unfollow ops -> return results\n  \n}",
    [
      [[[["postTweet", 1, 5], ["getNewsFeed", 1], ["follow", 1, 2], ["postTweet", 2, 6], ["getNewsFeed", 1], ["unfollow", 1, 2], ["getNewsFeed", 1]]], [null, [5], null, null, [6, 5], null, [5]], "basic feed"],
      [[[["getNewsFeed", 1]]], [[]], "empty feed"],
      [[[["postTweet", 1, 10], ["postTweet", 1, 20], ["getNewsFeed", 1]]], [null, null, [20, 10]], "most recent first"],
    ]
  ),
  "subsets": makeVisibleConfig(
    "subsets",
    "function subsets(nums) {\n  // Return all possible subsets (power set)\n  \n}",
    [
      [[[1, 2, 3]], [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]], "nums = [1,2,3]"],
      [[[0]], [[], [0]], "nums = [0]"],
      [[[1, 2]], [[], [1], [2], [1, 2]], "nums = [1,2]"],
    ],
    "unorderedNestedArray"
  ),
  "combination-sum": makeVisibleConfig(
    "combinationSum",
    "function combinationSum(candidates, target) {\n  // Return unique combinations summing to target (reuse allowed)\n  \n}",
    [
      [[[2, 3, 6, 7], 7], [[2, 2, 3], [7]], "target = 7"],
      [[[2, 3, 5], 8], [[2, 2, 2, 2], [2, 3, 3], [3, 5]], "target = 8"],
      [[[2], 1], [], "no solution"],
    ],
    "unorderedNestedArray"
  ),
  "combination-sum-ii": makeVisibleConfig(
    "combinationSum2",
    "function combinationSum2(candidates, target) {\n  // Return unique combinations summing to target (each used once)\n  \n}",
    [
      [[[10, 1, 2, 7, 6, 1, 5], 8], [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]], "target = 8"],
      [[[2, 5, 2, 1, 2], 5], [[1, 2, 2], [5]], "target = 5"],
      [[[3], 2], [], "no solution"],
    ],
    "unorderedNestedArray"
  ),
  "permutations": makeVisibleConfig(
    "permute",
    "function permute(nums) {\n  // Return all permutations of distinct integers\n  \n}",
    [
      [[[1, 2, 3]], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]], "nums = [1,2,3]"],
      [[[0, 1]], [[0, 1], [1, 0]], "nums = [0,1]"],
      [[[1]], [[1]], "nums = [1]"],
    ],
    "unorderedNestedArray"
  ),
  "subsets-ii": makeVisibleConfig(
    "subsetsWithDup",
    "function subsetsWithDup(nums) {\n  // Return all unique subsets (input may contain duplicates)\n  \n}",
    [
      [[[1, 2, 2]], [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]], "nums = [1,2,2]"],
      [[[0]], [[], [0]], "nums = [0]"],
      [[[1, 1]], [[], [1], [1, 1]], "nums = [1,1]"],
    ],
    "unorderedNestedArray"
  ),
  "palindrome-partitioning": makeVisibleConfig(
    "partition",
    "function partition(s) {\n  // Return all palindrome partitionings of s\n  \n}",
    [
      [["aab"], [["a", "a", "b"], ["aa", "b"]], 's = "aab"'],
      [["a"], [["a"]], 's = "a"'],
      [["aba"], [["a", "b", "a"], ["aba"]], 's = "aba"'],
    ],
    "unorderedNestedArray"
  ),
  "letter-combinations-of-a-phone-number": makeVisibleConfig(
    "letterCombinations",
    "function letterCombinations(digits) {\n  // Return all letter combinations represented by phone digits\n  \n}",
    [
      [["23"], ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"], 'digits = "23"'],
      [[""], [], 'digits = ""'],
      [["2"], ["a", "b", "c"], 'digits = "2"'],
    ],
    "unorderedArray"
  ),
  "n-queens": makeVisibleConfig(
    "solveNQueens",
    "function solveNQueens(n) {\n  // Return all distinct n-queens board solutions\n  \n}",
    [
      [[4], [[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]], "n = 4"],
      [[1], [["Q"]], "n = 1"],
      [[2], [], "n = 2 (impossible)"],
    ],
    "unorderedNestedArray"
  ),
  "max-area-of-island": makeVisibleConfig(
    "maxAreaOfIsland",
    "function maxAreaOfIsland(grid) {\n  // Return largest 4-directionally connected area of 1s\n  \n}",
    [
      [[[[0, 0, 1, 0, 0], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]]], 5, "plus-shaped island"],
      [[[[0, 0, 0], [0, 0, 0]]], 0, "no islands"],
      [[[[1, 1], [1, 0]]], 3, "L-shaped island"],
    ]
  ),
  "surrounded-regions": makeVisibleConfig(
    "solve",
    "function solve(board) {\n  // Flip all 'O' regions completely surrounded by 'X' and return board\n  \n}",
    [
      [[[["X", "X", "X", "X"], ["X", "O", "O", "X"], ["X", "X", "O", "X"], ["X", "O", "X", "X"]]], [["X", "X", "X", "X"], ["X", "X", "X", "X"], ["X", "X", "X", "X"], ["X", "O", "X", "X"]], "4x4 board"],
      [[[["X"]]], [["X"]], "1x1 X"],
      [[[["O"]]], [["O"]], "1x1 border O"],
    ]
  ),
};
