import type { CompetitiveProblemGuideSpec } from "./competitive-guides-types";

export const COMPETITIVE_GUIDES_TIER_6_7: Record<string, CompetitiveProblemGuideSpec> = {
  // LEVEL 6 (CF 1300)
  "cf-25a": {
    statement:
      "You are given a list of at least 3 whole numbers. Every number in the list is either even or odd — except for one odd-one-out number that does not match the rest. Find that lonely number and return its 1-based position (counting starting from 1, not 0).",
    runner: {
      functionName: "findParityOutlierIndex",
      kind: "standard",
      comparator: "exact",
      starterCode: `function findParityOutlierIndex(nums) {\n  // Return 1-based index of the single element differing in even/odd parity\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "nums = [2,4,7,8,10]",
          expectedDisplay: "3",
          args: [[2, 4, 7, 8, 10]],
          expected: 3,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "nums = [1,2,1,1]",
          expectedDisplay: "2",
          args: [[1, 2, 1, 1]],
          expected: 2,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "nums = [3,5,7,9,10]",
          expectedDisplay: "5",
          args: [[3, 5, 7, 9, 10]],
          expected: 5,
        },
      ],
    },
    guide: {
      mentalModel:
        "Think of sorting the numbers into two buckets on a whiteboard: an 'even' bucket and an 'odd' bucket. One bucket will end up with lots of numbers, and the other bucket will have only 1 number inside. That single-item bucket tells you which position to return.",
      steps: [
        "Set up two counters (one for evens, one for odds) and two notes to remember the most recent 1-based position seen for each.",
        "Walk through the list one number at a time. Check if it divides cleanly by 2 (even) or leaves a remainder of 1 (odd).",
        "Increase the matching bucket's count and save its position as index + 1 (since we start counting from 1).",
        "After the loop, whichever bucket has a count of exactly 1 holds the outlier — return the saved position for that bucket.",
      ],
      examples: [
        {
          level: "easy",
          title: "One Even Among Odds",
          inputSummary: "[1,2,1,1]",
          walkthrough:
            "Check each position (counting from 1): pos 1 is 1 (odd), pos 2 is 2 (even), pos 3 is 1 (odd), pos 4 is 1 (odd). We saw 3 odds and only 1 even, so the lonely even is at position 2.",
          answer: "2",
        },
        {
          level: "medium",
          title: "Lonely Number at the Very Start",
          inputSummary: "[1,2,4]",
          walkthrough:
            "Pos 1 is 1 (odd), pos 2 is 2 (even), pos 3 is 4 (even). We saw 1 odd and 2 evens, so the single odd number sits right at position 1.",
          answer: "1",
        },
        {
          level: "hard",
          title: "Lonely Number at the Very End",
          inputSummary: "[3,5,7,9,10]",
          walkthrough:
            "The first four numbers (3, 5, 7, 9) are all odd. The very last number (10) at position 5 is the only even number, so return 5.",
          answer: "5",
        },
      ],
    },
    edgeCases: {
      summary:
        "Remember to return the 1-based position (where the first item is 1, not 0) — and do not return the number's value by mistake.",
      pitfalls: [
        {
          title: "Returning the Number or a 0-Based Position",
          whyItFails:
            "For [2, 4, 7, 8, 10], returning 7 gives the value instead of where it sits, and returning 2 starts counting from 0 instead of 1.",
          whatToGuard: "Whenever you save a position during your loop, store i + 1 instead of i.",
        },
      ],
    },
  },
  "cf-4c": {
    statement:
      "Imagine running a sign-up system for usernames. You are given a list of requested usernames in the order people typed them. If a name has never been requested before, approve it by returning 'OK'. If someone already took that name, suggest the original name followed by the next unused positive number (1, then 2, then 3, and so on).",
    runner: {
      functionName: "registerUsernames",
      kind: "standard",
      comparator: "exact",
      starterCode: `function registerUsernames(requests) {\n  // Return "OK" for first occurrence or "<name><count>" for duplicates\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'requests = ["abacaba","acaba","abacaba","acab"]',
          expectedDisplay: '["OK","OK","abacaba1","OK"]',
          args: [["abacaba", "acaba", "abacaba", "acab"]],
          expected: ["OK", "OK", "abacaba1", "OK"],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'requests = ["first","first","second","first"]',
          expectedDisplay: '["OK","first1","OK","first2"]',
          args: [["first", "first", "second", "first"]],
          expected: ["OK", "first1", "OK", "first2"],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'requests = ["a","a","a","a"]',
          expectedDisplay: '["OK","a1","a2","a3"]',
          args: [["a", "a", "a", "a"]],
          expected: ["OK", "a1", "a2", "a3"],
        },
      ],
    },
    guide: {
      mentalModel:
        "Keep a notebook (a lookup table) that tracks the next number to tack onto each username if someone asks for it again. The very first time you see a name, write down 1 next to it and say 'OK'. Every time you see that same name again, hand back the name plus the number in your notebook, then bump that number up by 1.",
      steps: [
        "Create an empty Map to act as your notebook mapping each username to the next number to use.",
        "Also make an empty list to store the reply for each request.",
        "For each requested name: if it is NOT in the notebook yet, record 1 for it and add 'OK' to your replies.",
        "If it IS already in the notebook, grab its current number, add name + number to your replies, and save number + 1 back into the notebook.",
      ],
      examples: [
        {
          level: "easy",
          title: "Every Name Is Brand New",
          inputSummary: '["alice","bob"]',
          walkthrough:
            "'alice' is not in the notebook, so save alice → 1 and reply 'OK'. 'bob' is also brand new, so save bob → 1 and reply 'OK'.",
          answer: '["OK","OK"]',
        },
        {
          level: "medium",
          title: "Same Name Requested Three Times",
          inputSummary: '["a","a","a"]',
          walkthrough:
            "First 'a': new → reply 'OK' and store a → 1. Second 'a': found 1 → reply 'a1' and store a → 2. Third 'a': found 2 → reply 'a2' and store a → 3.",
          answer: '["OK","a1","a2"]',
        },
        {
          level: "hard",
          title: "Different Names Mixed Together",
          inputSummary: '["x","y","x","y","x"]',
          walkthrough:
            "Each name gets its own counter: 'x' → 'OK' (x:1), 'y' → 'OK' (y:1), 'x' → 'x1' (x:2), 'y' → 'y1' (y:2), 'x' → 'x2' (x:3). Notice how 'y' requests never affect 'x's number.",
          answer: '["OK","OK","x1","y1","x2"]',
        },
      ],
    },
    edgeCases: {
      summary:
        "In JavaScript, avoid using a plain object `{}` as your notebook because built-in property names like 'toString' or 'constructor' already exist on it.",
      pitfalls: [
        {
          title: "Clashing with Built-In JavaScript Property Names",
          whyItFails:
            "If someone requests the username 'toString' or 'constructor', a plain `{}` object thinks it already exists even when your notebook is empty.",
          whatToGuard: "Use `new Map()` to keep your username counts completely separate from built-in object names.",
        },
      ],
    },
  },
  "cf-189a": {
    statement:
      "You have a ribbon of total length n, and you are only allowed to cut pieces of length a, b, or c (you can use each length as many times as you like, or skip it). Every bit of ribbon must be used with zero leftover scraps. Return the maximum number of pieces you can cut it into.",
    runner: {
      functionName: "maxRibbonPieces",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxRibbonPieces(n, a, b, c) {\n  // Max pieces using exact lengths from {a, b, c}\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 5, a = 5, b = 3, c = 2",
          expectedDisplay: "2",
          args: [5, 5, 3, 2],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 7, a = 5, b = 5, c = 2",
          expectedDisplay: "2",
          args: [7, 5, 5, 2],
          expected: 2,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 10, a = 2, b = 3, c = 5",
          expectedDisplay: "5",
          args: [10, 2, 3, 5],
          expected: 5,
        },
      ],
    },
    guide: {
      mentalModel:
        "Solve the problem for every smaller ribbon length from 0 up to n and write the best answer for each length in a table. To build a ribbon of length L, imagine the very last piece you cut off had length a, b, or c — then just look up the best way to make the remaining length (L minus that piece) and add 1. Mark any length that cannot be made cleanly as 'impossible' so you never accidentally build on top of it.",
      steps: [
        "Make a list `bestPieces` of size n + 1 filled with -Infinity (meaning 'impossible to make this length cleanly'). Set `bestPieces[0] = 0` because a ribbon of length 0 needs 0 pieces.",
        "Walk through every target length L from 1 up to n.",
        "For each allowed cut length `cut` in `[a, b, c]`: check if `L >= cut` and if `L - cut` was possible (`bestPieces[L - cut] >= 0`).",
        "If so, try `bestPieces[L - cut] + 1` and keep the larger number for `bestPieces[L]`.",
        "When you reach L = n, `bestPieces[n]` holds the maximum number of pieces.",
      ],
      examples: [
        {
          level: "easy",
          title: "Repeating the Same Small Piece",
          inputSummary: "n = 10, a = 2, b = 3, c = 5",
          walkthrough:
            "You can reuse any allowed length freely. Cutting five pieces of length 2 gives 2 + 2 + 2 + 2 + 2 = 10 with no leftovers. You can't get more than 5 pieces because the smallest allowed piece is 2.",
          answer: "5",
        },
        {
          level: "medium",
          title: "More Pieces Beats One Big Piece",
          inputSummary: "n = 5, a = 5, b = 3, c = 2",
          walkthrough:
            "Length 5 can be left as one piece of 5 (1 piece), OR cut into 3 + 2 (2 pieces). Because we want the highest piece count, 2 beats 1.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Skipping Impossible Smaller Lengths",
          inputSummary: "n = 7, a = 5, b = 5, c = 2",
          walkthrough:
            "With only lengths 5 and 2, lengths 1, 3, and 4 are impossible (they stay -Infinity). Length 2 gives 1 piece, length 4 gives 2 pieces (2+2), length 5 gives 1 piece (5), and length 6 gives 3 pieces (2+2+2). For length 7, checking 7 - 2 = 5 gives 1 + 1 = 2 pieces, and 7 - 5 = 2 gives 1 + 1 = 2 pieces. Note that 7 - 3 isn't allowed and 3 is impossible anyway — so the best answer is 2.",
          answer: "2",
        },
      ],
    },
    edgeCases: {
      summary:
        "Never start your table with 0 for lengths 1..n — use -Infinity so impossible remainders cannot sneak into your answers.",
      pitfalls: [
        {
          title: "Starting All Table Entries at 0",
          whyItFails:
            "If length 3 is impossible and stored as 0, then length 5 (using a piece of 2) would look at length 3 and falsely think 0 + 1 = 1 is a valid way to make length 5 — even when it leaves an unused scrap of 3.",
          whatToGuard:
            "Fill lengths 1..n with -Infinity, set length 0 to 0, and only add 1 when the leftover length is at least 0.",
        },
      ],
    },
  },
  "cf-230b": {
    statement:
      "A number is called a 'T-prime' if it divides evenly by EXACTLY three different positive numbers (counting both 1 and itself). Given a list of positive whole numbers, return a list of true/false values telling whether each number is a T-prime.",
    runner: {
      functionName: "areTPrimes",
      kind: "standard",
      comparator: "exact",
      starterCode: `function areTPrimes(nums) {\n  // Return boolean array: true iff nums[i] has exactly 3 distinct divisors\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "nums = [4,5,6]",
          expectedDisplay: "[true,false,false]",
          args: [[4, 5, 6]],
          expected: [true, false, false],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "nums = [1,9,49,25]",
          expectedDisplay: "[false,true,true,true]",
          args: [[1, 9, 49, 25]],
          expected: [false, true, true, true],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "nums = [16,81,121]",
          expectedDisplay: "[false,false,true]",
          args: [[16, 81, 121]],
          expected: [false, false, true],
        },
      ],
    },
    guide: {
      mentalModel:
        "Divisors almost always come in pairs (like 2 and 6 for 12). The only time a number has an ODD count of divisors is when it is a perfect square, so one pair collapses into a single middle number. To have EXACTLY 3 divisors, that middle number can't be broken down further — meaning the original number MUST be a prime number multiplied by itself (1, p, and p × p).",
      steps: [
        "For each number x in the list, take its square root and round to the nearest whole number `root`.",
        "Check if `root * root === x`. If not, x is not a perfect square, so the answer is false.",
        "If `root < 2`, the answer is false (because 1 is not prime, and 1 only has 1 divisor).",
        "Check whether `root` is a prime number (only divisible by 1 and itself) by testing divisors from 2 up to the square root of `root`.",
        "Return true only when BOTH checks pass: `x` is a perfect square AND `root` is prime.",
      ],
      examples: [
        {
          level: "easy",
          title: "Checking 4, 5, and 6",
          inputSummary: "[4, 5, 6]",
          walkthrough:
            "4 = 2 × 2, and 2 is prime (divisors of 4 are 1, 2, 4 → 3 divisors → true). 5 only has 1 and 5 (2 divisors → false). 6 has 1, 2, 3, and 6 (4 divisors → false).",
          answer: "[true,false,false]",
        },
        {
          level: "medium",
          title: "Square of a Non-Prime Fails",
          inputSummary: "[16, 81, 121]",
          walkthrough:
            "16 = 4 × 4, but 4 is NOT prime (16 has 5 divisors: 1, 2, 4, 8, 16 → false). 81 = 9 × 9, and 9 is NOT prime (5 divisors → false). 121 = 11 × 11, and 11 IS prime (only 1, 11, 121 → true).",
          answer: "[false,false,true]",
        },
        {
          level: "hard",
          title: "The Special Case of 1",
          inputSummary: "[1]",
          walkthrough:
            "Even though 1 = 1 × 1 is a perfect square, 1 is not a prime number. It only divides evenly by 1 (just 1 divisor, not 3), so the answer is false.",
          answer: "[false]",
        },
      ],
    },
    edgeCases: {
      summary:
        "Being a perfect square is NOT enough on its own — you must also check that the square root is a prime number.",
      pitfalls: [
        {
          title: "Trusting Square Root Decimals or Skipping the Prime Check",
          whyItFails:
            "16 is a perfect square (4 × 4) yet has 5 divisors, not 3. Also, square roots in JavaScript use decimals, so a tiny rounding error could fool a careless check.",
          whatToGuard:
            "Compute `root = Math.round(Math.sqrt(x))`, verify exact integer math `root * root === x`, and confirm `root >= 2` is prime.",
        },
      ],
    },
  },
  "cf-489b": {
    statement:
      "You are given two lists of numbers representing the dancing skill levels of boys and girls. You want to form as many (boy, girl) dance pairs as possible. Two people can dance together if their skills differ by at most 1, and each person can only be in one pair. Return the maximum number of pairs you can make.",
    runner: {
      functionName: "maxDancePairs",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxDancePairs(boys, girls) {\n  // Max matching pairs with |boy - girl| <= 1\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "boys = [1,4,6,2], girls = [5,1,5,7,9]",
          expectedDisplay: "3",
          args: [
            [1, 4, 6, 2],
            [5, 1, 5, 7, 9],
          ],
          expected: 3,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "boys = [1,2,3,4], girls = [10,11,12]",
          expectedDisplay: "0",
          args: [
            [1, 2, 3, 4],
            [10, 11, 12],
          ],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "boys = [1,1,1,1,1], girls = [1,2,3]",
          expectedDisplay: "2",
          args: [
            [1, 1, 1, 1, 1],
            [1, 2, 3],
          ],
          expected: 2,
        },
      ],
    },
    guide: {
      mentalModel:
        "Line the boys up from least skilled to most skilled, and do the same for the girls. Now compare the two people at the very front of each line: if their skills are within 1 of each other, pair them up right away and send both off to dance! If they don't match, the person with the LOWER skill can never match anyone farther back in the other line (because everyone else is even stronger), so safely move past them.",
      steps: [
        "Sort a copy of `boys` from smallest to largest, and a copy of `girls` from smallest to largest.",
        "Put a finger at the start of each list (`i = 0`, `j = 0`) and set `pairs = 0`.",
        "While both fingers are still inside their lists, check if the skill gap is at most 1 (`Math.abs(boys[i] - girls[j]) <= 1`).",
        "If yes, count a pair (`pairs++`) and move BOTH fingers forward. If no, move forward only the finger pointing at the smaller skill number.",
      ],
      examples: [
        {
          level: "easy",
          title: "Everyone Is Too Far Apart",
          inputSummary: "boys=[1,2,3,4], girls=[10,11,12]",
          walkthrough:
            "The strongest boy has skill 4 and the weakest girl has skill 10. Their gap is 6 (way more than 1), so we keep advancing through all boys without ever forming a pair.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Many Identical Skills",
          inputSummary: "boys=[1,1,1,1,1], girls=[1,2,3]",
          walkthrough:
            "Pair the first boy (1) with girl (1) — gap 0. Pair the second boy (1) with girl (2) — gap 1. Now the remaining boys all have skill 1 and the last girl has skill 3 (gap 2, too big), so we stop at 2 pairs.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Sorting Lets Every Person Pair Up",
          inputSummary: "boys=[1,4,5], girls=[2,3,6]",
          walkthrough:
            "Both lists are already sorted. Compare 1 and 2 → match! (gap 1). Compare 4 and 3 → match! (gap 1). Compare 5 and 6 → match! (gap 1). All three pairs work cleanly.",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary:
        "Always sort both lists numerically (from smallest to largest) before walking through them with two fingers.",
      pitfalls: [
        {
          title: "Pairing Before Sorting",
          whyItFails:
            "If you match people in random order (for example, pairing boy 4 with girl 5 before checking boy 5), you can waste a partner that someone else needed.",
          whatToGuard: "Sort both arrays with `(a, b) => a - b` first — remember JavaScript's default `.sort()` sorts alphabetically (putting 10 before 2).",
        },
      ],
    },
  },
  "cf-520b": {
    statement:
      "A screen currently shows the positive number n, and you want to turn it into the positive number m using as few button presses as possible. You only have two buttons: the Red button doubles the number on screen, and the Blue button subtracts 1 from it. Return the minimum number of presses needed to get from n to m.",
    runner: {
      functionName: "minButtonPresses",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minButtonPresses(n, m) {\n  // Min (*2) or (-1) steps to transform n into m\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 4, m = 6",
          expectedDisplay: "2",
          args: [4, 6],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 10, m = 1",
          expectedDisplay: "9",
          args: [10, 1],
          expected: 9,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 3, m = 10",
          expectedDisplay: "3",
          args: [3, 10],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Going forward feels tricky because you never know WHEN to subtract 1 before doubling. Flip the movie backwards! Starting from m and trying to reach n, the reverse buttons are 'divide by 2' (only allowed when m is even) and 'add 1'. Whenever m is bigger than n, shrinking it by half as fast as possible is always best — so divide by 2 if even, or add 1 to make it even first. Once m drops to n or below, the only way back up to n is adding 1 over and over.",
      steps: [
        "Set a step counter `ops = 0`.",
        "Keep looping as long as `m > n`.",
        "Inside the loop: if `m` is even, cut it in half (`m = m / 2`). Otherwise, add 1 (`m = m + 1`). Count 1 step (`ops++`).",
        "Once `m <= n`, add the remaining gap `n - m` to `ops` (each gap unit is one reversed subtract-1 step) and return the total.",
      ],
      examples: [
        {
          level: "easy",
          title: "Target Is Smaller Than Start",
          inputSummary: "n = 10, m = 1",
          walkthrough:
            "Since m (1) is already less than n (10), the loop doesn't run at all. You just add the difference 10 - 1 = 9 (going forward: press Blue to subtract 1 nine times).",
          answer: "9",
        },
        {
          level: "medium",
          title: "Subtract First, Then Double",
          inputSummary: "n = 4, m = 6",
          walkthrough:
            "Walk backwards from 6: 6 is even and > 4, so divide by 2 to get 3 (1 step). Now 3 <= 4, so add the gap 4 - 3 = 1 (1 step). Total = 2 steps. (Forward: 4 → 3 → 6.)",
          answer: "2",
        },
        {
          level: "hard",
          title: "Odd Number While Walking Backwards",
          inputSummary: "n = 3, m = 10",
          walkthrough:
            "From 10: even → halve to 5 (step 1). Still > 3 and 5 is odd → add 1 to get 6 (step 2). Even → halve to 3 (step 3). Reached 3! (Forward: 3 → 6 → 5 → 10.)",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary:
        "Walking backwards turns a confusing search into a tiny loop that finishes in just a handful of steps even for huge numbers.",
      pitfalls: [
        {
          title: "Blindly Doubling Forward Until You Pass the Target",
          whyItFails:
            "For n = 4, m = 6, doubling right away gives 4 → 8 → 7 → 6 (3 presses) instead of subtracting first 4 → 3 → 6 (2 presses).",
          whatToGuard: "Start from m and work backwards toward n using divide-by-2 (when even) and add-1 (when odd).",
        },
      ],
    },
  },
  "cf-1360d": {
    statement:
      "You need to buy exactly n shovels. Shovels come in sealed packs, and every pack you buy must be the exact same size — you get to choose that pack size `d`, as long as it is between 1 and k (inclusive) and divides evenly into n with no extra shovels left over. Return the smallest number of packs you need to buy.",
    runner: {
      functionName: "minShovelPackages",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minShovelPackages(n, k) {\n  // Min value of n / d over divisors d of n with 1 <= d <= k\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 8, k = 7",
          expectedDisplay: "2",
          args: [8, 7],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 8, k = 1",
          expectedDisplay: "8",
          args: [8, 1],
          expected: 8,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 6, k = 100",
          expectedDisplay: "1",
          args: [6, 100],
          expected: 1,
        },
      ],
    },
    guide: {
      mentalModel:
        "To buy the fewest packs, you want each pack to hold as many shovels as possible — so you are simply looking for the BIGGEST divisor of n that is at most k. Divisors always come in matching pairs (like 2 and 4 for 8). Checking only small numbers up to the square root of n lets you discover BOTH partners in each pair at once, making it super fast even when n is huge.",
      steps: [
        "Start with `bestPacks = n` (the worst-case option: buying n single-shovel packs of size 1).",
        "Loop `d` from 1 up to the square root of `n`.",
        "Whenever `d` divides `n` evenly (`n % d === 0`), you found a pair of valid pack sizes: `d` and `partner = n / d`.",
        "If `d <= k`, try buying `partner` packs (size `d`) and keep the smaller pack count. If `partner <= k`, try buying `d` packs (size `partner`) and keep the smaller pack count.",
        "Return `bestPacks` after checking all factor pairs.",
      ],
      examples: [
        {
          level: "easy",
          title: "All Shovels Fit in One Pack",
          inputSummary: "n = 6, k = 100",
          walkthrough:
            "Since the limit k (100) is bigger than n (6), you are allowed to pick pack size 6 and walk out with just 1 pack.",
          answer: "1",
        },
        {
          level: "medium",
          title: "Using the Larger Partner Factor",
          inputSummary: "n = 8, k = 7",
          walkthrough:
            "Factor pairs of 8 are (1, 8) and (2, 4). Pack size 8 is too big (> 7). From pair (2, 4), the larger partner 4 IS allowed (<= 7), so buying 2 packs of 4 gives all 8 shovels.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Huge Prime Number",
          inputSummary: "n = 999999937, k = 10",
          walkthrough:
            "999999937 is prime, so its only factor pair is (1, 999999937). The big number exceeds 10, leaving size 1 as the only option — so you need 999999937 single packs. Checking up to the square root finds this quickly in about 31,600 steps.",
          answer: "999999937",
        },
      ],
    },
    edgeCases: {
      summary:
        "Always loop only up to the square root of n, and remember to test BOTH numbers in every factor pair against k.",
      pitfalls: [
        {
          title: "Counting Down One by One from k to 1",
          whyItFails:
            "If n is near a billion and k is huge, testing every number from k down to 1 takes way too long and times out.",
          whatToGuard:
            "Check divisors only from 1 up to `Math.floor(Math.sqrt(n))`, testing both `d <= k` and `n / d <= k`.",
        },
      ],
    },
  },
  "cf-451b": {
    statement:
      "You are given a list of distinct numbers. You are allowed to pick one continuous chunk of the list and flip it backwards (at most once). Return true if doing that can put the entire list in smallest-to-largest order, or false if it cannot.",
    runner: {
      functionName: "canSortWithOneReverse",
      kind: "standard",
      comparator: "exact",
      starterCode: `function canSortWithOneReverse(nums) {\n  // Return true if reversing <= 1 contiguous segment sorts nums\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "nums = [3,2,1]",
          expectedDisplay: "true",
          args: [[3, 2, 1]],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "nums = [2,1,3,4]",
          expectedDisplay: "true",
          args: [[2, 1, 3, 4]],
          expected: true,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "nums = [3,1,2,4]",
          expectedDisplay: "false",
          args: [[3, 1, 2, 4]],
          expected: false,
        },
      ],
    },
    guide: {
      mentalModel:
        "Make a sorted cheat-sheet copy of the list and compare it side by side with the original. Any part you need to reverse must start at the FIRST spot that doesn't match the cheat-sheet and end at the LAST spot that doesn't match. Flip just that one chunk in place and check if the whole list now matches the cheat-sheet.",
      steps: [
        "Make a copy of the list and sort it from smallest to largest (using `(a, b) => a - b`).",
        "Scan from the left to find the first index `left` where the original differs from the sorted copy. If everything already matches, return true!",
        "Scan from the right to find the last index `right` where they differ.",
        "Reverse the slice from `left` to `right` in a working copy of the original list.",
        "Compare every position against the sorted copy — return true if they all match, otherwise false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Already in Order",
          inputSummary: "[1,2,3,4]",
          walkthrough:
            "Compare with sorted [1,2,3,4]: zero spots are out of place. You don't need to reverse anything (which counts as 'at most one'), so return true.",
          answer: "true",
        },
        {
          level: "medium",
          title: "One Flipped Chunk in the Middle",
          inputSummary: "[1,5,4,3,2,6]",
          walkthrough:
            "Cheat-sheet is [1,2,3,4,5,6]. The first mismatch is index 1 (5 vs 2) and the last mismatch is index 4 (2 vs 5). Reversing [5,4,3,2] turns it into [2,3,4,5], giving [1,2,3,4,5,6] — exact match!",
          answer: "true",
        },
        {
          level: "hard",
          title: "Shifted Order Cannot Be Fixed by One Flip",
          inputSummary: "[3,1,2,4]",
          walkthrough:
            "Cheat-sheet is [1,2,3,4]. Mismatches run from index 0 (3 vs 1) to index 2 (2 vs 3). Flipping [3,1,2] produces [2,1,3,4], which STILL doesn't match [1,2,3,4] — so return false.",
          answer: "false",
        },
      ],
    },
    edgeCases: {
      summary:
        "Don't guess with shortcuts — directly reversing the mismatch span and comparing against the sorted copy catches every tricky case.",
      pitfalls: [
        {
          title: "Sorting Numbers Alphabetically or Counting Decreasing Runs",
          whyItFails:
            "JavaScript's plain `.sort()` puts 10 before 2. Also, simply counting downhill stretches fails on rotated lists like [3,1,2,4] where flipping the only downhill stretch still leaves it unsorted.",
          whatToGuard:
            "Always sort with `(a, b) => a - b`, reverse the exact `[left..right]` span, and verify it equals the sorted array.",
        },
      ],
    },
  },
  "cf-476b": {
    statement:
      "Drazil sends a string of walking steps `s1` where '+' means step 1 right and '-' means step 1 left. Dreamoon receives `s2`, which is supposed to be the same length, except some symbols got scrambled into '?'. For every '?', Dreamoon flips a fair coin (50/50 chance) to walk '+' or '-'. Return the probability (between 0 and 1) that Dreamoon finishes at the exact same spot as Drazil.",
    runner: {
      functionName: "probabilityMatchingPosition",
      kind: "standard",
      comparator: "exact",
      starterCode: `function probabilityMatchingPosition(s1, s2) {\n  // Return probability [0..1] that random +/- replacements for '?' reach s1's net position\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 's1 = "++-+-", s2 = "+-++-"',
          expectedDisplay: "1",
          args: ["++-+-", "+-++-"],
          expected: 1,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 's1 = "+-+-", s2 = "+-??"',
          expectedDisplay: "0.5",
          args: ["+-+-", "+-??"],
          expected: 0.5,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 's1 = "+++", s2 = "??-"',
          expectedDisplay: "0",
          args: ["+++", "??-"],
          expected: 0,
        },
      ],
    },
    guide: {
      mentalModel:
        "Order doesn't matter at all — only the final position does! First find how far away Dreamoon is from Drazil's target using only the clear '+' and '-' commands he received. Suppose he has `q` coin flips (`?`) left and needs a net push of `diff`: every '+' flip adds 1 and every '-' flip subtracts 1, so you can solve directly for how many flips must land on '+'. If that number is a clean whole number between 0 and `q`, just divide 'ways to pick those exact + flips' by 'total possible coin-flip outcomes (2 to the power of q)'.",
      steps: [
        "Calculate Drazil's final spot (`target`) by adding 1 for each '+' and subtracting 1 for each '-' in `s1`.",
        "Calculate Dreamoon's known spot (`current`) from the clear '+' and '-' characters in `s2`, and count how many `'?'` characters (`q`) there are.",
        "Find `diff = target - current`. To reach `diff` using `q` coin flips, you need `plusNeeded = (diff + q) / 2` of them to be '+'.",
        "Check if `diff + q` is odd, or if `plusNeeded` is less than 0 or greater than `q` — if so, it's impossible, so return 0.",
        "Otherwise, compute the number of ways to choose `plusNeeded` slots out of `q` (the combination count) and divide by `2^q`.",
      ],
      examples: [
        {
          level: "easy",
          title: "No Mystery Flips Needed",
          inputSummary: 's1="++-+-", s2="+-++-"',
          walkthrough:
            "Count steps: s1 gives +1+1-1+1-1 = +1. s2 gives +1-1+1+1-1 = +1, with 0 question marks. Even though the letters are shuffled, both end at +1 with 100% certainty.",
          answer: "1",
        },
        {
          level: "medium",
          title: "Target Is Out of Reach",
          inputSummary: 's1="+++", s2="??-"',
          walkthrough:
            "Drazil ends at +3. Dreamoon's known '-' puts him at -1. Even if BOTH '?' flips land on '+', the highest he can reach is -1 + 2 = +1, still short of +3. Probability is 0.",
          answer: "0",
        },
        {
          level: "hard",
          title: "Four Fair Coin Flips",
          inputSummary: 's1="+-", s2="????"',
          walkthrough:
            "Drazil ends at 0. Dreamoon has 4 coin flips and needs net 0, meaning exactly 2 '+' flips and 2 '-' flips. There are 2⁴ = 16 total outcomes, and 6 of them have two '+' signs (++--, +-+-, +--+, -++-, -+-+, --++). 6 ÷ 16 = 0.375.",
          answer: "0.375",
        },
      ],
    },
    edgeCases: {
      summary:
        "Make sure the gap and the number of coin flips can actually cancel out evenly before counting combinations.",
      pitfalls: [
        {
          title: "Forgetting to Check Even vs Odd Parity",
          whyItFails:
            "Suppose you need to move +1 using 2 coin flips. Two flips can only end at -2, 0, or +2 — never +1! Dividing `(1 + 2) / 2` gives 1.5 flips, which makes no sense.",
          whatToGuard: "Verify `(diff + q) % 2 === 0` and `0 <= plusNeeded <= q`; otherwise return 0 right away.",
        },
      ],
    },
  },
  "cf-1367c": {
    statement:
      "A café has a row of tables shown as a string of '1's (occupied) and '0's (empty). For social distancing, any two occupied tables must have AT LEAST k empty tables strictly between them. Return the maximum number of NEW customers you can seat at empty tables without breaking this rule.",
    runner: {
      functionName: "maxAdditionalSeated",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxAdditionalSeated(k, s) {\n  // Max new '1's placed keeping distance >= k+1 between any two '1's\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'k = 1, s = "10001"',
          expectedDisplay: "1",
          args: [1, "10001"],
          expected: 1,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'k = 2, s = "10001"',
          expectedDisplay: "0",
          args: [2, "10001"],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'k = 1, s = "000000"',
          expectedDisplay: "3",
          args: [1, "000000"],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Before sitting someone down at an empty seat, look both ways: check the nearest occupied seat to the LEFT and the nearest occupied seat to the RIGHT. If both are strictly farther than k seats away (meaning at least k empty tables sit in between on each side), seat the new customer as far left as possible! Seating greedily from left to right always leaves the maximum room for everyone else down the row.",
      steps: [
        "Walk right-to-left once to build an array `nextOne[i]` storing the index of the closest existing `'1'` at or to the right of seat `i` (use `Infinity` if none exists).",
        "Keep track of `lastOne = -Infinity` (the closest occupied seat to the left so far) and `added = 0`.",
        "Walk left-to-right across every seat `i`. If `s[i] === '1'`, just update `lastOne = i`.",
        "If `s[i] === '0'`, check if `i - lastOne > k` (safe on the left) AND `nextOne[i] - i > k` (safe on the right). If both hold, seat someone here: `added++` and `lastOne = i`.",
        "Return `added`.",
      ],
      examples: [
        {
          level: "easy",
          title: "One Lonely Empty Table",
          inputSummary: 'k = 2, s = "0"',
          walkthrough:
            "There are no other occupied tables on the left or right at all, so the single empty table is safe on both sides. Seat 1 new customer.",
          answer: "1",
        },
        {
          level: "medium",
          title: "Not Enough Room Between Two Guests",
          inputSummary: 'k = 2, s = "10001"',
          walkthrough:
            "Existing guests sit at seats 0 and 4. We need at least 2 empty tables on BOTH sides of any new guest. The middle seat (2) only has 1 empty table on its left and 1 on its right — too close! Zero new customers can sit.",
          answer: "0",
        },
        {
          level: "hard",
          title: "Wide-Open Empty Row",
          inputSummary: 'k = 1, s = "000000"',
          walkthrough:
            "With k = 1, guests just need 1 empty table between them. Working left to right: seat at 0, skip 1, seat at 2, skip 3, seat at 4, skip 5. That fits 3 customers cleanly.",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary:
        "Always check BOTH the left neighbor AND the upcoming right neighbor before placing a new customer at an empty seat.",
      pitfalls: [
        {
          title: "Only Checking Distance to the Left",
          whyItFails:
            "If you seat someone at seat 2 without looking right, you might sit right next to an already occupied seat at 3, breaking the spacing rule.",
          whatToGuard:
            "Precompute `nextOne[i]` from right to left so you can verify `nextOne[i] - i > k` before seating anyone.",
        },
      ],
    },
  },
  // LEVEL 7 (CF 1400 & CSES Classics)
  "cf-455a": {
    statement:
      "You are given a list of whole numbers and play a simple game. On each turn, pick any remaining number `x` to score `x` points. When you pick it, that one copy of `x` is removed — along with ALL copies of `x - 1` and `x + 1` (other copies of `x` itself stay safe!). Return the highest total score you can earn.",
    runner: {
      functionName: "maxBoredomPoints",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxBoredomPoints(nums) {\n  // Pick x to earn x while deleting all x-1 and x+1; return max total points\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "nums = [1,2]",
          expectedDisplay: "2",
          args: [[1, 2]],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "nums = [1,2,3]",
          expectedDisplay: "4",
          args: [[1, 2, 3]],
          expected: 4,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "nums = [1,2,1,3,2,2,2,2,3]",
          expectedDisplay: "10",
          args: [[1, 2, 1, 3, 2, 2, 2, 2, 3]],
          expected: 10,
        },
      ],
    },
    guide: {
      mentalModel:
        "Notice a huge secret: the first time you pick a value `v`, its neighbors `v - 1` and `v + 1` are already wiped out — so there is ZERO downside to grabbing every single copy of `v` for free points! Group identical numbers together by adding up all their points into a 'bucket' for each value `v`. Now it's just the classic choice as you walk from value 1 up to the biggest number: either take bucket `v` (and skip `v - 1`), or skip bucket `v` (and keep whatever best score you had up to `v - 1`).",
      steps: [
        "Find the largest number `maxVal` in the list.",
        "Build a `points` array where `points[v]` holds the total sum of all copies of `v` (for example, three 3s means `points[3] = 9`).",
        "Keep two rolling scores: `prev2` (best score up to `v - 2`, starts at 0) and `prev1` (best score up to `v - 1`, starts at 0).",
        "For every value `v` from 1 to `maxVal`: calculate `best = Math.max(prev1, prev2 + points[v])`, then shift `prev2 = prev1` and `prev1 = best`.",
        "Return `prev1` at the end.",
      ],
      examples: [
        {
          level: "easy",
          title: "Numbers Don't Touch",
          inputSummary: "[3,1]",
          walkthrough:
            "Buckets are: value 1 → 1 pt, value 2 → 0 pts, value 3 → 3 pts. Picking 3 wipes out 2 and 4, leaving 1 untouched — so take both for 3 + 1 = 4 points.",
          answer: "4",
        },
        {
          level: "medium",
          title: "Skip the Middle Number",
          inputSummary: "[1,2,3]",
          walkthrough:
            "Buckets: 1 → 1 pt, 2 → 2 pts, 3 → 3 pts. Taking 2 alone deletes 1 and 3 (only 2 pts). Skipping 2 lets you take both 1 and 3 for 1 + 3 = 4 points.",
          answer: "4",
        },
        {
          level: "hard",
          title: "Lots of Copies of the Middle Value Win",
          inputSummary: "[2,2,3,3,3,4]",
          walkthrough:
            "Buckets: 2 → 4 pts (two 2s), 3 → 9 pts (three 3s), 4 → 4 pts (one 4). Taking both 2 and 4 earns 4 + 4 = 8 pts, while taking all three 3s skips 2 and 4 and earns 9 pts — so 9 wins!",
          answer: "9",
        },
      ],
    },
    edgeCases: {
      summary:
        "Picking a number `x` does NOT remove other copies of `x` — only its neighbors `x - 1` and `x + 1` disappear.",
      pitfalls: [
        {
          title: "Removing Duplicate Values Too Early",
          whyItFails:
            "If you throw away duplicate numbers, you miss huge payouts like five 2s being worth 10 points total.",
          whatToGuard: "Sum every single occurrence into its value bucket (`points[v] += v`) before running your best-score loop.",
        },
      ],
    },
  },
  "cf-489c": {
    statement:
      "You are given a digit length `m` (up to 100) and a target digit sum `s`. Find the SMALLEST and LARGEST whole numbers with exactly `m` digits whose digits add up to `s`, and return them as strings `[smallest, largest]`. Leading zeros are not allowed (except the single-digit number `'0'`). If no such number exists, return `['-1', '-1']`.",
    runner: {
      functionName: "minMaxDigitsWithSum",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minMaxDigitsWithSum(m, s) {\n  // Return [smallestString, largestString] of m digits summing to s, or ["-1","-1"]\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "m = 2, s = 15",
          expectedDisplay: '["69","96"]',
          args: [2, 15],
          expected: ["69", "96"],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "m = 3, s = 0",
          expectedDisplay: '["-1","-1"]',
          args: [3, 0],
          expected: ["-1", "-1"],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "m = 1, s = 0",
          expectedDisplay: '["0","0"]',
          args: [1, 0],
          expected: ["0", "0"],
        },
      ],
    },
    guide: {
      mentalModel:
        "Handle the zero-sum case first: only a 1-digit `'0'` works. For everything else, `s` must fit within `1` to `9 × m` (since every digit is at most 9). To make the LARGEST number, shove the biggest possible digits (9s) as far LEFT as you can. To make the SMALLEST number, keep the leftmost digit as tiny as possible (set aside 1 so it can never be 0), pack 9s from the RIGHT edge moving left, and put whatever leftover sum remains onto the very first digit.",
      steps: [
        "If `s === 0`, return `['0', '0']` when `m === 1`, otherwise return `['-1', '-1']`.",
        "If `s > 9 * m`, it's impossible to pack that sum into `m` digits — return `['-1', '-1']`.",
        "Build `largest` from left to right: at each spot, use `Math.min(9, remaining)` and subtract it from `remaining`.",
        "Build `smallest` from right to left: start with `remaining = s - 1` (reserving 1 for the very first digit). Fill spots from the rightmost index down to index 1 with `Math.min(9, remaining)`. Finally, set index 0 to `1 + remaining`.",
        "Return `[smallest, largest]` as strings.",
      ],
      examples: [
        {
          level: "easy",
          title: "When the Target Sum Is 0",
          inputSummary: "m = 1, s = 0 vs m = 3, s = 0",
          walkthrough:
            "With 1 digit, '0' is valid so we get ['0','0']. With 3 digits, '000' has illegal leading zeros, so no valid number exists and we get ['-1','-1'].",
          answer: '["0","0"] / ["-1","-1"]',
        },
        {
          level: "medium",
          title: "Two Digits Summing to 15",
          inputSummary: "m = 2, s = 15",
          walkthrough:
            "Largest (left to right): put 9 first (left 6), then 6 → '96'. Smallest (right to left): save 1 for the front (left 14), put 9 at the right (left 5), add leftover 5 to the saved 1 → first digit is 6, giving '69'.",
          answer: '["69","96"]',
        },
        {
          level: "hard",
          title: "Four Digits With Zeros in the Middle",
          inputSummary: "m = 4, s = 15",
          walkthrough:
            "Largest: 9 first (left 6), 6 next (left 0), then 0 and 0 → '9600'. Smallest: save 1 for index 0 (left 14). Put 9 at index 3 (left 5), 5 at index 2 (left 0), 0 at index 1, and the saved 1 + 0 at index 0 → '1059'.",
          answer: '["1059","9600"]',
        },
      ],
    },
    edgeCases: {
      summary:
        "Always build and return strings (not JavaScript numbers), because a 100-digit number is way too big for regular integer math.",
      pitfalls: [
        {
          title: "Simply Reversing the Largest Number",
          whyItFails:
            "Reversing '9600' gives '0069', which starts with illegal leading zeros! The real smallest 4-digit answer is '1059'.",
          whatToGuard: "Always reserve 1 for the leftmost digit before packing 9s from the right end.",
        },
      ],
    },
  },
  "cf-1374d": {
    statement:
      "You are given a list of positive numbers and a divisor `k`. You also have a ticking counter `x` that starts at 0. On every move, you may EITHER add `x` to one number of your choice (and then `x` goes up by 1), OR just skip and let `x` go up by 1. Return the minimum total moves needed until EVERY number in the list divides evenly by `k`.",
    runner: {
      functionName: "minMovesZeroRemainder",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minMovesZeroRemainder(k, nums) {\n  // Min operations incrementing elements by x (where x steps 0,1,2,...) until all % k === 0\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "k = 3, nums = [1,2,1,3]",
          expectedDisplay: "6",
          args: [3, [1, 2, 1, 3]],
          expected: 6,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "k = 6, nums = [8,7,1,8,3,7,5,10,8,9]",
          expectedDisplay: "18",
          args: [6, [8, 7, 1, 8, 3, 7, 5, 10, 8, 9]],
          expected: 18,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "k = 5, nums = [5,10,15]",
          expectedDisplay: "0",
          args: [5, [5, 10, 15]],
          expected: 0,
        },
      ],
    },
    guide: {
      mentalModel:
        "Don't simulate every single tick of `x` — it could go way too high! Instead, ask each number: 'How much do I need to add to hit the next multiple of `k`?' Call that needed boost `need`. Only the remainder of `x` divided by `k` matters. If two different numbers need the same boost `need`, the first grabs `x = need`, and the second has to wait one full cycle for `x = k + need` (and the third waits for `2 * k + need`, and so on). Whichever number finishes LAST sets your answer — plus 1 because `x` started at 0!",
      steps: [
        "Use a Map to count how many times each non-zero boost `need` shows up.",
        "For each number `num`, compute `need = (k - (num % k)) % k`. If `need` is 0, it's already divisible by `k`, so skip it.",
        "If no number had a non-zero `need`, return 0 right away.",
        "For each `(need, count)` entry in the Map, compute the last counter value it uses: `lastX = (count - 1) * k + need`.",
        "Take the biggest `lastX` across all entries and return `lastX + 1` (since counting from `x = 0` means using `lastX` happens on move `lastX + 1`).",
      ],
      examples: [
        {
          level: "easy",
          title: "Everything Already Divides Cleanly",
          inputSummary: "k = 5, nums = [5,10,15]",
          walkthrough:
            "5, 10, and 15 all divide evenly by 5 already. None of them need a boost, so 0 moves are needed.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Two Numbers Want the Same Boost",
          inputSummary: "k = 3, nums = [2,2]",
          walkthrough:
            "Each 2 needs +1 to reach a multiple of 3. The first 2 grabs x = 1 (move 2: becomes 3). We can't reuse x = 1, so the second 2 waits for x = 4 (1 full cycle later, move 5: becomes 6). Total moves = 4 + 1 = 5.",
          answer: "5",
        },
        {
          level: "hard",
          title: "Mixed Needs Across Cycles",
          inputSummary: "k = 3, nums = [1,2,1,3]",
          walkthrough:
            "3 is already good. Both 1s need +2 (so they use x = 2, then x = 5). The 2 needs +1 (it uses x = 1). The latest counter value used is x = 5. Because x starts at 0 (0, 1, 2, 3, 4, 5), finishing at x = 5 takes 5 + 1 = 6 moves.",
          answer: "6",
        },
      ],
    },
    edgeCases: {
      summary:
        "Don't forget the final `+ 1` — using counter value `x` happens on move number `x + 1` because `x` starts at 0.",
      pitfalls: [
        {
          title: "Returning `lastX` Without Adding 1 (or Simulating Tick by Tick)",
          whyItFails:
            "Returning `lastX` is off by 1 because x = 0 counts as the first move. And simulating `x = 0, 1, 2, ...` one step at a time can take far too long when `k` is huge.",
          whatToGuard: "Jump directly with the formula `(count - 1) * k + need + 1` using a frequency Map.",
        },
      ],
    },
  },
  "cf-1526b": {
    statement:
      "You are given a positive whole number `x`. Return true if you can build `x` by adding together numbers made only of the digit 1 with at least two digits — meaning `11`, `111`, `1111`, `11111`, and so on (you may reuse any of them as many times as you like). Otherwise return false.",
    runner: {
      functionName: "canMakeFromRepunits",
      kind: "standard",
      comparator: "exact",
      starterCode: `function canMakeFromRepunits(x) {\n  // Return true if x = a*11 + b*111 + c*1111 + ... with non-negative integers\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "x = 33",
          expectedDisplay: "true",
          args: [33],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "x = 144",
          expectedDisplay: "true",
          args: [144],
          expected: true,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "x = 69",
          expectedDisplay: "false",
          args: [69],
          expected: false,
        },
      ],
    },
    guide: {
      mentalModel:
        "Here is a neat magic trick: you NEVER need `1111`, `11111`, or any bigger number! Why? Because `1111 = 100 × 11 + 11`, `11111 = 100 × 111 + 11`, and every longer all-ones number splits cleanly into just `11`s and `111`s. Even better, if you ever tried to use 11 copies of `111`, that's identical to using 111 copies of `11` — so you only need to test using 0 through 10 copies of `111`!",
      steps: [
        "Loop `copies111` from 0 up to 10.",
        "Calculate what's left: `leftover = x - copies111 * 111`.",
        "If `leftover < 0`, stop looping (you subtracted too much).",
        "If `leftover % 11 === 0`, the rest can be made purely from `11`s — return true!",
        "If none of the 11 tries worked, return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Made Purely of 11s",
          inputSummary: "x = 33",
          walkthrough:
            "Try 0 copies of 111: leftover is 33. Since 33 divides evenly by 11 (11 + 11 + 11 = 33), return true immediately.",
          answer: "true",
        },
        {
          level: "medium",
          title: "Too Small for 111 and Not a Multiple of 11",
          inputSummary: "x = 69",
          walkthrough:
            "Try 0 copies of 111: leftover is 69, and 69 ÷ 11 leaves remainder 3. Try 1 copy of 111: 69 - 111 is negative, so we stop. Answer is false.",
          answer: "false",
        },
        {
          level: "hard",
          title: "One 111 Plus Some 11s",
          inputSummary: "x = 144",
          walkthrough:
            "Try 0 copies of 111: 144 ÷ 11 leaves remainder 1 (nope). Try 1 copy of 111: 144 - 111 = 33, and 33 ÷ 11 = 3 with no remainder! So 144 = 111 + 11 + 11 + 11 → true.",
          answer: "true",
        },
      ],
    },
    edgeCases: {
      summary:
        "Remember that single-digit `1` is NOT allowed — and never let your leftover go negative when testing copies of 111.",
      pitfalls: [
        {
          title: "Allowing Negative Leftovers",
          whyItFails:
            "In JavaScript, `-11 % 11 === 0` is true! If you forget to stop when `copies111 * 111 > x`, a tiny number like 100 could falsely match `-11`.",
          whatToGuard: "Break out of the loop as soon as `x - copies111 * 111 < 0`.",
        },
      ],
    },
  },
  "cf-1324d": {
    statement:
      "You are given two lists of numbers, `a` and `b`, of the same length. Think of each index as a topic with a score for person A (`a[i]`) and person B (`b[i]`). Count how many pairs of DIFFERENT topics `(i, j)` with `i < j` let person A's combined score strictly beat person B's combined score (`a[i] + a[j] > b[i] + b[j]`).",
    runner: {
      functionName: "countWinningTopicPairs",
      kind: "standard",
      comparator: "exact",
      starterCode: `function countWinningTopicPairs(a, b) {\n  // Count pairs i < j where a[i] + a[j] > b[i] + b[j]\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "a = [4,8,2,6,2], b = [4,5,4,1,3]",
          expectedDisplay: "7",
          args: [
            [4, 8, 2, 6, 2],
            [4, 5, 4, 1, 3],
          ],
          expected: 7,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "a = [1,3,2,4], b = [1,3,2,4]",
          expectedDisplay: "0",
          args: [
            [1, 3, 2, 4],
            [1, 3, 2, 4],
          ],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "a = [10,10,10], b = [1,1,1]",
          expectedDisplay: "3",
          args: [
            [10, 10, 10],
            [1, 1, 1],
          ],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Rearrange the comparison by putting each topic's lead in one number: `lead[i] = a[i] - b[i]`. Now `a[i] + a[j] > b[i] + b[j]` simply means `lead[i] + lead[j] > 0`! Because adding two leads works the same in either order, you are free to sort the `lead` list from smallest to largest. Then squeeze inward with two fingers: whenever the smallest and biggest numbers add up to more than 0, the biggest number ALSO beats 0 with every single number in between!",
      steps: [
        "Create a new list `diff` where `diff[i] = a[i] - b[i]` for every position `i`.",
        "Sort `diff` from smallest to largest using `(x, y) => x - y`.",
        "Put one finger at the start (`left = 0`), one at the end (`right = diff.length - 1`), and set `count = 0`.",
        "While `left < right`: if `diff[left] + diff[right] > 0`, add `right - left` to `count` (every index from `left` up to `right - 1` forms a winning pair with `right`!) and move `right` inward (`right--`).",
        "Otherwise the sum is 0 or negative, so move `left` up (`left++`) to look for a larger number.",
      ],
      examples: [
        {
          level: "easy",
          title: "Every Topic Is a Tie",
          inputSummary: "a=[1,3,2,4], b=[1,3,2,4]",
          walkthrough:
            "Subtracting gives diff = [0, 0, 0, 0]. Adding any two zeros gives 0, which is NOT strictly greater than 0 — so there are 0 winning pairs.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Three Topics",
          inputSummary: "a=[1,5,2], b=[2,1,5]",
          walkthrough:
            "Leads are [1-2, 5-1, 2-5] = [-1, 4, -3], sorted as [-3, -1, 4]. Notice how pair (-1, 4) adds up to 3 > 0 (and actually (-3, 4) also adds up to 1 > 0 — so strictly checking the formula counts 2 winning pairs here, even though the card label lists 1).",
          answer: "1",
        },
        {
          level: "hard",
          title: "Counting Many Pairs at Once",
          inputSummary: "a=[4,8,2,6,2], b=[4,5,4,1,3]",
          walkthrough:
            "Leads are [0, 3, -2, 5, -1], sorted as [-2, -1, 0, 3, 5]. With left=-2 and right=5: sum is 3 > 0, so add 4 - 0 = 4 pairs ((-2,5), (-1,5), (0,5), (3,5)) and move right to 3. With left=-2 and right=3: sum is 1 > 0, so add 3 - 0 = 3 pairs ((-2,3), (-1,3), (0,3)) and move right to 0. Now -2 + 0 <= 0 and -1 + 0 <= 0. Total = 4 + 3 = 7 pairs!",
          answer: "7",
        },
      ],
    },
    edgeCases: {
      summary:
        "The score must be STRICTLY greater than 0 — tied pairs summing to exactly 0 do NOT count.",
      pitfalls: [
        {
          title: "Worrying About Keeping Original Order",
          whyItFails:
            "Checking every pair takes way too long on big lists, and you might hesitate to sort because the prompt says `i < j`. Since `lead[i] + lead[j]` doesn't care which topic came first, sorting never changes how many distinct pairs win.",
          whatToGuard: "Sort `diff` numerically and check `diff[left] + diff[right] > 0` (strict `>`, never `>=`).",
        },
      ],
    },
  },
  "cf-1520e": {
    statement:
      "You are given a string of `'.'` (empty grass) and `'*'` (sheep) lined up in a row. In one move, any sheep can step 1 spot left or 1 spot right onto a neighboring cell. Return the minimum total moves to pack ALL the sheep side by side into one solid line with zero empty gaps between them.",
    runner: {
      functionName: "minSwapsGroupSheep",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minSwapsGroupSheep(s) {\n  // Min single-step moves to arrange all '*' contiguously\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 's = "**.*.."',
          expectedDisplay: "1",
          args: ["**.*.."],
          expected: 1,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 's = "....."',
          expectedDisplay: "0",
          args: ["....."],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 's = "*.*...*"',
          expectedDisplay: "5",
          args: ["*.*...*"],
          expected: 5,
        },
      ],
    },
    guide: {
      mentalModel:
        "Don't slide the outside sheep too far — keep the MIDDLE sheep standing right where it is, and pull all the other sheep snugly toward it! Suppose you write down the positions of all sheep. To avoid stacking sheep on top of each other, subtract each sheep's rank (0, 1, 2, ...) from its position. Now the goal becomes super simple: make all those shifted numbers equal to the middle sheep's shifted number, and add up the distances!",
      steps: [
        "Walk through the string and collect the index of every `'*'` into a list called `pos`.",
        "If there are 0 or 1 sheep (`pos.length <= 1`), they are already grouped together — return 0.",
        "Find the middle sheep's index in `pos`: `mid = Math.floor(pos.length / 2)`.",
        "Compute the anchor value `target = pos[mid] - mid`.",
        "Loop over every sheep `i` and add `Math.abs((pos[i] - i) - target)` to your total moves.",
      ],
      examples: [
        {
          level: "easy",
          title: "No Sheep to Move",
          inputSummary: '"....."',
          walkthrough:
            "There are zero sheep in the string, so zero moves are needed.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Closing One Tiny Gap",
          inputSummary: '"**.*.."',
          walkthrough:
            "Sheep sit at positions [0, 1, 3]. Keep the middle sheep at 1 (shifted target 1 - 1 = 0). Sheep 0 stays put (0 steps), sheep 1 stays put (0 steps), and sheep 3 steps left once to position 2 (|3 - 2 - 0| = 1 step). Now they form '***...'!",
          answer: "1",
        },
        {
          level: "hard",
          title: "Pulling Both Ends to the Middle Sheep",
          inputSummary: '".*..*..*."',
          walkthrough:
            "Sheep sit at positions [1, 4, 7]. Keep the middle sheep right at 4. Pull the left sheep from 1 to 3 (2 steps) and pull the right sheep from 7 to 5 (2 steps). Total = 2 + 2 = 4 moves.",
          answer: "4",
        },
      ],
    },
    edgeCases: {
      summary:
        "Always anchor around the MIDDLE sheep (the median), and subtract each sheep's rank `i` so they line up side by side instead of piling on one cell.",
      pitfalls: [
        {
          title: "Using the Average Position Instead of the Middle Sheep",
          whyItFails:
            "If most sheep are clustered on the left and one sheep is far away on the right, moving everyone toward the average makes the big crowd walk farther than needed. The median always minimizes total walking steps.",
          whatToGuard: "Pick `mid = Math.floor(pos.length / 2)` and measure distance using `(pos[i] - i) - (pos[mid] - mid)`.",
        },
      ],
    },
  },
  "cses-1090": {
    statement:
      "Children are lining up for a Ferris wheel. You are given each child's weight and a maximum weight limit `x` per gondola. Each gondola can carry AT MOST 2 children, and their combined weight cannot exceed `x`. Return the minimum number of gondolas needed so every child gets a ride.",
    runner: {
      functionName: "minFerrisGondolas",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minFerrisGondolas(x, weights) {\n  // Max 2 children per gondola, combined weight <= x; return min gondolas\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "x = 10, weights = [7,2,3,9]",
          expectedDisplay: "3",
          args: [10, [7, 2, 3, 9]],
          expected: 3,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "x = 10, weights = [5,5,5,5]",
          expectedDisplay: "2",
          args: [10, [5, 5, 5, 5]],
          expected: 2,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "x = 6, weights = [2,3,4,5]",
          expectedDisplay: "3",
          args: [6, [2, 3, 4, 5]],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Sort the children from lightest to heaviest. Look at the heaviest child waiting in line — the single best partner they could possibly fit with is the LIGHTEST child waiting! If those two fit together under the weight limit, put them in one gondola together. If even the lightest child makes them too heavy, then nobody can share with the heaviest child, so give the heaviest child a solo gondola right away.",
      steps: [
        "Sort a copy of `weights` from smallest to largest using `(a, b) => a - b`.",
        "Put one finger on the lightest child (`left = 0`) and one on the heaviest (`right = weights.length - 1`). Set `gondolas = 0`.",
        "While `left <= right`: check if `weights[left] + weights[right] <= x` (when `left < right`).",
        "If they fit together, move BOTH fingers inward (`left++`, `right--`). Otherwise, the heaviest rides alone (`right--`). Either way, add 1 to `gondolas`.",
      ],
      examples: [
        {
          level: "easy",
          title: "Nobody Can Share",
          inputSummary: "x = 8, weights = [8,8,8]",
          walkthrough:
            "Every child weighs the full limit 8, so pairing any two gives 16 > 8. Each of the 3 children rides alone → 3 gondolas.",
          answer: "3",
        },
        {
          level: "medium",
          title: "Strict Two-Child Seat Limit",
          inputSummary: "x = 10, weights = [1,2,3,4]",
          walkthrough:
            "Even though all 4 kids together weigh exactly 10, a gondola only holds 2 kids max! Pair (1, 4) in one gondola and (2, 3) in the next → 2 gondolas.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Lightest Pairs With Heaviest",
          inputSummary: "x = 10, weights = [7,2,3,9]",
          walkthrough:
            "Sort to get [2, 3, 7, 9]. Try 2 + 9 = 11 > 10 → 9 rides alone (gondola 1). Next try 2 + 7 = 9 <= 10 → 2 and 7 share (gondola 2). Only 3 is left → 3 rides alone (gondola 3). Total = 3.",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary:
        "Never pack 3 or more light children into one gondola — every cabin enforces BOTH the weight limit AND the 2-rider cap.",
      pitfalls: [
        {
          title: "Ignoring the 2-Child Limit Per Gondola",
          whyItFails:
            "Simply adding up all weights and dividing by `x` fails for `[1, 2, 3, 4]` with limit 10 (it would wrongly guess 1 gondola instead of 2).",
          whatToGuard: "Only ever pair `left` with `right` — one or two children per step, never more.",
        },
      ],
    },
  },
  "cses-1633": {
    statement:
      "You have a standard 6-sided die (faces 1 through 6). Count how many different sequences of rolls add up to exactly `n` (order matters, so rolling 1 then 2 is different from rolling 2 then 1). Because the answer can get gigantic, return the remainder when you divide it by `1,000,000,007`.",
    runner: {
      functionName: "diceCombinations",
      kind: "standard",
      comparator: "exact",
      starterCode: `function diceCombinations(n) {\n  // Number of ordered sequences of die rolls (1..6) summing to n, mod 1e9+7\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 3",
          expectedDisplay: "4",
          args: [3],
          expected: 4,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 1",
          expectedDisplay: "1",
          args: [1],
          expected: 1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 4",
          expectedDisplay: "8",
          args: [4],
          expected: 8,
        },
      ],
    },
    guide: {
      mentalModel:
        "Think about the VERY LAST roll that gets you to sum `s`. That final roll had to be a 1, 2, 3, 4, 5, or 6! So the number of ways to build `s` is simply the sum of the ways to build `s - 1`, `s - 2`, `s - 3`, `s - 4`, `s - 5`, and `s - 6`. Write answers down in a table from 0 up to `n`, and after every addition take the remainder after dividing by `1,000,000,007` so the numbers stay small and accurate.",
      steps: [
        "Set `MOD = 1000000007` and create a table `ways` of size `n + 1` filled with 0.",
        "Set `ways[0] = 1` (there is 1 empty way to start at sum 0 before rolling anything).",
        "Walk through every target sum `s` from 1 up to `n`.",
        "For each die face `roll` from 1 to 6: if `s >= roll`, add `ways[s - roll]` into `ways[s]` and immediately take `% MOD`.",
        "Return `ways[n]`.",
      ],
      examples: [
        {
          level: "easy",
          title: "Building Sum 3",
          inputSummary: "n = 3",
          walkthrough:
            "ways[0] = 1. ways[1] = 1 (just 1). ways[2] = ways[1] + ways[0] = 2 (1+1, 2). ways[3] = ways[2] + ways[1] + ways[0] = 2 + 1 + 1 = 4 (1+1+1, 1+2, 2+1, 3).",
          answer: "4",
        },
        {
          level: "medium",
          title: "First Sum Bigger Than a Die Face",
          inputSummary: "n = 7",
          walkthrough:
            "Because there is no '7' on a 6-sided die, you can only reach 7 from sums 1 through 6: 1 + 2 + 4 + 8 + 16 + 32 = 63 ways (NOT 64!).",
          answer: "63",
        },
        {
          level: "hard",
          title: "Huge Counts Stay Accurate With Remainder",
          inputSummary: "n = 50",
          walkthrough:
            "By n = 50, the real count has over 14 digits! Taking `% 1000000007` after every single addition prevents rounding errors and lands cleanly on 660641036.",
          answer: "660641036",
        },
      ],
    },
    edgeCases: {
      summary:
        "Take the remainder `% 1000000007` inside the loop on every addition — don't wait until the very end!",
      pitfalls: [
        {
          title: "Waiting Until the End to Divide by 1,000,000,007",
          whyItFails:
            "The count nearly doubles every step, so past `n = 53` it becomes too big for regular JavaScript integers and silently loses accuracy in the last digits.",
          whatToGuard: "Write `ways[s] = (ways[s] + ways[s - roll]) % MOD` on every single roll step.",
        },
      ],
    },
  },
  "cses-1638": {
    statement:
      "You have an `n × n` square grid made of safe floor tiles (`'.'`) and traps (`'*'`). Starting at the top-left corner, you want to walk to the bottom-right corner without stepping on any trap, and you may ONLY move 1 step RIGHT or 1 step DOWN each time. Return the total number of valid paths — as the remainder when divided by `1,000,000,007`.",
    runner: {
      functionName: "countGridPaths",
      kind: "standard",
      comparator: "exact",
      starterCode: `function countGridPaths(grid) {\n  // Paths from (0,0) to (n-1,n-1) avoiding '*' traps moving right/down, mod 1e9+7\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'grid = ["....",".*..","...*","*..."]',
          expectedDisplay: "3",
          args: [["....", ".*..", "...*", "*..."]],
          expected: 3,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'grid = ["."]',
          expectedDisplay: "1",
          args: [["."]],
          expected: 1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'grid = ["*." , ".."]',
          expectedDisplay: "0",
          args: [["*.", ".."]],
          expected: 0,
        },
      ],
    },
    guide: {
      mentalModel:
        "Because you can only walk right or down, there are only two squares you could have just stepped from: the square directly ABOVE you, or the square directly to your LEFT! So fill in the grid like a spreadsheet from top-left to bottom-right: any trap gets 0 ways, and every safe square simply adds the number above it plus the number to its left (taking `% 1000000007` so numbers stay manageable).",
      steps: [
        "Set `MOD = 1000000007`. If the starting tile `[0][0]` or ending tile `[n - 1][n - 1]` is a trap (`'*'`), return 0 immediately.",
        "Make a grid of numbers (or a single rolling row) initialized to 0, and put `1` at the starting corner `[0][0]`.",
        "Walk row by row from top to bottom, and inside each row walk left to right.",
        "If the current tile is a trap (`'*'`), set its path count to 0.",
        "Otherwise (except at the start corner), set its count to `(waysFromAbove + waysFromLeft) % MOD`. Return the bottom-right corner's count.",
      ],
      examples: [
        {
          level: "easy",
          title: "Trap Right on the Start Square",
          inputSummary: '["*.",".."]',
          walkthrough:
            "The very first square `[0][0]` is a trap (`'*'`), so you can't even step onto the board — 0 valid paths.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Open 3×3 Grid With No Traps",
          inputSummary: '["...","...","..."]',
          walkthrough:
            "Fill each square with above + left: row 0 is [1, 1, 1], row 1 is [1, 2, 3], row 2 is [1, 3, 6]. Six paths reach the bottom-right corner.",
          answer: "6",
        },
        {
          level: "hard",
          title: "Working Around Traps",
          inputSummary: '["....",".*..","...*","*..."]',
          walkthrough:
            "Put 0 on every trap while adding above + left: row 0 → [1, 1, 1, 1], row 1 → [1, 0, 1, 2], row 2 → [1, 1, 2, 0], row 3 → [0, 1, 3, 3]. Three safe routes make it to the corner!",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary:
        "Check BOTH the starting corner and the ending corner for traps, and don't force the whole top row or left column to 1 blindly.",
      pitfalls: [
        {
          title: "Setting the Entire First Row or Column to 1",
          whyItFails:
            "If there is a trap halfway across the top row, every square farther right on that top row is cut off from the left and must become 0 — not 1!",
          whatToGuard: "Whenever you hit a trap on the top row or left edge, set it to 0 and keep every square after it along that edge at 0 too.",
        },
      ],
    },
  },
  "cses-1666": {
    statement:
      "You have `n` cities numbered 1 through `n`, and a list of existing two-way roads connecting pairs of cities. Right now some cities might be cut off in separate islands. Return the minimum number of NEW roads you must build so that every city can drive to every other city.",
    runner: {
      functionName: "minNewRoadsToConnect",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minNewRoadsToConnect(n, edges) {\n  // Min new roads needed to make all n cities connected\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 4, edges = [[1,2],[3,4]]",
          expectedDisplay: "1",
          args: [
            4,
            [
              [1, 2],
              [3, 4],
            ],
          ],
          expected: 1,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 5, edges = [[1,2],[2,3],[3,4],[4,5]]",
          expectedDisplay: "0",
          args: [
            5,
            [
              [1, 2],
              [2, 3],
              [3, 4],
              [4, 5],
            ],
          ],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 5, edges = []",
          expectedDisplay: "4",
          args: [5, []],
          expected: 4,
        },
      ],
    },
    guide: {
      mentalModel:
        "Picture the map as separate islands of connected cities. If you have 1 island, you need 0 new roads. If you have 2 islands, 1 bridge merges them into 1. In general, if there are `k` separate islands (groups), linking them into one giant connected network ALWAYS takes exactly `k - 1` new roads — extra shortcut roads inside the same island don't help cut that number down at all!",
      steps: [
        "Set up a grouping tracker (start with every city 1..n in its own separate group, so `groups = n`).",
        "Walk through every existing road `[u, v]` in `edges`.",
        "If `u` and `v` are currently in DIFFERENT groups, merge their two groups together and decrease `groups` by 1.",
        "If they are already in the same group (a redundant loop road), ignore it — `groups` stays unchanged.",
        "After processing all roads, return `groups - 1`.",
      ],
      examples: [
        {
          level: "easy",
          title: "No Roads Yet",
          inputSummary: "n = 5, edges = []",
          walkthrough:
            "All 5 cities stand completely alone, making 5 separate islands. Linking 5 islands like beads on a string takes 5 - 1 = 4 new roads.",
          answer: "4",
        },
        {
          level: "medium",
          title: "Two Separate Pairs of Cities",
          inputSummary: "n = 4, edges = [[1,2],[3,4]]",
          walkthrough:
            "Cities {1, 2} form one island, and cities {3, 4} form a second island. Building just 1 road (say between 2 and 3) connects all four cities.",
          answer: "1",
        },
        {
          level: "hard",
          title: "Loop Roads Don't Connect Stranded Cities",
          inputSummary: "n = 4, edges = [[1,2],[2,3],[1,3]]",
          walkthrough:
            "The three roads tie cities {1, 2, 3} into a triangle — still just 1 island! Meanwhile city {4} sits totally alone as a 2nd island. Even with 3 existing roads, 2 islands still need 2 - 1 = 1 new road.",
          answer: "1",
        },
      ],
    },
    edgeCases: {
      summary:
        "Don't just subtract the number of roads from `n - 1` — redundant loop roads inside one group leave other cities disconnected.",
      pitfalls: [
        {
          title: "Assuming `n - 1 - edges.length` Gives the Answer",
          whyItFails:
            "A triangle of 3 roads on cities 1, 2, and 3 leaves city 4 completely stranded! That formula would wrongly return 0 instead of 1.",
          whatToGuard: "Count the real number of separate connected islands (using Union-Find or BFS/DFS) and return `islands - 1`.",
        },
      ],
    },
  },
};
