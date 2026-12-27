import type { HiddenTestCase } from "./problem-guides-types";

if (typeof window !== "undefined" && !process.env["VITEST"]) {
  throw new Error("competitive-hidden-testcases-server.ts is server-only and must never run in the browser.");
}

/**
 * Server-only hidden test cases. NEVER import from any "use client" module.
 */
export const COMPETITIVE_HIDDEN_TESTCASES: Record<string, HiddenTestCase[]> = {
  "cf-4a": [
        {
          id: "hid-1",
          args: [4],
          expected: true,
          failureClue: "4 splits cleanly into 2 + 2.",
        },
        {
          id: "hid-2",
          args: [100],
          expected: true,
          failureClue: "Large even weights >= 4 are valid.",
        },
        {
          id: "hid-3",
          args: [1],
          expected: false,
          failureClue: "Odd weights cannot split into two even integers.",
        },
      ],
  "cf-71a": [
        {
          id: "hid-1",
          args: ["abcdefghij"],
          expected: "abcdefghij",
          failureClue: "Exactly 10 characters must NOT be abbreviated.",
        },
        {
          id: "hid-2",
          args: ["abcdefghijk"],
          expected: "a9k",
          failureClue: "11 characters becomes first + 9 + last.",
        },
        {
          id: "hid-3",
          args: ["pneumonoultramicroscopicsilicovolcanoconiosis"],
          expected: "p43s",
          failureClue: "Count middle letters carefully as length - 2.",
        },
      ],
  "cf-231a": [
        {
          id: "hid-1",
          args: [
            [
              [1, 1, 1],
              [1, 1, 1],
            ],
          ],
          expected: 2,
          failureClue: "Rows with sum 3 count as valid.",
        },
        {
          id: "hid-2",
          args: [[[0, 1, 0]]],
          expected: 0,
          failureClue: "Single 1 is not enough.",
        },
        {
          id: "hid-3",
          args: [
            [
              [1, 0, 1],
              [0, 1, 1],
              [1, 1, 0],
            ],
          ],
          expected: 3,
          failureClue: "Exact sum === 2 counts.",
        },
      ],
  "cf-282a": [
        {
          id: "hid-1",
          args: [[]],
          expected: 0,
          failureClue: "Empty statement list keeps x at 0.",
        },
        {
          id: "hid-2",
          args: [["++X", "X++", "++X", "--X"]],
          expected: 2,
          failureClue: "Prefix and postfix ops adjust x by +/-1 identically here.",
        },
        {
          id: "hid-3",
          args: [["X--"]],
          expected: -1,
          failureClue: "Negative results are valid.",
        },
      ],
  "cf-158a": [
        {
          id: "hid-1",
          args: [3, [5, 4, 0, 0]],
          expected: 2,
          failureClue: "0 scores never advance even if scores[k-1] is 0.",
        },
        {
          id: "hid-2",
          args: [1, [0]],
          expected: 0,
          failureClue: "Single participant with 0 points does not advance.",
        },
        {
          id: "hid-3",
          args: [4, [10, 8, 8, 8, 8, 2]],
          expected: 5,
          failureClue: "Ties at the cutoff score all advance if positive.",
        },
      ],
  "cf-50a": [
        {
          id: "hid-1",
          args: [1, 1],
          expected: 0,
          failureClue: "1x1 board fits 0 dominoes.",
        },
        {
          id: "hid-2",
          args: [15, 16],
          expected: 120,
          failureClue: "Even area splits completely cleanly.",
        },
        {
          id: "hid-3",
          args: [17, 17],
          expected: 144,
          failureClue: "289 squares fits 144 dominoes with 1 corner left.",
        },
      ],
  "cf-263a": [
        {
          id: "hid-1",
          args: [
            [
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 1],
            ],
          ],
          expected: 4,
          failureClue: "Bottom-right corner takes 2 + 2 = 4 swaps.",
        },
        {
          id: "hid-2",
          args: [
            [
              [0, 0, 0, 0, 0],
              [0, 0, 1, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
            ],
          ],
          expected: 1,
          failureClue: "Adjacent row needs just 1 move.",
        },
        {
          id: "hid-3",
          args: [
            [
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [1, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
            ],
          ],
          expected: 3,
          failureClue: "|3 - 2| + |0 - 2| = 3.",
        },
      ],
  "cf-112a": [
        {
          id: "hid-1",
          args: ["Hello", "hello"],
          expected: 0,
          failureClue: "Case differences do not change equality.",
        },
        {
          id: "hid-2",
          args: ["aaa", "aab"],
          expected: -1,
          failureClue: "Earlier ASCII lowercase compares strictly less.",
        },
        {
          id: "hid-3",
          args: ["Zebra", "apple"],
          expected: 1,
          failureClue: "Uppercase Z must not compare < lowercase a.",
        },
      ],
  "cf-339a": [
        {
          id: "hid-1",
          args: ["3+3+2+2+1+1"],
          expected: "1+1+2+2+3+3",
          failureClue: "Preserve duplicates while sorting.",
        },
        {
          id: "hid-2",
          args: ["1"],
          expected: "1",
          failureClue: "Single-digit expressions remain untouched.",
        },
        {
          id: "hid-3",
          args: ["2+1"],
          expected: "1+2",
          failureClue: "Two numbers swap cleanly.",
        },
      ],
  "cf-281a": [
        {
          id: "hid-1",
          args: ["cOdE"],
          expected: "COdE",
          failureClue: "Do not lowercase letters after index 0.",
        },
        {
          id: "hid-2",
          args: ["A"],
          expected: "A",
          failureClue: "Single uppercase letter stays uppercase.",
        },
        {
          id: "hid-3",
          args: ["aB"],
          expected: "AB",
          failureClue: "Index 1 preserves existing uppercase.",
        },
      ],
  "cf-96a": [
        {
          id: "hid-1",
          args: ["0000001000000"],
          expected: false,
          failureClue: "Total count >= 7 doesn't matter; run must be consecutive.",
        },
        {
          id: "hid-2",
          args: ["1010101010101"],
          expected: false,
          failureClue: "Alternating string never hits run of 7.",
        },
        {
          id: "hid-3",
          args: ["011111110"],
          expected: true,
          failureClue: "Run of seven 1s inside string counts.",
        },
      ],
  "cf-160a": [
        {
          id: "hid-1",
          args: [[4, 2, 2]],
          expected: 2,
          failureClue: "Taking just [4] leaves sum 4 vs 4 (tie is not strictly greater).",
        },
        {
          id: "hid-2",
          args: [[1, 1, 1, 1, 1]],
          expected: 3,
          failureClue: "Need strictly > half total (sum 3 > 2).",
        },
        {
          id: "hid-3",
          args: [[1, 2, 3, 10]],
          expected: 1,
          failureClue: "Single coin 10 > remaining 6.",
        },
      ],
  "cf-318a": [
        {
          id: "hid-1",
          args: [1, 1],
          expected: 1,
          failureClue: "Boundary n=1, k=1 returns 1.",
        },
        {
          id: "hid-2",
          args: [9, 5],
          expected: 9,
          failureClue: "9 has 5 odd numbers; 5th element is 9.",
        },
        {
          id: "hid-3",
          args: [1000000, 500001],
          expected: 2,
          failureClue: "Use O(1) math formula instead of building arrays.",
        },
      ],
  "cf-133a": [
        {
          id: "hid-1",
          args: ["hq9+"],
          expected: false,
          failureClue: "HQ9+ commands are case-sensitive ('H' and 'Q' must be uppercase).",
        },
        {
          id: "hid-2",
          args: ["abc9"],
          expected: true,
          failureClue: "'9' outputs 99 Bottles of Beer lyrics.",
        },
        {
          id: "hid-3",
          args: ["+Q"],
          expected: true,
          failureClue: "Any 'Q' triggers quine output.",
        },
      ],
  "cf-405a": [
        {
          id: "hid-1",
          args: [[5]],
          expected: [5],
          failureClue: "Single column stays unchanged.",
        },
        {
          id: "hid-2",
          args: [[10, 2, 100]],
          expected: [2, 10, 100],
          failureClue: "Use numeric sort, not lexicographical string sort.",
        },
        {
          id: "hid-3",
          args: [[4, 4, 4]],
          expected: [4, 4, 4],
          failureClue: "Uniform columns stay identical.",
        },
      ],
  "cf-580a": [
        {
          id: "hid-1",
          args: [[7]],
          expected: 1,
          failureClue: "Single element has segment length 1.",
        },
        {
          id: "hid-2",
          args: [[1, 2, 3, 2, 3, 4, 5]],
          expected: 4,
          failureClue: "Second run [2,3,4,5] has length 4 > 3.",
        },
        {
          id: "hid-3",
          args: [[3, 3, 3, 3]],
          expected: 4,
          failureClue: "Equal elements count as non-decreasing.",
        },
      ],
  "cf-337a": [
        {
          id: "hid-1",
          args: [5, [1, 3, 5, 7, 9]],
          expected: 8,
          failureClue: "When n === pieces.length only one window exists.",
        },
        {
          id: "hid-2",
          args: [3, [100, 1, 2, 3]],
          expected: 2,
          failureClue: "Best subset is [1, 2, 3] with spread 2.",
        },
        {
          id: "hid-3",
          args: [4, [5, 25, 26, 27, 28, 100]],
          expected: 3,
          failureClue: "Optimal cluster sits in the middle [25,26,27,28].",
        },
      ],
  "cf-451a": [
        {
          id: "hid-1",
          args: [1, 100],
          expected: "Akshat",
          failureClue: "min(1, 100) = 1 turn -> Akshat wins.",
        },
        {
          id: "hid-2",
          args: [4, 5],
          expected: "Malvika",
          failureClue: "min(4, 5) = 4 even turns -> Malvika wins.",
        },
        {
          id: "hid-3",
          args: [5, 7],
          expected: "Akshat",
          failureClue: "min(5, 7) = 5 odd turns -> Akshat wins.",
        },
      ],
  "cf-313a": [
        {
          id: "hid-1",
          args: [-19],
          expected: -1,
          failureClue: "Removing last digit gives -1 > -9.",
        },
        {
          id: "hid-2",
          args: [-91],
          expected: -1,
          failureClue: "Removing second-last digit '9' turns -91 into -1.",
        },
        {
          id: "hid-3",
          args: [0],
          expected: 0,
          failureClue: "Zero stays zero.",
        },
      ],
  "cf-1374b": [
        {
          id: "hid-1",
          args: [3],
          expected: 2,
          failureClue: "3 -> *2 -> 6 -> /6 -> 1 takes 2 moves.",
        },
        {
          id: "hid-2",
          args: [18],
          expected: 3,
          failureClue: "18 = 2^1 * 3^2 needs one extra *2 then two /6.",
        },
        {
          id: "hid-3",
          args: [5],
          expected: -1,
          failureClue: "Prime factors other than 2 and 3 can never be removed.",
        },
      ],
  "cf-1a": [
        {
          id: "hid-1",
          args: [12, 8, 4],
          expected: 6,
          failureClue: "Exact division requires 3 * 2 = 6.",
        },
        {
          id: "hid-2",
          args: [7, 1, 3],
          expected: 3,
          failureClue: "Width 1 needs 1 tile, length 7 needs ceil(7/3) = 3.",
        },
        {
          id: "hid-3",
          args: [100000, 100000, 3],
          expected: 1111155556,
          failureClue: "Ceiling per axis avoids area undercount.",
        },
      ],
  "cf-118a": [
        {
          id: "hid-1",
          args: ["YoyO"],
          expected: "",
          failureClue: "Letter 'Y'/'y' counts as a vowel in this problem.",
        },
        {
          id: "hid-2",
          args: ["bCd"],
          expected: ".b.c.d",
          failureClue: "All consonants become lowercase prefixed with dot.",
        },
        {
          id: "hid-3",
          args: ["AEIOUY"],
          expected: "",
          failureClue: "All-vowel input returns empty string.",
        },
      ],
  "cf-69a": [
        {
          id: "hid-1",
          args: [
            [
              [1, -1, 0],
              [-1, 1, 0],
            ],
          ],
          expected: true,
          failureClue: "All three coordinates sum to 0.",
        },
        {
          id: "hid-2",
          args: [[[1, 2, -3]]],
          expected: false,
          failureClue: "Even though x+y+z === 0, each axis must sum to 0 independently.",
        },
        {
          id: "hid-3",
          args: [
            [
              [5, -2, 1],
              [-5, 2, 0],
            ],
          ],
          expected: false,
          failureClue: "z-axis sum is 1 != 0.",
        },
      ],
  "cf-58a": [
        {
          id: "hid-1",
          args: ["ehllo"],
          expected: false,
          failureClue: "Subsequence preserves character order.",
        },
        {
          id: "hid-2",
          args: ["hhheeeelllllooooo"],
          expected: true,
          failureClue: "Repeated copies preserve subsequence.",
        },
        {
          id: "hid-3",
          args: ["helxlo"],
          expected: true,
          failureClue: "Non-contiguous 'l' later still matches second 'l'.",
        },
      ],
  "cf-122a": [
        {
          id: "hid-1",
          args: [799],
          expected: true,
          failureClue: "799 = 47 * 17, divisible by lucky number 47.",
        },
        {
          id: "hid-2",
          args: [1],
          expected: false,
          failureClue: "1 has no lucky divisor.",
        },
        {
          id: "hid-3",
          args: [744],
          expected: true,
          failureClue: "744 is itself lucky.",
        },
      ],
  "cf-479a": [
        {
          id: "hid-1",
          args: [1, 3, 1],
          expected: 5,
          failureClue: "1 + 3 + 1 = 5 beats any multiplication by 1.",
        },
        {
          id: "hid-2",
          args: [2, 1, 5],
          expected: 15,
          failureClue: "(2 + 1) * 5 = 15 beats 2 * (1 + 5) = 12.",
        },
        {
          id: "hid-3",
          args: [10, 10, 1],
          expected: 110,
          failureClue: "10 * (10 + 1) = 110 beats 10 * 10 * 1 = 100.",
        },
      ],
  "cf-131a": [
        {
          id: "hid-1",
          args: ["a"],
          expected: "A",
          failureClue: "Single lowercase letter flips to uppercase.",
        },
        {
          id: "hid-2",
          args: ["Z"],
          expected: "z",
          failureClue: "Single uppercase letter flips to lowercase.",
        },
        {
          id: "hid-3",
          args: ["cAPs"],
          expected: "cAPs",
          failureClue: "Any lowercase after index 0 disables the rule.",
        },
      ],
  "cf-230a": [
        {
          id: "hid-1",
          args: [10, [[10, 5]]],
          expected: false,
          failureClue: "Kirito must have strictly greater strength (s > x), equal loses.",
        },
        {
          id: "hid-2",
          args: [
            2,
            [
              [1, 2],
              [3, 5],
              [7, 1],
            ],
          ],
          expected: true,
          failureClue: "Chain bonuses 2 -> 4 -> 9 clear the ladder.",
        },
        {
          id: "hid-3",
          args: [
            3,
            [
              [2, 1],
              [5, 10],
            ],
          ],
          expected: false,
          failureClue: "Even after bonus (3+1=4), cannot beat 5.",
        },
      ],
  "cf-339b": [
        {
          id: "hid-1",
          args: [10, [10, 1, 10]],
          expected: 19,
          failureClue: "1->10 (9) + 10->1 (1) + 1->10 (9) = 19.",
        },
        {
          id: "hid-2",
          args: [3, [2, 1, 3]],
          expected: 5,
          failureClue: "1->2 (1) + 2->1 (2) + 1->3 (2) = 5.",
        },
        {
          id: "hid-3",
          args: [100000, [100000, 1]],
          expected: 100000,
          failureClue: "Use direct wrap arithmetic instead of O(n*m) stepping.",
        },
      ],
  "cf-579a": [
        {
          id: "hid-1",
          args: [1],
          expected: 1,
          failureClue: "Need at least 1 seed bacterium.",
        },
        {
          id: "hid-2",
          args: [1024],
          expected: 1,
          failureClue: "Powers of two need only 1 bacterium.",
        },
        {
          id: "hid-3",
          args: [15],
          expected: 4,
          failureClue: "Binary 1111 has 4 set bits.",
        },
      ],
  "cf-158b": [
        {
          id: "hid-1",
          args: [[3, 3, 2]],
          expected: 3,
          failureClue: "Group of 2 cannot share across two separate size-3 taxis.",
        },
        {
          id: "hid-2",
          args: [[2, 1, 1]],
          expected: 1,
          failureClue: "2 + 1 + 1 pack cleanly into 1 taxi.",
        },
        {
          id: "hid-3",
          args: [[2, 2, 2]],
          expected: 2,
          failureClue: "Pair two 2s in one taxi, third 2 needs another.",
        },
      ],
  "cf-706b": [
        {
          id: "hid-1",
          args: [[1, 2, 2, 2, 3], [2]],
          expected: [4],
          failureClue: "Use upper_bound so duplicate equal prices are all included.",
        },
        {
          id: "hid-2",
          args: [[100], [99, 100, 101]],
          expected: [0, 1, 1],
          failureClue: "Exact budget equality can buy.",
        },
        {
          id: "hid-3",
          args: [
            [7, 3, 1, 5],
            [0, 4, 8],
          ],
          expected: [0, 2, 4],
          failureClue: "Sort prices first before binary searching.",
        },
      ],
  "cf-368b": [
        {
          id: "hid-1",
          args: [[42], [1]],
          expected: [1],
          failureClue: "Single element has 1 distinct value.",
        },
        {
          id: "hid-2",
          args: [
            [7, 8, 7, 9],
            [1, 2, 3, 4],
          ],
          expected: [3, 3, 2, 1],
          failureClue: "Precompute suffix distinct counts from right to left.",
        },
        {
          id: "hid-3",
          args: [
            [1, 1, 2, 3],
            [4, 2, 1],
          ],
          expected: [1, 3, 3],
          failureClue: "Support queries in arbitrary order.",
        },
      ],
  "cf-270a": [
        {
          id: "hid-1",
          args: [120],
          expected: true,
          failureClue: "Regular hexagon has interior angle 120.",
        },
        {
          id: "hid-2",
          args: [179],
          expected: true,
          failureClue: "Exterior angle 1 gives a 360-gon.",
        },
        {
          id: "hid-3",
          args: [100],
          expected: false,
          failureClue: "Exterior angle 80 does not divide 360 evenly.",
        },
      ],
  "cf-456a": [
        {
          id: "hid-1",
          args: [[[1, 5]]],
          expected: false,
          failureClue: "Single laptop cannot form a pair.",
        },
        {
          id: "hid-2",
          args: [
            [
              [2, 5],
              [2, 1],
            ],
          ],
          expected: false,
          failureClue: "Prices must be strictly price_i < price_j.",
        },
        {
          id: "hid-3",
          args: [
            [
              [1, 10],
              [5, 10],
              [6, 12],
            ],
          ],
          expected: false,
          failureClue: "Non-decreasing quality with price violates quality_i > quality_j.",
        },
      ],
  "cf-519b": [
        {
          id: "hid-1",
          args: [[10, 20, 30], [10, 30], [10]],
          expected: [20, 30],
          failureClue: "Difference of sums isolates each removed element.",
        },
        {
          id: "hid-2",
          args: [[5, 9, 5], [5, 5], [5]],
          expected: [9, 5],
          failureClue: "Handles duplicate values naturally without sets.",
        },
        {
          id: "hid-3",
          args: [[1000000000, 2, 3], [1000000000, 2], [2]],
          expected: [3, 1000000000],
          failureClue: "Works with large values and duplicate occurrences.",
        },
      ],
  "cf-467b": [
        {
          id: "hid-1",
          args: [2, [0, 3, 7, 15], 0],
          expected: 2,
          failureClue: "0 (0 diff) and 3 (2 bits) differ by <= 2 bits from 0.",
        },
        {
          id: "hid-2",
          args: [1, [6, 4, 2, 0], 6],
          expected: 3,
          failureClue: "6 (0), 4 (1), and 2 (1) satisfy diff <= 1.",
        },
        {
          id: "hid-3",
          args: [4, [15], 0],
          expected: 1,
          failureClue: "15 XOR 0 has exactly 4 bits <= 4.",
        },
      ],
  "cf-1327a": [
        {
          id: "hid-1",
          args: [10, 2],
          expected: true,
          failureClue: "10 = 1 + 9 is valid.",
        },
        {
          id: "hid-2",
          args: [16, 4],
          expected: true,
          failureClue: "1 + 3 + 5 + 7 = 16 = 4^2.",
        },
        {
          id: "hid-3",
          args: [7, 3],
          expected: false,
          failureClue: "Smallest 3 distinct odds 1+3+5 = 9 > 7.",
        },
      ],
  "cf-1490c": [
        {
          id: "hid-1",
          args: [16],
          expected: true,
          failureClue: "2^3 + 2^3 = 16 is valid (a and b may be equal).",
        },
        {
          id: "hid-2",
          args: [9],
          expected: true,
          failureClue: "1^3 + 2^3 = 9.",
        },
        {
          id: "hid-3",
          args: [34],
          expected: false,
          failureClue: "No pair of positive cubes sums to 34.",
        },
      ],
  "cf-1669f": [
        {
          id: "hid-1",
          args: [[100]],
          expected: 0,
          failureClue: "One candy cannot be eaten by both players; 0 vs 0 gives 0.",
        },
        {
          id: "hid-2",
          args: [[1, 2, 3, 6]],
          expected: 4,
          failureClue: "1+2+3 == 6 consumes all 4 candies.",
        },
        {
          id: "hid-3",
          args: [[1, 3, 2, 4]],
          expected: 3,
          failureClue:
            "Alice takes [1,3] (sum 4, 2 candies) and Bob takes [4] (sum 4, 1 candy) = 3.",
        },
      ],
  "cf-492b": [
        {
          id: "hid-1",
          args: [10, [8]],
          expected: 8,
          failureClue: "Left endpoint 0 has full gap 8 - 0 (not halved).",
        },
        {
          id: "hid-2",
          args: [10, [2, 3]],
          expected: 7,
          failureClue: "Right endpoint 10 has full gap 10 - 3 = 7.",
        },
        {
          id: "hid-3",
          args: [12, [0, 7, 12]],
          expected: 3.5,
          failureClue: "Interior gap 7 / 2 = 3.5 dominates endpoints.",
        },
      ],
  "cf-466a": [
        {
          id: "hid-1",
          args: [10, 3, 5, 1],
          expected: 4,
          failureClue: "Overbuying 4 bundles (12 rides) costs 4, cheaper than using singles.",
        },
        {
          id: "hid-2",
          args: [1, 100, 10, 5],
          expected: 5,
          failureClue: "Even 1 ride is cheaper with an m-ride bundle if b < a.",
        },
        {
          id: "hid-3",
          args: [7, 3, 1, 5],
          expected: 7,
          failureClue: "When bundles cost more per ride than singles, buy all singles.",
        },
      ],
  "cf-1352c": [
        {
          id: "hid-1",
          args: [5, 4],
          expected: 4,
          failureClue: "First n-1 positive integers are untouched.",
        },
        {
          id: "hid-2",
          args: [5, 5],
          expected: 6,
          failureClue: "Skips 5 -> lands on 6.",
        },
        {
          id: "hid-3",
          args: [3, 1],
          expected: 1,
          failureClue: "1 is never divisible by n >= 2.",
        },
      ],
  "cf-327a": [
        {
          id: "hid-1",
          args: [[0]],
          expected: 1,
          failureClue: "Flipping single 0 gives 1.",
        },
        {
          id: "hid-2",
          args: [[1]],
          expected: 0,
          failureClue: "Exact 1 move is mandatory, flipping [1] leaves 0.",
        },
        {
          id: "hid-3",
          args: [[0, 1, 0, 0, 1, 0, 0]],
          expected: 5,
          failureClue:
            "Flipping the whole array turns 5 zeros into 1s and 2 ones into 0s (+3 gain -> 5 total 1s).",
        },
      ],
  "cf-474b": [
        {
          id: "hid-1",
          args: [
            [1, 2, 3],
            [1, 2, 3, 4, 6],
          ],
          expected: [1, 2, 2, 3, 3],
          failureClue: "Prefix sums [1, 3, 6] use lower_bound >= label.",
        },
        {
          id: "hid-2",
          args: [
            [4, 1, 3],
            [4, 5, 6],
          ],
          expected: [1, 2, 3],
          failureClue: "Single-element middle pile holds exact label 5.",
        },
        {
          id: "hid-3",
          args: [
            [3, 3],
            [4, 1],
          ],
          expected: [2, 1],
          failureClue: "Support arbitrary query order.",
        },
      ],
  "cf-1343c": [
        {
          id: "hid-1",
          args: [[5]],
          expected: 5,
          failureClue: "Single positive block returns its value.",
        },
        {
          id: "hid-2",
          args: [[-5, -2, -9]],
          expected: -2,
          failureClue: "Maximum within all-negative block is -2 (least negative).",
        },
        {
          id: "hid-3",
          args: [[10, 5, -2, -8, 4]],
          expected: 12,
          failureClue: "Pick largest in each contiguous sign block: 10 + (-2) + 4 = 12.",
        },
      ],
  "cf-1363a": [
        {
          id: "hid-1",
          args: [3, [1, 3, 5, 7]],
          expected: true,
          failureClue: "Can pick 3 odds when enough odds exist.",
        },
        {
          id: "hid-2",
          args: [2, [1, 3, 5]],
          expected: false,
          failureClue: "Only odds exist and x is even -> any 2 sum to even.",
        },
        {
          id: "hid-3",
          args: [3, [1, 2, 4, 6]],
          expected: true,
          failureClue: "1 odd + 2 evens = odd.",
        },
      ],
  "cf-1520d": [
        {
          id: "hid-1",
          args: [[10]],
          expected: 0,
          failureClue: "Need at least 2 indices for a pair.",
        },
        {
          id: "hid-2",
          args: [[5, 4, 3, 2, 1]],
          expected: 0,
          failureClue: "Decreasing array has 0 pairs.",
        },
        {
          id: "hid-3",
          args: [[1, 2, 3, 4, 5]],
          expected: 10,
          failureClue: "All n*(n-1)/2 pairs satisfy nums[i] - i === 1.",
        },
      ],
  "cf-1692e": [
        {
          id: "hid-1",
          args: [5, [1, 1, 1]],
          expected: -1,
          failureClue: "Total sum < target s is impossible (-1).",
        },
        {
          id: "hid-2",
          args: [0, [1, 0, 0, 1]],
          expected: 2,
          failureClue: "Keep inner [0,0] of length 2 by deleting both ends.",
        },
        {
          id: "hid-3",
          args: [3, [1, 1, 1]],
          expected: 0,
          failureClue: "Total sum already equals s -> 0 removals.",
        },
      ],
  "cf-1742e": [
        {
          id: "hid-1",
          args: [
            [1, 1, 1],
            [0, 1],
          ],
          expected: [0, 3],
          failureClue: "Leg length 0 cannot climb any positive step.",
        },
        {
          id: "hid-2",
          args: [
            [3, 1, 4, 2],
            [3, 4],
          ],
          expected: [4, 10],
          failureClue: "At query 3 climbs [3,1] (height 4) and stops before 4.",
        },
        {
          id: "hid-3",
          args: [[2, 10, 1], [5]],
          expected: [2],
          failureClue: "Must stop at 10 even though final step 1 is small.",
        },
      ],
  "cf-25a": [
        {
          id: "hid-1",
          args: [[1, 2, 4]],
          expected: 1,
          failureClue: "Outlier can appear at index 1.",
        },
        {
          id: "hid-2",
          args: [[2, 3, 5]],
          expected: 1,
          failureClue: "First element is unique even.",
        },
        {
          id: "hid-3",
          args: [[10, 20, 30, 41]],
          expected: 4,
          failureClue: "1-based index of 41 is 4.",
        },
      ],
  "cf-4c": [
        {
          id: "hid-1",
          args: [["solo"]],
          expected: ["OK"],
          failureClue: "First request always succeeds with OK.",
        },
        {
          id: "hid-2",
          args: [["bob", "bob1", "bob"]],
          expected: ["OK", "OK", "bob1"],
          failureClue: "Codeforces problem increments original name's counter independently.",
        },
        {
          id: "hid-3",
          args: [["x", "y", "x", "y", "x"]],
          expected: ["OK", "OK", "x1", "y1", "x2"],
          failureClue: "Maintain independent counter per username string.",
        },
      ],
  "cf-189a": [
        {
          id: "hid-1",
          args: [9, 3, 4, 5],
          expected: 3,
          failureClue: "9 = 3 + 3 + 3 uses 3 pieces.",
        },
        {
          id: "hid-2",
          args: [4, 2, 3, 4],
          expected: 2,
          failureClue: "2 + 2 beats single piece of 4.",
        },
        {
          id: "hid-3",
          args: [8, 5, 3, 7],
          expected: 2,
          failureClue: "5 + 3 = 8 achieves 2 pieces without hitting unreachable remainder 1.",
        },
      ],
  "cf-230b": [
        {
          id: "hid-1",
          args: [[999983 * 999983]],
          expected: [true],
          failureClue: "Square of large prime 999983 is a valid T-prime.",
        },
        {
          id: "hid-2",
          args: [[36, 100, 169]],
          expected: [false, false, true],
          failureClue: "Squares of composite numbers have > 3 divisors; 169 = 13^2 is T-prime.",
        },
        {
          id: "hid-3",
          args: [[2, 3, 289]],
          expected: [false, false, true],
          failureClue: "289 = 17^2 has divisors {1, 17, 289}.",
        },
      ],
  "cf-489b": [
        {
          id: "hid-1",
          args: [[5], [4]],
          expected: 1,
          failureClue: "|5 - 4| = 1 pairs cleanly.",
        },
        {
          id: "hid-2",
          args: [
            [1, 2],
            [2, 3],
          ],
          expected: 2,
          failureClue: "Pair (1,2) and (2,3) gives 2.",
        },
        {
          id: "hid-3",
          args: [
            [1, 4, 5],
            [2, 3, 6],
          ],
          expected: 3,
          failureClue: "(1,2), (4,3), (5,6) matches all 3.",
        },
      ],
  "cf-520b": [
        {
          id: "hid-1",
          args: [5, 5],
          expected: 0,
          failureClue: "Already at target -> 0 moves.",
        },
        {
          id: "hid-2",
          args: [2, 9],
          expected: 6,
          failureClue: "2 -> 4 -> 3 -> 6 -> 5 -> 10 -> 9 takes 6 button presses.",
        },
        {
          id: "hid-3",
          args: [5, 8],
          expected: 2,
          failureClue: "5 -> 4 -> 8 takes 2 moves.",
        },
      ],
  "cf-1360d": [
        {
          id: "hid-1",
          args: [9, 6],
          expected: 3,
          failureClue: "Largest divisor <= 6 is 3 -> 9 / 3 = 3 packages.",
        },
        {
          id: "hid-2",
          args: [999999937, 10],
          expected: 999999937,
          failureClue: "Prime n larger than k has only d=1 <= k -> use O(sqrt(n)) divisor scan.",
        },
        {
          id: "hid-3",
          args: [12, 5],
          expected: 3,
          failureClue: "Divisor d = 4 <= 5 gives 12 / 4 = 3.",
        },
      ],
  "cf-451b": [
        {
          id: "hid-1",
          args: [[1, 2, 3, 4]],
          expected: true,
          failureClue: "Already sorted array reverses single element.",
        },
        {
          id: "hid-2",
          args: [[1, 5, 4, 3, 2, 6]],
          expected: true,
          failureClue: "Middle descending segment [5,4,3,2] reverses to sort.",
        },
        {
          id: "hid-3",
          args: [[2, 1, 4, 3]],
          expected: false,
          failureClue: "Two disjoint inversions cannot be fixed by one reverse.",
        },
      ],
  "cf-476b": [
        {
          id: "hid-1",
          args: ["++", "??"],
          expected: 0.25,
          failureClue: "Both '?' must be '+' -> 1/4 = 0.25.",
        },
        {
          id: "hid-2",
          args: ["+", "-"],
          expected: 0,
          failureClue: "Zero '?' and mismatched sums return 0.",
        },
        {
          id: "hid-3",
          args: ["+-", "????"],
          expected: 0.375,
          failureClue: "C(4, 2) / 16 = 6 / 16 = 0.375.",
        },
      ],
  "cf-1367c": [
        {
          id: "hid-1",
          args: [1, "00010"],
          expected: 1,
          failureClue: "Index 0 can sit safely with gap >= 1 before index 3.",
        },
        {
          id: "hid-2",
          args: [2, "0"],
          expected: 1,
          failureClue: "Single empty seat has no neighbors -> 1 person sits.",
        },
        {
          id: "hid-3",
          args: [1, "101"],
          expected: 0,
          failureClue: "No room to add between 0 and 2.",
        },
      ],
  "cf-455a": [
        {
          id: "hid-1",
          args: [[2, 2, 3, 3, 3, 4]],
          expected: 9,
          failureClue: "Taking all three 3s gives 9 > taking 2+2+4 = 8.",
        },
        {
          id: "hid-2",
          args: [[5]],
          expected: 5,
          failureClue: "Single value scores its face value.",
        },
        {
          id: "hid-3",
          args: [[3, 1]],
          expected: 4,
          failureClue: "Values separated by 2 do not delete each other.",
        },
      ],
  "cf-489c": [
        {
          id: "hid-1",
          args: [3, 1],
          expected: ["100", "100"],
          failureClue: "Leading digit must be >= 1 when m > 1.",
        },
        {
          id: "hid-2",
          args: [2, 19],
          expected: ["-1", "-1"],
          failureClue: "Max possible sum of 2 digits is 18 < 19.",
        },
        {
          id: "hid-3",
          args: [4, 15],
          expected: ["1059", "9600"],
          failureClue: "Construct min reserving leading 1 and filling from right with 9s.",
        },
      ],
  "cf-1374d": [
        {
          id: "hid-1",
          args: [4, [3]],
          expected: 2,
          failureClue: "Need +1 (x=0 skips, x=1 applies +1 -> becomes 4, x becomes 2) = 2 moves.",
        },
        {
          id: "hid-2",
          args: [3, [2, 2]],
          expected: 5,
          failureClue: "First needs x=1 (move 2), second needs x=4 (move 5).",
        },
        {
          id: "hid-3",
          args: [7, [7]],
          expected: 0,
          failureClue: "Already divisible by k needs 0 moves.",
        },
      ],
  "cf-1526b": [
        {
          id: "hid-1",
          args: [1099],
          expected: false,
          failureClue: "1099 is the largest integer NOT representable using 11 and 111.",
        },
        {
          id: "hid-2",
          args: [1100],
          expected: true,
          failureClue: "1100 = 100 * 11 is divisible by 11.",
        },
        {
          id: "hid-3",
          args: [10],
          expected: false,
          failureClue: "Smaller than 11.",
        },
      ],
  "cf-1324d": [
        {
          id: "hid-1",
          args: [[5], [1]],
          expected: 0,
          failureClue: "Need at least 2 topics for a pair.",
        },
        {
          id: "hid-2",
          args: [
            [1, 5, 2],
            [2, 1, 5],
          ],
          expected: 1,
          failureClue: "d = [-1, 4, -3]: only (1, 5) has 4 + (-1) > 0.",
        },
        {
          id: "hid-3",
          args: [
            [3, 3, 3],
            [3, 3, 3],
          ],
          expected: 0,
          failureClue: "Equal sums fail strict inequality d[i] + d[j] > 0.",
        },
      ],
  "cf-1520e": [
        {
          id: "hid-1",
          args: ["***"],
          expected: 0,
          failureClue: "Already contiguous block costs 0 moves.",
        },
        {
          id: "hid-2",
          args: ["*....*"],
          expected: 4,
          failureClue: "One sheep walks 4 steps to meet the other.",
        },
        {
          id: "hid-3",
          args: [".*..*..*."],
          expected: 4,
          failureClue: "Median sheep stays still; outer two each take 2 steps.",
        },
      ],
  "cses-1090": [
        {
          id: "hid-1",
          args: [8, [8, 8, 8]],
          expected: 3,
          failureClue: "Each max-weight child rides alone.",
        },
        {
          id: "hid-2",
          args: [10, [1, 2, 3, 4]],
          expected: 2,
          failureClue: "Strictly at most 2 children per gondola — cannot pack all 4 in 1!",
        },
        {
          id: "hid-3",
          args: [7, [1, 2, 5, 6]],
          expected: 2,
          failureClue: "Pair (1,6) and (2,5).",
        },
      ],
  "cses-1633": [
        {
          id: "hid-1",
          args: [7],
          expected: 63,
          failureClue: "2^6 - 1 = 63 (rolling 7 in one die throw is excluded!).",
        },
        {
          id: "hid-2",
          args: [10],
          expected: 492,
          failureClue: "Standard CSES recurrence.",
        },
        {
          id: "hid-3",
          args: [50],
          expected: 660641036,
          failureClue: "Take modulo 1000000007 at every step to keep precision.",
        },
      ],
  "cses-1638": [
        {
          id: "hid-1",
          args: [["..*", "*.*", "..."]],
          expected: 0,
          failureClue: "Fully blocked paths return 0.",
        },
        {
          id: "hid-2",
          args: [["...", "...", "..."]],
          expected: 6,
          failureClue: "Unblocked 3x3 grid has C(4,2) = 6 paths.",
        },
        {
          id: "hid-3",
          args: [["...", ".*.", "..*"]],
          expected: 0,
          failureClue: "Trap on destination cell makes total paths 0.",
        },
      ],
  "cses-1666": [
        {
          id: "hid-1",
          args: [1, []],
          expected: 0,
          failureClue: "Single city needs 0 roads.",
        },
        {
          id: "hid-2",
          args: [
            6,
            [
              [1, 2],
              [2, 1],
              [4, 5],
              [5, 6],
            ],
          ],
          expected: 2,
          failureClue: "Components are {1,2}, {3}, {4,5,6} -> 3 components need 2 roads.",
        },
        {
          id: "hid-3",
          args: [
            4,
            [
              [1, 2],
              [2, 3],
              [1, 3],
            ],
          ],
          expected: 1,
          failureClue: "Isolated city 4 plus cycle {1,2,3} = 2 components -> 1 road.",
        },
      ],
};
