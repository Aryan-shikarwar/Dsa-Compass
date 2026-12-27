import type { ClientProblemRunnerConfig } from "../../problem-guides-types";
import { makeVisibleConfig } from "./nc150-visible-part1";

/**
 * Visible browser-practice runner configs — Part 3 (remaining 35 NeetCode 150 unique problems).
 */
export const NC150_VISIBLE_PART_3: Record<string, ClientProblemRunnerConfig> = {
  "rotting-oranges": makeVisibleConfig(
    "orangesRotting",
    "function orangesRotting(grid) {\n  // Return min minutes until no fresh oranges remain, or -1\n  \n}",
    [
      [[[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], 4, "3x3 grid"],
      [[[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], -1, "unreachable fresh orange"],
      [[[[0, 2]]], 0, "no fresh oranges"],
    ]
  ),
  "walls-and-gates": makeVisibleConfig(
    "wallsAndGates",
    "function wallsAndGates(rooms) {\n  // Fill each empty room (2147483647) with distance to nearest gate (0)\n  \n}",
    [
      [[[[2147483647, -1, 0, 2147483647], [2147483647, 2147483647, 2147483647, -1], [2147483647, -1, 2147483647, -1], [0, -1, 2147483647, 2147483647]]], [[3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]], "4x4 rooms"],
      [[[[-1]]], [[-1]], "single wall"],
      [[[[0, 2147483647]]], [[0, 1]], "adjacent gate"],
    ]
  ),
  "course-schedule-ii": makeVisibleConfig(
    "findOrder",
    "function findOrder(numCourses, prerequisites) {\n  // Return a valid topological ordering or [] if cycle exists\n  \n}",
    [
      [[2, [[1, 0]]], [0, 1], "2 courses"],
      [[4, [[1, 0], [2, 0], [3, 1], [3, 2]]], [0, 1, 2, 3], "4-course DAG"],
      [[2, [[1, 0], [0, 1]]], [], "cycle"],
    ]
  ),
  "redundant-connection": makeVisibleConfig(
    "findRedundantConnection",
    "function findRedundantConnection(edges) {\n  // Return the extra edge that creates a cycle in the graph\n  \n}",
    [
      [[[[1, 2], [1, 3], [2, 3]]], [2, 3], "triangle"],
      [[[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], [1, 4], "5-node graph"],
      [[[[1, 2], [2, 3], [1, 3]]], [1, 3], "last edge closes cycle"],
    ]
  ),
  "word-ladder": makeVisibleConfig(
    "ladderLength",
    "function ladderLength(beginWord, endWord, wordList) {\n  // Return length of shortest transformation sequence or 0\n  \n}",
    [
      [["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]], 5, "hit -> cog"],
      [["hit", "cog", ["hot", "dot", "dog", "lot", "log"]], 0, "endWord missing"],
      [["a", "c", ["a", "b", "c"]], 2, "a -> c"],
    ]
  ),
  "reconstruct-itinerary": makeVisibleConfig(
    "findItinerary",
    "function findItinerary(tickets) {\n  // Return lexicographically smallest itinerary starting at JFK\n  \n}",
    [
      [[[["MUC", "LHR"], ["JFK", "MUC"], ["SFO", "SJC"], ["LHR", "SFO"]]], ["JFK", "MUC", "LHR", "SFO", "SJC"], "linear chain"],
      [[[["JFK", "SFO"], ["JFK", "ATL"], ["SFO", "ATL"], ["ATL", "JFK"], ["ATL", "SFO"]]], ["JFK", "ATL", "JFK", "SFO", "ATL", "SFO"], "Eulerian path"],
      [[[["JFK", "KUL"], ["JFK", "NRT"], ["NRT", "JFK"]]], ["JFK", "NRT", "JFK", "KUL"], "dead-end branch"],
    ]
  ),
  "min-cost-to-connect-all-points": makeVisibleConfig(
    "minCostConnectPoints",
    "function minCostConnectPoints(points) {\n  // Return minimum Manhattan-distance MST cost\n  \n}",
    [
      [[[[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]], 20, "5 points"],
      [[[[3, 12], [-2, 5], [-4, 1]]], 18, "3 points"],
      [[[[0, 0]]], 0, "1 point"],
    ]
  ),
  "network-delay-time": makeVisibleConfig(
    "networkDelayTime",
    "function networkDelayTime(times, n, k) {\n  // Return time for all n nodes to receive signal from k, or -1\n  \n}",
    [
      [[[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], 2, "n = 4, k = 2"],
      [[[[1, 2, 1]], 2, 1], 1, "n = 2, k = 1"],
      [[[[1, 2, 1]], 2, 2], -1, "unreachable node"],
    ]
  ),
  "swim-in-rising-water": makeVisibleConfig(
    "swimInWater",
    "function swimInWater(grid) {\n  // Return minimum time to reach bottom-right from top-left\n  \n}",
    [
      [[[[0, 2], [1, 3]]], 3, "2x2 grid"],
      [[[[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]], 16, "5x5 spiral"],
      [[[[0]]], 0, "1x1 grid"],
    ]
  ),
  "cheapest-flights-within-k-stops": makeVisibleConfig(
    "findCheapestPrice",
    "function findCheapestPrice(n, flights, src, dst, k) {\n  // Return cheapest price from src to dst with at most k stops, or -1\n  \n}",
    [
      [[4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], 700, "k = 1 stop"],
      [[3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1], 200, "2 hops cheaper"],
      [[3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], 500, "direct only"],
    ]
  ),
  "min-cost-climbing-stairs": makeVisibleConfig(
    "minCostClimbingStairs",
    "function minCostClimbingStairs(cost) {\n  // Return min cost to reach top of staircase (start at index 0 or 1)\n  \n}",
    [
      [[[10, 15, 20]], 15, "cost = [10,15,20]"],
      [[[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], 6, "10 steps"],
      [[[5, 5]], 5, "2 steps"],
    ]
  ),
  "partition-equal-subset-sum": makeVisibleConfig(
    "canPartition",
    "function canPartition(nums) {\n  // Return true if nums can split into two equal-sum subsets\n  \n}",
    [
      [[[1, 5, 11, 5]], true, "nums = [1,5,11,5]"],
      [[[1, 2, 3, 5]], false, "nums = [1,2,3,5]"],
      [[[2, 2, 1, 1]], true, "nums = [2,2,1,1]"],
    ]
  ),
  "best-time-to-buy-and-sell-stock-with-cooldown": makeVisibleConfig(
    "maxProfit",
    "function maxProfit(prices) {\n  // Max profit with 1-day cooldown after selling\n  \n}",
    [
      [[[1, 2, 3, 0, 2]], 3, "prices = [1,2,3,0,2]"],
      [[[1]], 0, "single day"],
      [[[1, 2, 4]], 3, "monotone rise"],
    ]
  ),
  "coin-change-ii": makeVisibleConfig(
    "change",
    "function change(amount, coins) {\n  // Return number of unordered combinations making up amount\n  \n}",
    [
      [[5, [1, 2, 5]], 4, "amount = 5, coins = [1,2,5]"],
      [[3, [2]], 0, "impossible"],
      [[10, [10]], 1, "single match"],
    ]
  ),
  "target-sum": makeVisibleConfig(
    "findTargetSumWays",
    "function findTargetSumWays(nums, target) {\n  // Return ways to assign +/- signs to reach target sum\n  \n}",
    [
      [[[1, 1, 1, 1, 1], 3], 5, "5 ones, target = 3"],
      [[[1], 1], 1, "single element"],
      [[[1, 0], 1], 2, "zero handling"],
    ]
  ),
  "interleaving-string": makeVisibleConfig(
    "isInterleave",
    "function isInterleave(s1, s2, s3) {\n  // Return true if s3 is an interleaving of s1 and s2\n  \n}",
    [
      [["aabcc", "dbbca", "aadbbcbcac"], true, "valid interleaving"],
      [["aabcc", "dbbca", "aadbbbaccc"], false, "invalid interleaving"],
      [["", "", ""], true, "all empty"],
    ]
  ),
  "longest-increasing-path-in-a-matrix": makeVisibleConfig(
    "longestIncreasingPath",
    "function longestIncreasingPath(matrix) {\n  // Return length of longest strictly increasing path\n  \n}",
    [
      [[[[9, 9, 4], [6, 6, 8], [2, 1, 1]]], 4, "3x3 matrix"],
      [[[[3, 4, 5], [3, 2, 6], [2, 2, 1]]], 4, "3x3 variant"],
      [[[[1]]], 1, "1x1 matrix"],
    ]
  ),
  "distinct-subsequences": makeVisibleConfig(
    "numDistinct",
    "function numDistinct(s, t) {\n  // Return count of distinct subsequences of s equal to t\n  \n}",
    [
      [["rabbbit", "rabbit"], 3, 's = "rabbbit", t = "rabbit"'],
      [["babgbag", "bag"], 5, 's = "babgbag", t = "bag"'],
      [["a", "b"], 0, "no match"],
    ]
  ),
  "edit-distance": makeVisibleConfig(
    "minDistance",
    "function minDistance(word1, word2) {\n  // Return minimum insert/delete/replace operations\n  \n}",
    [
      [["horse", "ros"], 3, 'horse -> ros'],
      [["intention", "execution"], 5, 'intention -> execution'],
      [["", "abc"], 3, "empty to abc"],
    ]
  ),
  "burst-balloons": makeVisibleConfig(
    "maxCoins",
    "function maxCoins(nums) {\n  // Return max coins from bursting all balloons\n  \n}",
    [
      [[[3, 1, 5, 8]], 167, "nums = [3,1,5,8]"],
      [[[1, 5]], 10, "nums = [1,5]"],
      [[[7]], 7, "single balloon"],
    ]
  ),
  "regular-expression-matching": makeVisibleConfig(
    "isMatch",
    "function isMatch(s, p) {\n  // Full-string regex match supporting '.' and '*'\n  \n}",
    [
      [["aa", "a"], false, 's = "aa", p = "a"'],
      [["aa", "a*"], true, 's = "aa", p = "a*"'],
      [["ab", ".*"], true, 's = "ab", p = ".*"'],
    ]
  ),
  "jump-game-ii": makeVisibleConfig(
    "jump",
    "function jump(nums) {\n  // Return minimum jumps to reach the last index\n  \n}",
    [
      [[[2, 3, 1, 1, 4]], 2, "nums = [2,3,1,1,4]"],
      [[[2, 3, 0, 1, 4]], 2, "nums = [2,3,0,1,4]"],
      [[[0]], 0, "single element"],
    ]
  ),
  "gas-station": makeVisibleConfig(
    "canCompleteCircuit",
    "function canCompleteCircuit(gas, cost) {\n  // Return starting gas station index for full circle or -1\n  \n}",
    [
      [[[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], 3, "valid start = 3"],
      [[[2, 3, 4], [3, 4, 3]], -1, "impossible"],
      [[[5, 1, 2, 3, 4], [4, 4, 1, 5, 1]], 4, "valid start = 4"],
    ]
  ),
  "hand-of-straights": makeVisibleConfig(
    "isNStraightHand",
    "function isNStraightHand(hand, groupSize) {\n  // Return true if hand can be partitioned into consecutive groups\n  \n}",
    [
      [[[1, 2, 3, 6, 2, 3, 4, 7, 8], 3], true, "groupSize = 3"],
      [[[1, 2, 3, 4, 5], 4], false, "not divisible"],
      [[[1, 1, 2, 2, 3, 3], 3], true, "duplicate groups"],
    ]
  ),
  "merge-triplets-to-form-target-triplet": makeVisibleConfig(
    "mergeTriplets",
    "function mergeTriplets(triplets, target) {\n  // Return true if target triplet can be formed by componentwise max\n  \n}",
    [
      [[[[2, 5, 3], [1, 8, 4], [1, 7, 5]], [2, 7, 5]], true, "achievable"],
      [[[[3, 4, 5], [4, 5, 6]], [3, 2, 5]], false, "too large"],
      [[[[2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]], [5, 5, 5]], true, "all 3 matched"],
    ]
  ),
  "partition-labels": makeVisibleConfig(
    "partitionLabels",
    "function partitionLabels(s) {\n  // Split s into max parts so each letter appears in at most one part\n  \n}",
    [
      [["ababcbacadefegdehijhklij"], [9, 7, 8], 's = "ababcbacadefegdehijhklij"'],
      [["eccbbbbdec"], [10], 's = "eccbbbbdec"'],
      [["abc"], [1, 1, 1], "all unique"],
    ]
  ),
  "valid-parenthesis-string": makeVisibleConfig(
    "checkValidString",
    "function checkValidString(s) {\n  // Return true if string with '(', ')', '*' can be valid\n  \n}",
    [
      [["()"], true, 's = "()"'],
      [["(*)"], true, 's = "(*)"'],
      [["(*))"], true, 's = "(*))"'],
    ]
  ),
  "minimum-interval-to-include-each-query": makeVisibleConfig(
    "minInterval",
    "function minInterval(intervals, queries) {\n  // Return smallest interval length containing each query, or -1\n  \n}",
    [
      [[[[1, 4], [2, 4], [3, 6], [4, 4]], [2, 3, 4, 5]], [3, 3, 1, 4], "4 intervals, 4 queries"],
      [[[[2, 3], [2, 5], [1, 8], [20, 25]], [2, 19, 5, 22]], [2, -1, 4, 6], "mixed hits & miss"],
      [[[[1, 1]], [1, 2]], [1, -1], "point interval"],
    ]
  ),
  "happy-number": makeVisibleConfig(
    "isHappy",
    "function isHappy(n) {\n  // Return true if summing squared digits eventually reaches 1\n  \n}",
    [
      [[19], true, "n = 19"],
      [[2], false, "n = 2"],
      [[1], true, "n = 1"],
    ]
  ),
  "plus-one": makeVisibleConfig(
    "plusOne",
    "function plusOne(digits) {\n  // Increment large integer represented as digit array by 1\n  \n}",
    [
      [[[1, 2, 3]], [1, 2, 4], "digits = [1,2,3]"],
      [[[4, 3, 2, 1]], [4, 3, 2, 2], "digits = [4,3,2,1]"],
      [[[9, 9]], [1, 0, 0], "digits = [9,9]"],
    ]
  ),
  "powx-n": makeVisibleConfig(
    "myPow",
    "function myPow(x, n) {\n  // Compute x raised to integer power n\n  \n}",
    [
      [[2, 10], 1024, "x = 2, n = 10"],
      [[2, -2], 0.25, "x = 2, n = -2"],
      [[5, 0], 1, "x = 5, n = 0"],
    ]
  ),
  "multiply-strings": makeVisibleConfig(
    "multiply",
    "function multiply(num1, num2) {\n  // Multiply two non-negative integer strings without BigInt\n  \n}",
    [
      [["2", "3"], "6", '"2" * "3"'],
      [["123", "456"], "56088", '"123" * "456"'],
      [["0", "999"], "0", '"0" * "999"'],
    ]
  ),
  "detect-squares": makeVisibleConfig(
    "runDetectSquares",
    "function runDetectSquares(ops) {\n  // Process [\"add\",[x,y]] and [\"count\",[x,y]] ops -> return results\n  \n}",
    [
      [[[["add", [3, 10]], ["add", [11, 2]], ["add", [3, 2]], ["count", [11, 10]], ["count", [14, 8]], ["add", [11, 2]], ["count", [11, 10]]]], [null, null, null, 1, 0, null, 2], "duplicate point square count"],
      [[[["count", [0, 0]]]], [0], "empty plane"],
      [[[["add", [0, 0]], ["add", [0, 1]], ["add", [1, 0]], ["count", [1, 1]]]], [null, null, null, 1], "unit square"],
    ]
  ),
  "single-number": makeVisibleConfig(
    "singleNumber",
    "function singleNumber(nums) {\n  // Return element appearing once (all others appear twice)\n  \n}",
    [
      [[[2, 2, 1]], 1, "nums = [2,2,1]"],
      [[[4, 1, 2, 1, 2]], 4, "nums = [4,1,2,1,2]"],
      [[[1]], 1, "single"],
    ]
  ),
  "reverse-integer": makeVisibleConfig(
    "reverse",
    "function reverse(x) {\n  // Reverse digits of signed 32-bit int; return 0 on overflow\n  \n}",
    [
      [[123], 321, "x = 123"],
      [[-123], -321, "x = -123"],
      [[1534236469], 0, "32-bit overflow"],
    ]
  ),
};
