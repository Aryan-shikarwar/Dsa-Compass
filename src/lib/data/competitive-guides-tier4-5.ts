import type { CompetitiveProblemGuideSpec } from "./competitive-guides-types";

export const COMPETITIVE_GUIDES_TIER_4_5: Record<string, CompetitiveProblemGuideSpec> = {
  // LEVEL 4 (CF 1100)
  "cf-158b": {
    statement:
      "You have groups of students waiting for taxis. Each group has 1, 2, 3, or 4 students, and each taxi can hold at most 4 students. Groups can share a taxi, but no group may be split across two taxis. Find the smallest number of taxis needed to take everyone.",
    runner: {
      functionName: "minTaxis",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minTaxis(groups) {\n  // Return min 4-passenger taxis keeping each group intact\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "groups = [1,2,4,3,3]",
          expectedDisplay: "4",
          args: [[1, 2, 4, 3, 3]],
          expected: 4,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "groups = [2,3,4,4,2,1,3,1]",
          expectedDisplay: "5",
          args: [[2, 3, 4, 4, 2, 1, 3, 1]],
          expected: 5,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "groups = [1,1,1,1,1]",
          expectedDisplay: "2",
          args: [[1, 1, 1, 1, 1]],
          expected: 2,
        },
      ],
    },
    guide: {
      mentalModel:
        "Instead of trying random combinations, count how many groups of size 1, 2, 3, and 4 you have. Every group of 4 fills a taxi by itself. Each group of 3 leaves 1 empty seat that only a group of 1 can use, so pair them first. Groups of 2 fit together two per taxi. Finally, pack any leftover single group of 2 and remaining groups of 1 into the last taxis.",
      steps: [
        "Count how many groups have 1, 2, 3, and 4 students.",
        "Give every group of 4 its own taxi, and give every group of 3 its own taxi while pairing each one with a group of 1 if you have any left.",
        "Pair up groups of 2 so two groups share one taxi.",
        "If one group of 2 is still left over, put it in a new taxi and let up to two groups of 1 ride along in its empty seats.",
        "Put any remaining groups of 1 into taxis, 4 per taxi (round up if there is a remainder).",
      ],
      examples: [
        {
          level: "easy",
          title: "Small Groups Fitting Together",
          inputSummary: "[2,1,1]",
          walkthrough: "The group of 2 and both groups of 1 add up to 4 students, so everyone rides together in 1 taxi.",
          answer: "1",
        },
        {
          level: "medium",
          title: "Cannot Split a Group of Two",
          inputSummary: "[3,3,2]",
          walkthrough: "Even though 3 + 3 + 2 = 8 students, each group of 3 only has 1 empty seat left. You cannot split the group of 2 in half to fill those seats, so you need 3 separate taxis.",
          answer: "3",
        },
        {
          level: "hard",
          title: "Mix of Every Group Size",
          inputSummary: "[1,2,4,3,3]",
          walkthrough: "The group of 4 takes 1 taxi. One group of 3 shares with the group of 1 (1 taxi). The other group of 3 rides alone (1 taxi), and the group of 2 rides alone (1 taxi). That makes 4 taxis total.",
          answer: "4",
        },
      ],
    },
    edgeCases: {
      summary: "Do not just add all students together and divide by 4 (rounding up), because groups cannot be split between taxis!",
      pitfalls: [
        {
          title: "Adding Everyone Up and Dividing by Four",
          whyItFails:
            "For [3, 3, 2], the total is 8 students, which looks like 2 taxis — but there is no way to seat those three whole groups in just 2 four-seat taxis without breaking the group of 2 apart.",
          whatToGuard: "Count each group size separately and fill taxis from largest to smallest: 4s first, then 3s paired with 1s, then pairs of 2s, then the leftover 2 with up to two 1s, then remaining 1s.",
        },
      ],
    },
  },
  "cf-706b": {
    statement:
      "You are given a list of drink prices at different shops and a list of budgets for different days. For each day's budget, count how many shops sell a drink you can afford (its price is less than or equal to your budget).",
    runner: {
      functionName: "countAffordableShops",
      kind: "standard",
      comparator: "exact",
      starterCode: `function countAffordableShops(prices, queries) {\n  // For each budget q, count prices <= q\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "prices = [3,10,8,6,11], queries = [1,10,3,11]",
          expectedDisplay: "[0,4,1,5]",
          args: [
            [3, 10, 8, 6, 11],
            [1, 10, 3, 11],
          ],
          expected: [0, 4, 1, 5],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "prices = [5,5,5], queries = [4,5,6]",
          expectedDisplay: "[0,3,3]",
          args: [
            [5, 5, 5],
            [4, 5, 6],
          ],
          expected: [0, 3, 3],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "prices = [2,9,4], queries = [10,2]",
          expectedDisplay: "[3,1]",
          args: [
            [2, 9, 4],
            [10, 2],
          ],
          expected: [3, 1],
        },
      ],
    },
    guide: {
      mentalModel:
        "Checking every shop from scratch for every single day would be slow if there are many shops and days. Instead, sort the shop prices once from cheapest to most expensive. Now, for any day's budget, you just need to find where your budget stops fitting using fast halving (binary search) — every shop to the left is affordable!",
      steps: [
        "Make a sorted copy of the shop prices from lowest to highest.",
        "For each day's budget, look in the middle of the remaining price list.",
        "If that middle price is affordable (less than or equal to your budget), keep looking to the right so you don't miss equal prices or other affordable drinks.",
        "If that middle price is too expensive, look only to the left.",
        "When the search finishes, the stopping position equals the exact count of affordable shops for that day.",
      ],
      examples: [
        {
          level: "easy",
          title: "Just One Shop",
          inputSummary: "prices = [100], queries = [99,100,101]",
          walkthrough: "With budget 99 you are 1 coin short (0 shops). With budget 100 or 101 you can buy the drink (1 shop).",
          answer: "[0,1,1]",
        },
        {
          level: "medium",
          title: "Several Shops With the Same Price",
          inputSummary: "prices = [1,2,2,2,3], queries = [2]",
          walkthrough: "Three different shops sell a drink for 2 coins, and one sells it for 1 coin. With a budget of 2, all four of those shops are affordable, giving 4.",
          answer: "[4]",
        },
        {
          level: "hard",
          title: "Prices Given Out of Order",
          inputSummary: "prices = [3,10,8,6,11], queries = [1,10,3,11]",
          walkthrough: "With budget 1, no shop is cheap enough (0 shops). With budget 10, the shops priced 3, 8, 6, and 10 all fit (4 shops). With budget 3, only the shop priced 3 fits (1 shop). With budget 11, all 5 shops fit.",
          answer: "[0,4,1,5]",
        },
      ],
    },
    edgeCases: {
      summary: "When several shops match your exact budget, you must count all of them — stop after the last matching price, not at the first one.",
      pitfalls: [
        {
          title: "Stopping at the First Matching Price",
          whyItFails: "If prices are [1, 2, 2, 2, 3] and your budget is 2, stopping at the first 2 would only count 1 shop instead of all 4 affordable shops.",
          whatToGuard: "Keep moving your search to the right whenever the middle price is less than or equal to the budget.",
        },
      ],
    },
  },
  "cf-368b": {
    statement:
      "You are given a list of numbers and several starting positions (counted starting from 1, not 0). For each starting position, count how many different (unique) numbers appear from that spot all the way to the end of the list.",
    runner: {
      functionName: "countDistinctSuffixes",
      kind: "standard",
      comparator: "exact",
      starterCode: `function countDistinctSuffixes(nums, queries) {\n  // Queries are 1-based start indices; return distinct count for each suffix\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "nums = [1,2,3,4,1,2,3,4,100000,99999], queries = [1,2,3,4,5,6,7,8,9,10]",
          expectedDisplay: "[6,6,6,6,6,5,4,3,2,1]",
          args: [
            [1, 2, 3, 4, 1, 2, 3, 4, 100000, 99999],
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
          ],
          expected: [6, 6, 6, 6, 6, 5, 4, 3, 2, 1],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "nums = [5,5,5], queries = [1,3]",
          expectedDisplay: "[1,1]",
          args: [
            [5, 5, 5],
            [1, 3],
          ],
          expected: [1, 1],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "nums = [1,2,1], queries = [1,2,3]",
          expectedDisplay: "[2,2,1]",
          args: [
            [1, 2, 1],
            [1, 2, 3],
          ],
          expected: [2, 2, 1],
        },
      ],
    },
    guide: {
      mentalModel:
        "Re-reading the tail of the list for every question does a lot of repeated work. Instead, walk backward once from the last number to the first, keeping a collection of unique numbers you have seen so far. After each step, save how big that collection is — then every question can be answered instantly by looking up its saved answer.",
      steps: [
        "Create an empty list to store the answers for every position, and an empty set to track unique numbers seen so far.",
        "Walk backward from the end of the array to the start.",
        "Add the current number to your set (duplicates are ignored automatically) and save the set's size at this position.",
        "For each starting position in the questions list, subtract 1 to match 0-based array positions and return the saved count.",
      ],
      examples: [
        {
          level: "easy",
          title: "Every Number Is the Same",
          inputSummary: "nums = [5,5,5], queries = [1,3]",
          walkthrough: "Whether you start at position 1 or position 3, you only ever see the number 5 — that is 1 unique number both times.",
          answer: "[1,1]",
        },
        {
          level: "medium",
          title: "Counting Backward",
          inputSummary: "nums = [1,2,1], queries = [1,2,3]",
          walkthrough: "From the right: [1] has 1 unique number, [2, 1] has 2 unique numbers, and [1, 2, 1] still has 2 unique numbers. Saved counts: [2, 2, 1].",
          answer: "[2,2,1]",
        },
        {
          level: "hard",
          title: "Questions in Any Order",
          inputSummary: "nums = [1,1,2,3], queries = [4,2,1]",
          walkthrough: "Walking right to left saves counts [3, 3, 2, 1]. Looking up position 4 gives 1, position 2 gives 3, and position 1 gives 3 — the order of questions does not matter at all.",
          answer: "[1,3,3]",
        },
      ],
    },
    edgeCases: {
      summary: "Positions in the questions start at 1 (position 1 means the very first element at index 0).",
      pitfalls: [
        {
          title: "Recounting From Scratch for Every Question",
          whyItFails: "Scanning the rest of the list again and again for every single question becomes very slow when both the list and the number of questions are large.",
          whatToGuard: "Do one backward pass to save the unique count at every position, then just look up each answer.",
        },
      ],
    },
  },
  "cf-270a": {
    statement:
      "You are given an angle inside a corner (between 1 and 179 degrees). Decide whether you can build a regular polygon (a flat closed shape with all sides equal and all corner angles equal, like a triangle or square) whose inside corner angle matches that number.",
    runner: {
      functionName: "isRegularPolygonAngle",
      kind: "standard",
      comparator: "exact",
      starterCode: `function isRegularPolygonAngle(a) {\n  // Return true if a regular n-gon (n >= 3) has interior angle a\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "a = 30",
          expectedDisplay: "false",
          args: [30],
          expected: false,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "a = 60",
          expectedDisplay: "true",
          args: [60],
          expected: true,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "a = 90",
          expectedDisplay: "true",
          args: [90],
          expected: true,
        },
      ],
    },
    guide: {
      mentalModel:
        "Imagine walking all the way around the edges of a shape until you face the same way you started — you have made one full 360-degree turn. At each corner, if the inside angle is a, you turn outward by (180 - a) degrees. For the shape to close evenly with equal corners, that outward turn must divide evenly into 360.",
      steps: [
        "Find the outward turning angle at each corner: 180 - a.",
        "Check if 360 divides evenly by that turning angle (remainder is 0). If it does, the shape closes properly and you return true; otherwise return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Classic Triangle",
          inputSummary: "a = 60",
          walkthrough: "The outward turn is 180 - 60 = 120 degrees. Since 360 ÷ 120 = 3 exactly, it forms a 3-sided triangle.",
          answer: "true",
        },
        {
          level: "medium",
          title: "Corner Too Sharp",
          inputSummary: "a = 30",
          walkthrough: "The outward turn is 180 - 30 = 150 degrees. 360 divided by 150 leaves a remainder of 60, so no regular shape can close cleanly.",
          answer: "false",
        },
        {
          level: "hard",
          title: "Almost a Smooth Circle",
          inputSummary: "a = 179",
          walkthrough: "The outward turn is just 1 degree. Since 360 ÷ 1 = 360 exactly, a regular 360-sided polygon works!",
          answer: "true",
        },
      ],
    },
    edgeCases: {
      summary: "If someone ever passes 180 or higher, you would get 0 or a negative outward turn — make sure you only work with angles between 1 and 179.",
      pitfalls: [
        {
          title: "Dividing 180 by the Inside Angle Instead",
          whyItFails: "A regular polygon's inside angle does not need to divide into 180 (for example, a pentagon has 108-degree corners, which do not divide 180). It is the outward turn (180 - a) that must divide into 360.",
          whatToGuard: "Always compute the outward turn (180 - a) and check whether 360 % (180 - a) === 0.",
        },
      ],
    },
  },
  "cf-456a": {
    statement:
      "You are given a list of laptops, where each laptop has a price and a quality score. Check if there is at least one pair of laptops where one is strictly cheaper than the other AND also has strictly higher quality.",
    runner: {
      functionName: "hasCheaperBetterLaptop",
      kind: "standard",
      comparator: "exact",
      starterCode: `function hasCheaperBetterLaptop(laptops) {\n  // Return true if any pair has price_i < price_j and quality_i > quality_j\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "laptops = [[1,2],[2,1]]",
          expectedDisplay: "true",
          args: [
            [
              [1, 2],
              [2, 1],
            ],
          ],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "laptops = [[1,1],[2,2],[3,3]]",
          expectedDisplay: "false",
          args: [
            [
              [1, 1],
              [2, 2],
              [3, 3],
            ],
          ],
          expected: false,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "laptops = [[5,4],[2,8],[3,1]]",
          expectedDisplay: "true",
          args: [
            [
              [5, 4],
              [2, 8],
              [3, 1],
            ],
          ],
          expected: true,
        },
      ],
    },
    guide: {
      mentalModel:
        "If you line the laptops up from cheapest to most expensive, quality should never go down as prices go up. Keep track of the best quality you have already seen at strictly lower prices. The moment you reach a more expensive laptop whose quality is worse than that earlier best, you have found your answer!",
      steps: [
        "Sort a copy of the laptops from cheapest to most expensive. If two laptops have the same price, put the lower quality one first.",
        "Walk through the sorted list while remembering the highest quality seen so far from strictly cheaper laptops.",
        "If the current laptop has a lower quality than the best quality from a cheaper laptop, return true right away.",
        "Update your best quality once you move past any tied price group; if you finish the whole list with no drop, return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Cheaper Laptop Is Clearly Better",
          inputSummary: "[[1,2],[2,1]]",
          walkthrough: "The laptop priced at 1 has quality 2, while the pricier laptop at 2 only has quality 1. That is a cheaper-and-better pair, so return true.",
          answer: "true",
        },
        {
          level: "medium",
          title: "Same Price Does Not Count",
          inputSummary: "[[2,5],[2,1]]",
          walkthrough: "Both laptops cost 2. Neither one is strictly cheaper than the other, so this pair does not satisfy the rule — return false.",
          answer: "false",
        },
        {
          level: "hard",
          title: "Quality Never Drops With Price",
          inputSummary: "[[1,10],[5,10],[6,12]]",
          walkthrough: "As price goes up (1, 5, 6), quality only stays the same or improves (10, 10, 12). No cheaper laptop beats a pricier one, so return false.",
          answer: "false",
        },
      ],
    },
    edgeCases: {
      summary: "Two laptops that cost the exact same amount never count — one must be strictly cheaper than the other.",
      pitfalls: [
        {
          title: "Comparing Every Laptop Against Every Other Laptop",
          whyItFails: "Checking all possible pairs takes way too long when there are thousands of laptops. Sorting by price lets you check everything in a single quick walk.",
          whatToGuard: "Sort by price first, and keep track of the highest quality seen only among laptops with a strictly smaller price.",
        },
      ],
    },
  },
  "cf-519b": {
    statement:
      "You start with a list of error codes (which may include duplicates). Then one error is fixed and removed, giving a second list in a possibly shuffled order. Then a second error is fixed and removed, giving a third shuffled list. Find which error code was removed first and which was removed second.",
    runner: {
      functionName: "findTwoFixedErrors",
      kind: "standard",
      comparator: "exact",
      starterCode: `function findTwoFixedErrors(a, b, c) {\n  // Return [errorRemovedFromA, errorRemovedFromB]\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "a=[1,5,8,123,7], b=[123,7,5,1], c=[5,1,7]",
          expectedDisplay: "[8,123]",
          args: [
            [1, 5, 8, 123, 7],
            [123, 7, 5, 1],
            [5, 1, 7],
          ],
          expected: [8, 123],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "a=[1,4,3,3,5,7], b=[3,7,5,4,3], c=[4,3,7,5]",
          expectedDisplay: "[1,3]",
          args: [
            [1, 4, 3, 3, 5, 7],
            [3, 7, 5, 4, 3],
            [4, 3, 7, 5],
          ],
          expected: [1, 3],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "a=[2,2,2], b=[2,2], c=[2]",
          expectedDisplay: "[2,2]",
          args: [[2, 2, 2], [2, 2], [2]],
          expected: [2, 2],
        },
      ],
    },
    guide: {
      mentalModel:
        "Shuffling a list does not change its total sum! So when one number disappears from list a to make list b, the difference between their totals is the exact missing number. Do the same subtraction between list b and list c to find the second missing number.",
      steps: [
        "Add up all numbers in list a, list b, and list c.",
        "Subtract the total of b from the total of a to get the first fixed error.",
        "Subtract the total of c from the total of b to get the second fixed error.",
        "Return both answers in a two-item list [firstFixed, secondFixed].",
      ],
      examples: [
        {
          level: "easy",
          title: "All Codes Are Identical",
          inputSummary: "a=[2,2,2], b=[2,2], c=[2]",
          walkthrough: "The sums are 6, 4, and 2. Subtracting gives 6 - 4 = 2 (first removed) and 4 - 2 = 2 (second removed).",
          answer: "[2,2]",
        },
        {
          level: "medium",
          title: "Lists Are Shuffled",
          inputSummary: "a=[1,5,8,123,7], b=[123,7,5,1], c=[5,1,7]",
          walkthrough: "Even though the order changed, the sums are 144, 136, and 13. So 144 - 136 = 8 and 136 - 13 = 123.",
          answer: "[8,123]",
        },
        {
          level: "hard",
          title: "Removing a Duplicate Code",
          inputSummary: "a=[1,4,3,3,5,7], b=[3,7,5,4,3], c=[4,3,7,5]",
          walkthrough: "Sum of a is 23, b is 22, and c is 19. Even though the number 3 appeared twice, the sums catch everything: 23 - 22 = 1 and 22 - 19 = 3.",
          answer: "[1,3]",
        },
      ],
    },
    edgeCases: {
      summary: "Do not put the lists into sets to compare them — sets erase duplicate error codes, so removing one copy of a repeated code would go unnoticed.",
      pitfalls: [
        {
          title: "Using Sets When Numbers Can Repeat",
          whyItFails:
            "If error code 3 appears twice in list b and once in list c, both sets still contain 3 — so you would miss that a 3 was removed.",
          whatToGuard: "Compare the total sums of the lists (or pair off every number using XOR), which keeps track of duplicate copies properly.",
        },
      ],
    },
  },
  "cf-467b": {
    statement:
      "Each player's army is written as a number whose binary form (1s and 0s) shows which unit types they own. Given a limit k, a list of other players' armies, and Fedor's army, count how many players can become Fedor's friend — meaning their binary army differs from Fedor's in at most k positions.",
    runner: {
      functionName: "countCompatibleFriends",
      kind: "standard",
      comparator: "exact",
      starterCode: `function countCompatibleFriends(k, armies, fedor) {\n  // Count armies differing from fedor in <= k bits\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "k = 1, armies = [8,5,111], fedor = 17",
          expectedDisplay: "0",
          args: [1, [8, 5, 111], 17],
          expected: 0,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "k = 3, armies = [1,2,3], fedor = 4",
          expectedDisplay: "3",
          args: [3, [1, 2, 3], 4],
          expected: 3,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "k = 0, armies = [7,7,5], fedor = 7",
          expectedDisplay: "2",
          args: [0, [7, 7, 5], 7],
          expected: 2,
        },
      ],
    },
    guide: {
      mentalModel:
        "Think of each player's army as a row of on/off switches (1s and 0s). To see which switches disagree with Fedor's, combine the two numbers with XOR (the ^ operator): it lights up a 1 wherever the two rows are different and a 0 wherever they match. Then just count how many 1s are lit up.",
      steps: [
        "For each other player's army, compute the difference number using XOR (army ^ fedor). Each 1 in this result marks a position where the two armies differ.",
        "Count how many 1s appear in that difference number (for example, repeatedly check the last bit or turn off the rightmost 1 using diff = diff & (diff - 1)).",
        "If that count is less than or equal to k, add 1 to your friend count.",
      ],
      examples: [
        {
          level: "easy",
          title: "Only Exact Matches Allowed",
          inputSummary: "k=0, armies=[7,7,5], fedor=7",
          walkthrough: "With k = 0, no differences are allowed. Only the two armies equal to 7 match Fedor identically, giving 2 friends.",
          answer: "2",
        },
        {
          level: "medium",
          title: "Every Army Is Close Enough",
          inputSummary: "k=3, armies=[1,2,3], fedor=4",
          walkthrough: "In binary, Fedor is 100. Army 1 (001) differs in 2 spots, army 2 (010) differs in 2 spots, and army 3 (011) differs in 3 spots. All three are within the limit of 3.",
          answer: "3",
        },
        {
          level: "hard",
          title: "None Are Close Enough",
          inputSummary: "k=1, armies=[8,5,111], fedor=17",
          walkthrough: "When written in binary and compared with 17 (10001), every single other army differs in more than 1 switch position, so 0 players qualify.",
          answer: "0",
        },
      ],
    },
    edgeCases: {
      summary: "An army identical to Fedor's has 0 differing positions, so it always qualifies since k is never negative.",
      pitfalls: [
        {
          title: "Subtracting the Numbers Instead of Comparing Binary Digits",
          whyItFails: "Two numbers can be numerically close (like 7 and 8) while differing in many binary positions (0111 vs 1000 differ in 4 spots, not 1).",
          whatToGuard: "Use XOR (army ^ fedor) and count the 1s in the binary result.",
        },
      ],
    },
  },
  "cf-1327a": {
    statement:
      "Given two positive whole numbers n and k, decide whether you can write n as the sum of exactly k different (no repeats) positive odd numbers.",
    runner: {
      functionName: "canRepresentOddSum",
      kind: "standard",
      comparator: "exact",
      starterCode: `function canRepresentOddSum(n, k) {\n  // Return true if n is a sum of k distinct positive odd integers\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 3, k = 1",
          expectedDisplay: "true",
          args: [3, 1],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 4, k = 2",
          expectedDisplay: "true",
          args: [4, 2],
          expected: true,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 10, k = 3",
          expectedDisplay: "false",
          args: [10, 3],
          expected: false,
        },
      ],
    },
    guide: {
      mentalModel:
        "Two simple facts decide everything. First, the smallest possible sum of k different positive odd numbers is 1 + 3 + 5 + ... up to the k-th odd number, which always equals k × k — so n must be at least k × k. Second, adding k odd numbers gives an odd total if k is odd, and an even total if k is even — so n and k must share the same even/odd status. If both facts hold, you can always bump the largest odd number upward by 2s to reach n!",
      steps: [
        "Check if n is at least k * k. If n is smaller, return false.",
        "Check if n and k are either both even or both odd (same remainder when divided by 2).",
        "Return true only when both checks pass.",
      ],
      examples: [
        {
          level: "easy",
          title: "Exact Smallest Possible Sum",
          inputSummary: "n = 4, k = 2",
          walkthrough: "1 + 3 = 4 uses 2 different odd numbers. Here n is at least 2 × 2 = 4, and both 4 and 2 are even, so return true.",
          answer: "true",
        },
        {
          level: "medium",
          title: "Even and Odd Do Not Match",
          inputSummary: "n = 10, k = 3",
          walkthrough: "Any 3 odd numbers added together always give an odd total, so they can never add up to the even number 10.",
          answer: "false",
        },
        {
          level: "hard",
          title: "Too Small to Avoid Repeats",
          inputSummary: "n = 7, k = 3",
          walkthrough: "Both 7 and 3 are odd, which looks promising — but the smallest sum of 3 different odd numbers is 1 + 3 + 5 = 9, and 7 is too small.",
          answer: "false",
        },
      ],
    },
    edgeCases: {
      summary: "Both rules must hold at the same time: n must be at least k × k, AND n and k must both be even or both be odd.",
      pitfalls: [
        {
          title: "Forgetting the Minimum Sum Rule",
          whyItFails: "If you only check even/odd matching, you would mistakenly say true for n = 7, k = 3 — which only works if you cheat and repeat a number (1 + 1 + 5).",
          whatToGuard: "Always check n >= k * k alongside (n % 2) === (k % 2).",
        },
      ],
    },
  },
  "cf-1490c": {
    statement:
      "Given a positive whole number x, check whether you can pick two positive whole numbers a and b (both at least 1, and they are allowed to be equal) whose cubes add up to x — meaning a × a × a + b × b × b = x.",
    runner: {
      functionName: "isSumOfTwoCubes",
      kind: "standard",
      comparator: "exact",
      starterCode: `function isSumOfTwoCubes(x) {\n  // Return true if positive integers a, b >= 1 exist with a^3 + b^3 === x\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "x = 1",
          expectedDisplay: "false",
          args: [1],
          expected: false,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "x = 2",
          expectedDisplay: "true",
          args: [2],
          expected: true,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "x = 35",
          expectedDisplay: "true",
          args: [35],
          expected: true,
        },
      ],
    },
    guide: {
      mentalModel:
        "Cubes grow super fast! Even when x is huge, the cube root of x is small (at most 10,000 when x is up to a trillion). Place one pointer at the smallest base (1) and another at the largest possible base (around the cube root of x), then walk them toward each other like searching a sorted list for a pair that hits your target sum.",
      steps: [
        "Start a left number at 1 and a right number at the rounded-down cube root of x (plus 1 just to be safe against rounding).",
        "While left is less than or equal to right, compute left³ + right³.",
        "If that sum equals x, return true right away.",
        "If the sum is too small, increase left by 1; if it is too big, decrease right by 1.",
        "If the two pointers cross without finding a match, return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Zero Is Not Allowed",
          inputSummary: "x = 1",
          walkthrough: "Since both numbers must be at least 1, the smallest sum you can make is 1³ + 1³ = 2. You cannot reach 1, so return false.",
          answer: "false",
        },
        {
          level: "medium",
          title: "Two Different Cubes",
          inputSummary: "x = 35",
          walkthrough: "2³ is 8 and 3³ is 27. Adding them gives 8 + 27 = 35, so return true.",
          answer: "true",
        },
        {
          level: "hard",
          title: "Using the Same Number Twice",
          inputSummary: "x = 16",
          walkthrough: "2³ + 2³ = 8 + 8 = 16. Because the problem allows a and b to be the same number, keeping the loop going when left equals right finds this match.",
          answer: "true",
        },
      ],
    },
    edgeCases: {
      summary: "Both numbers must be at least 1 (zero is forbidden), and the two numbers are allowed to be equal.",
      pitfalls: [
        {
          title: "Allowing Zero or Forbidding Equal Numbers",
          whyItFails: "Starting at 0 wrongly accepts numbers like 1 (0³ + 1³) or 8 (0³ + 2³). Stopping early when left equals right misses valid answers like 2 (1³ + 1³) and 16 (2³ + 2³).",
          whatToGuard: "Start left at 1 and keep checking while left <= right.",
        },
      ],
    },
  },
  "cf-1669f": {
    statement:
      "A row of candies sits on a table, each with a weight. Alice starts eating from the left end and Bob starts eating from the right end, one candy at a time in order, and they can never eat the same candy. Find the maximum total number of candies they can eat together so that Alice's total weight equals Bob's total weight.",
    runner: {
      functionName: "maxEqualWeightCandies",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxEqualWeightCandies(weights) {\n  // Max candies eaten by Alice (prefix) + Bob (suffix) with equal total weight\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "weights = [10,20,10]",
          expectedDisplay: "2",
          args: [[10, 20, 10]],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "weights = [2,1,4,2,4,1]",
          expectedDisplay: "6",
          args: [[2, 1, 4, 2, 4, 1]],
          expected: 6,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "weights = [7,3]",
          expectedDisplay: "0",
          args: [[7, 3]],
          expected: 0,
        },
      ],
    },
    guide: {
      mentalModel:
        "Picture Alice walking in from the left end and Bob walking in from the right end. Whoever currently has eaten less weight takes the next candy on their side to try to catch up! Whenever their weights match exactly, write down how many total candies they have eaten so far — the last match before they meet in the middle will be the biggest.",
      steps: [
        "Set Alice's pointer at the first candy (0) and Bob's pointer at the last candy (length - 1), with both running weight totals at 0 and best answer at 0.",
        "Keep going while Alice's pointer has not passed Bob's pointer (left <= right).",
        "If Alice's total weight is less than or equal to Bob's, Alice eats her current candy and moves right by 1. Otherwise, Bob eats his current candy and moves left by 1.",
        "After that single candy is eaten, check if both totals are equal — if so, save the total number of candies eaten so far.",
      ],
      examples: [
        {
          level: "easy",
          title: "Only One Candy",
          inputSummary: "[100]",
          walkthrough: "Only one person could eat that single candy, leaving the other with weight 0. Their weights only match when neither eats anything, so the answer is 0.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Matching Ends",
          inputSummary: "[10,20,10]",
          walkthrough: "Alice takes 10 from the left and Bob takes 10 from the right. Their weights match at 10 each, and the middle candy stays untouched, giving 2 candies.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Eating the Entire Row",
          inputSummary: "[2,1,4,2,4,1]",
          walkthrough: "Alice eats [2, 1, 4] from the left (weight 7) and Bob eats [1, 4, 2] from the right (weight 7). Together they finish all 6 candies evenly!",
          answer: "6",
        },
      ],
    },
    edgeCases: {
      summary: "Take only one candy per step so Alice and Bob never accidentally both claim the very last middle candy.",
      pitfalls: [
        {
          title: "Letting Both People Eat the Same Middle Candy",
          whyItFails:
            "If you advance both pointers at the same time when they are pointing at the exact same candy, you count that candy twice — once for Alice and once for Bob.",
          whatToGuard: "Use an if/else so only one person eats one candy during each step of the loop.",
        },
      ],
    },
  },
  // LEVEL 5 (CF 1200)
  "cf-492b": {
    statement:
      "A straight street runs from position 0 to position l, with lanterns placed at several spots along the street. Every lantern shines a distance d to its left and d to its right. Find the smallest shining distance d so that the entire street from 0 to l is lit up.",
    runner: {
      functionName: "minLanternRadius",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minLanternRadius(l, positions) {\n  // Minimum radius d so lanterns cover [0, l] completely\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "l = 15, positions = [15,5,3,7,9,14,0]",
          expectedDisplay: "2.5",
          args: [15, [15, 5, 3, 7, 9, 14, 0]],
          expected: 2.5,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "l = 5, positions = [2,5]",
          expectedDisplay: "2",
          args: [5, [2, 5]],
          expected: 2,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "l = 10, positions = [5]",
          expectedDisplay: "5",
          args: [10, [5]],
          expected: 5,
        },
      ],
    },
    guide: {
      mentalModel:
        "Two neighboring lanterns can meet in the middle to cover the dark gap between them, so each lantern only needs to reach half of that gap. However, the very start of the street (0) and the very end (l) have no lantern past them to help — so the nearest lantern has to reach the entire distance to the edge by itself.",
      steps: [
        "Sort the lantern positions from left to right (smallest to largest).",
        "Measure the two street-end distances: from 0 to the first lantern, and from the last lantern to l. Keep the bigger one as your starting answer.",
        "Walk through every pair of neighboring lanterns and compute half the distance between them.",
        "Update your answer whenever a half-gap is bigger than what you currently have.",
      ],
      examples: [
        {
          level: "easy",
          title: "One Lantern Right in the Middle",
          inputSummary: "l = 10, positions = [5]",
          walkthrough: "The lantern sits at 5, which is distance 5 from both end 0 and end 10. A shining distance of 5 lights the whole street.",
          answer: "5",
        },
        {
          level: "medium",
          title: "Far From the Start of the Street",
          inputSummary: "l = 10, positions = [8]",
          walkthrough: "There is nothing at position 0 to help meet halfway, so the lantern at 8 must shine the full distance 8 to reach the start of the street.",
          answer: "8",
        },
        {
          level: "hard",
          title: "Biggest Gap Is Between Two Lanterns",
          inputSummary: "l = 15, positions = [0,3,5,7,9,14,15]",
          walkthrough: "Both ends are already covered by lanterns at 0 and 15. The widest gap between neighbors is from 9 to 14 (width 5), and those two lanterns meet in the middle at distance 2.5.",
          answer: "2.5",
        },
      ],
    },
    edgeCases: {
      summary:
        "Never divide the two end-of-street distances by 2 — only gaps between two lanterns can be split in half.",
      pitfalls: [
        {
          title: "Splitting the Street-End Distances in Half",
          whyItFails: "If there is no lantern at position 0 or position l, a single lantern must light the entire edge gap alone without any helper.",
          whatToGuard: "Keep the full distance from 0 to the first lantern and from the last lantern to l, and only halve the gaps between adjacent lanterns.",
        },
      ],
    },
  },
  "cf-466a": {
    statement:
      "Ann needs to take n subway rides. A single-ride ticket costs a rubles, while a bundle ticket covering m rides costs b rubles (and it is totally fine if she has unused rides left on a bundle). Find the cheapest total cost for at least n rides.",
    runner: {
      functionName: "minSubwayCost",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minSubwayCost(n, m, a, b) {\n  // Minimum cost for >= n rides using single (a) and m-ride (b) tickets\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 6, m = 2, a = 1, b = 2",
          expectedDisplay: "6",
          args: [6, 2, 1, 2],
          expected: 6,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 5, m = 2, a = 2, b = 3",
          expectedDisplay: "8",
          args: [5, 2, 2, 3],
          expected: 8,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 3, m = 5, a = 2, b = 4",
          expectedDisplay: "4",
          args: [3, 5, 2, 4],
          expected: 4,
        },
      ],
    },
    guide: {
      mentalModel:
        "There are only three sensible ways to buy tickets: buy all single rides, buy as many full bundles as fit and pay for leftover rides with singles, or buy one extra bundle to cover the leftovers even if a few rides go to waste. Just calculate all three prices and pick the lowest.",
      steps: [
        "Option 1 (all singles): multiply n by a.",
        "Option 2 (full bundles plus leftover singles): buy floor(n / m) bundles at price b, and cover the remaining (n % m) rides with singles at price a.",
        "Option 3 (round up to bundles only): buy ceil(n / m) bundles at price b.",
        "Return whichever of the three totals is smallest.",
      ],
      examples: [
        {
          level: "easy",
          title: "Wasting Extra Bundle Rides Is Cheaper",
          inputSummary: "n = 3, m = 5, a = 2, b = 4",
          walkthrough: "Three single tickets would cost 6, while one 5-ride bundle costs only 4. Even with 2 leftover rides, the bundle wins at 4.",
          answer: "4",
        },
        {
          level: "medium",
          title: "Singles Are the Better Deal",
          inputSummary: "n = 7, m = 3, a = 1, b = 5",
          walkthrough: "A 3-ride bundle costs 5, which is more than buying 3 single tickets (3). Buying 7 single tickets for 7 is cheapest.",
          answer: "7",
        },
        {
          level: "hard",
          title: "Best Mix of Bundles and Singles",
          inputSummary: "n = 5, m = 2, a = 2, b = 3",
          walkthrough: "Two bundles give 4 rides for 6, and 1 single covers the last ride for 2 — total 8. That beats 3 bundles (9) and 5 singles (10).",
          answer: "8",
        },
      ],
    },
    edgeCases: {
      summary: "Buying more rides than you need with an extra bundle is completely allowed — and often saves money!",
      pitfalls: [
        {
          title: "Forgetting the Extra Bundle Option",
          whyItFails: "If the leftover single tickets cost more than one whole bundle, buying one extra bundle is cheaper even if some rides go unused.",
          whatToGuard: "Always include the rounded-up bundle cost (Math.ceil(n / m) * b) when comparing your options.",
        },
      ],
    },
  },
  "cf-1352c": {
    statement:
      "Given two whole numbers n (at least 2) and k (at least 1), list out all positive whole numbers that are NOT divisible by n (1, 2, ... skipping multiples of n) and find the k-th number on that list.",
    runner: {
      functionName: "kthNotDivisibleByN",
      kind: "standard",
      comparator: "exact",
      starterCode: `function kthNotDivisibleByN(n, k) {\n  // Return k-th positive integer not divisible by n\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 3, k = 7",
          expectedDisplay: "10",
          args: [3, 7],
          expected: 10,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 4, k = 12",
          expectedDisplay: "15",
          args: [4, 12],
          expected: 15,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 2, k = 1000000000",
          expectedDisplay: "1999999999",
          args: [2, 1000000000],
          expected: 1999999999,
        },
      ],
    },
    guide: {
      mentalModel:
        "Counting one by one would take forever when k is up to a billion. Instead, notice the repeating pattern: in every group of n numbers, exactly 1 number is skipped (the multiple of n) and (n - 1) numbers are kept. Just figure out how many skipped multiples sit before the k-th kept number, and add that count to k!",
      steps: [
        "Calculate how many multiples of n were skipped before reaching the k-th valid number using Math.floor((k - 1) / (n - 1)).",
        "Add that number of skipped multiples to k and return the result.",
      ],
      examples: [
        {
          level: "easy",
          title: "Before the First Skipped Number",
          inputSummary: "n = 5, k = 4",
          walkthrough: "The valid numbers start 1, 2, 3, 4 (5 is the first one skipped). Since k = 4 falls before any skip, floor(3 / 4) = 0 skips, so the answer is 4.",
          answer: "4",
        },
        {
          level: "medium",
          title: "After Several Skipped Multiples",
          inputSummary: "n = 3, k = 7",
          walkthrough: "Skipping multiples of 3 gives 1, 2, 4, 5, 7, 8, 10. With the formula, floor(6 / 2) = 3 skipped numbers (3, 6, 9), so 7 + 3 = 10.",
          answer: "10",
        },
        {
          level: "hard",
          title: "The Billionth Odd Number",
          inputSummary: "n = 2, k = 1000000000",
          walkthrough: "Every other number is skipped, so right before the billionth odd number there are 999,999,999 even numbers skipped. Adding gives 1,999,999,999 in a single instant calculation.",
          answer: "1999999999",
        },
      ],
    },
    edgeCases: {
      summary: "Use the direct formula instead of counting up in a loop, because the answer can be close to 2 billion.",
      pitfalls: [
        {
          title: "Forgetting to Subtract 1 From k Before Dividing",
          whyItFails: "When k divides evenly by (n - 1), dividing k directly counts one extra skipped multiple that actually comes AFTER the answer, landing you right on a forbidden multiple of n.",
          whatToGuard: "Always use (k - 1) on top: k + Math.floor((k - 1) / (n - 1)).",
        },
      ],
    },
  },
  "cf-327a": {
    statement:
      "You are given a list made of only 0s and 1s. You must pick one non-empty connected stretch of the list and flip every item inside it exactly once (0 becomes 1, and 1 becomes 0). Find the largest total number of 1s you can end up with.",
    runner: {
      functionName: "maxOnesAfterOneFlip",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxOnesAfterOneFlip(bits) {\n  // Exactly one non-empty subarray flip; return max count of 1s\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "bits = [1,0,0,1,0]",
          expectedDisplay: "4",
          args: [[1, 0, 0, 1, 0]],
          expected: 4,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "bits = [1,0,0,1]",
          expectedDisplay: "4",
          args: [[1, 0, 0, 1]],
          expected: 4,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "bits = [1,1,1]",
          expectedDisplay: "2",
          args: [[1, 1, 1]],
          expected: 2,
        },
      ],
    },
    guide: {
      mentalModel:
        "Think about what flipping does to your score of 1s: flipping a 0 gives you +1 extra one, while flipping a 1 costs you -1 one. So picking the best stretch to flip is just finding the connected stretch with the biggest total gain (a classic running-sum scan called Kadane's algorithm), and adding that best gain to the number of 1s you started with.",
      steps: [
        "Count how many 1s are already in the list.",
        "Convert each element mentally into its flip score: +1 if it is a 0, and -1 if it is a 1.",
        "Walk through the list starting from the first item, tracking the best score ending at the current spot (either start fresh here or extend the previous stretch) and the overall best score seen so far.",
        "Add that best overall gain to your starting count of 1s.",
      ],
      examples: [
        {
          level: "easy",
          title: "Forced to Flip When Everything Is Already 1",
          inputSummary: "[1,1,1]",
          walkthrough: "You are not allowed to skip the move. Flipping even one item loses 1 point (-1 gain), so the best you can finish with is 3 - 1 = 2 ones.",
          answer: "2",
        },
        {
          level: "medium",
          title: "Flipping a Pair of Zeros",
          inputSummary: "[1,0,0,1]",
          walkthrough: "Flipping the middle [0, 0] turns both into 1s for a +2 gain, bringing the total from 2 ones up to 4 ones.",
          answer: "4",
        },
        {
          level: "hard",
          title: "Flipping Across a Single One to Grab More Zeros",
          inputSummary: "[1,0,0,1,0]",
          walkthrough: "The flip scores are [-1, +1, +1, -1, +1]. Flipping [0, 0, 1, 0] gives +1 + 1 - 1 + 1 = +2 gain. Added to the 2 starting ones, that makes 4 ones.",
          answer: "4",
        },
      ],
    },
    edgeCases: {
      summary: "You MUST flip at least one item — so do not start your best gain at 0, because a forced flip can reduce your total.",
      pitfalls: [
        {
          title: "Allowing a 'Flip Nothing' Move of Gain 0",
          whyItFails: "On an all-1s list like [1, 1, 1], starting bestGain at 0 would wrongly return 3 instead of forcing you to flip one item down to 2.",
          whatToGuard: "Start both your current stretch score and your best gain from the very first element's flip score.",
        },
      ],
    },
  },
  "cf-474b": {
    statement:
      "Worms are numbered 1, 2, 3, and so on, and placed into piles one after another. You are given the size of each pile and a list of worm numbers to look up. For each worm number, tell which pile (counted starting from 1) holds that worm.",
    runner: {
      functionName: "locateWormPiles",
      kind: "standard",
      comparator: "exact",
      starterCode: `function locateWormPiles(pileSizes, wormLabels) {\n  // Return 1-based pile number for each worm label query\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "pileSizes = [2,7,3,4,9], wormLabels = [1,25,11]",
          expectedDisplay: "[1,5,3]",
          args: [
            [2, 7, 3, 4, 9],
            [1, 25, 11],
          ],
          expected: [1, 5, 3],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "pileSizes = [5,5,5], wormLabels = [5,6,15]",
          expectedDisplay: "[1,2,3]",
          args: [
            [5, 5, 5],
            [5, 6, 15],
          ],
          expected: [1, 2, 3],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "pileSizes = [10], wormLabels = [1,5,10]",
          expectedDisplay: "[1,1,1]",
          args: [[10], [1, 5, 10]],
          expected: [1, 1, 1],
        },
      ],
    },
    guide: {
      mentalModel:
        "Keep a running total of how many worms are in the piles so far — that tells you the last worm number in each pile. Because those ending numbers only go up, you can use fast halving (binary search) to find the very first pile whose ending number is big enough to hold the worm you are looking for.",
      steps: [
        "Walk through the pile sizes and build a list of running totals (each entry is the last worm number in that pile).",
        "For each worm number query, binary search for the first running total that is greater than or equal to the worm number.",
        "Add 1 to that found array position so the pile number starts counting from 1.",
      ],
      examples: [
        {
          level: "easy",
          title: "Just One Pile",
          inputSummary: "pileSizes = [10], queries = [1,5,10]",
          walkthrough: "The single pile holds worms 1 through 10, so every query lands in pile 1.",
          answer: "[1,1,1]",
        },
        {
          level: "medium",
          title: "Worms Right on Pile Borders",
          inputSummary: "pileSizes = [5,5,5], queries = [5,6,15]",
          walkthrough: "Running totals are [5, 10, 15]. Worm 5 is the last worm in pile 1, worm 6 starts pile 2, and worm 15 is the last worm in pile 3.",
          answer: "[1,2,3]",
        },
        {
          level: "hard",
          title: "Uneven Pile Sizes",
          inputSummary: "[2,7,3,4,9], [1,25,11]",
          walkthrough: "Running totals are [2, 9, 12, 16, 25]. Worm 1 fits in pile 1 (up to 2). Worm 25 fits in pile 5 (up to 25). Worm 11 is past 9 and within 12, so it is in pile 3.",
          answer: "[1,5,3]",
        },
      ],
    },
    edgeCases: {
      summary: "If a worm number equals a pile's exact ending number, it belongs inside that pile — so check for greater-than-or-equal, not strictly greater.",
      pitfalls: [
        {
          title: "Being Off by One With Pile Numbers",
          whyItFails: "Array positions start at 0, while pile numbers in the answer start at 1. Returning the raw search position gives every answer 1 too low.",
          whatToGuard: "Always return foundIndex + 1.",
        },
      ],
    },
  },
  "cf-1343c": {
    statement:
      "You are given a non-empty list of positive and negative numbers (no zeros). Pick a subsequence (keeping original order, allowed to skip numbers) that is as long as possible where the signs strictly switch back and forth (+, -, +, - or -, +, -, +). Among all such longest picks, return the largest possible sum.",
    runner: {
      functionName: "maxAlternatingSubsequenceSum",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxAlternatingSubsequenceSum(nums) {\n  // Max sum among maximum-length sign-alternating subsequences\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "nums = [1,2,3,-1,-2]",
          expectedDisplay: "2",
          args: [[1, 2, 3, -1, -2]],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "nums = [-1,-2,-1,-3]",
          expectedDisplay: "-1",
          args: [[-1, -2, -1, -3]],
          expected: -1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "nums = [-2,8,3,8,-4,-15,5,-2,-3,1]",
          expectedDisplay: "6",
          args: [[-2, 8, 3, 8, -4, -15, 5, -2, -3, 1]],
          expected: 6,
        },
      ],
    },
    guide: {
      mentalModel:
        "Break the list into groups of back-to-back numbers that share the same sign (a stretch of positives, then a stretch of negatives, and so on). To make your alternating pick as long as possible, you must take exactly one number from every single group! And to make the sum as big as possible, simply pick the largest number inside each group (even in negative groups, where -1 is bigger than -5).",
      steps: [
        "Start your running total at 0, and remember the current group's best number as the first element of the list.",
        "Walk through the rest of the list one number at a time.",
        "If the new number has the same sign as your current group, keep whichever is larger between it and the group's current best.",
        "If the sign flips, add the finished group's best number to your running total, and start a fresh group with the new number as its best.",
        "After the loop ends, add the final group's best number to the total and return it.",
      ],
      examples: [
        {
          level: "easy",
          title: "All Negative Numbers",
          inputSummary: "[-1,-2,-1,-3]",
          walkthrough: "There is only one group of negatives, so the longest alternating pick has length 1. The largest (least negative) choice is -1.",
          answer: "-1",
        },
        {
          level: "medium",
          title: "One Positive Group and One Negative Group",
          inputSummary: "[1,2,3,-1,-2]",
          walkthrough: "Take the biggest positive (3) and the biggest negative (-1). Adding them gives 3 + (-1) = 2.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Many Back-and-Forth Groups",
          inputSummary: "[-2,8,3,8,-4,-15,5,-2,-3,1]",
          walkthrough: "The six same-sign groups are [-2], [8, 3, 8], [-4, -15], [5], [-2, -3], and [1]. Picking the largest from each gives -2, 8, -4, 5, -2, and 1 — summing to 6.",
          answer: "6",
        },
      ],
    },
    edgeCases: {
      summary: "Longest length comes first! You must include one pick from every negative group too, even though it lowers the sum.",
      pitfalls: [
        {
          title: "Skipping Negative Numbers to Get a Higher Sum",
          whyItFails:
            "Leaving out a negative group shortens the alternating pick, breaking the rule that it must be as long as possible.",
          whatToGuard: "Add the maximum value from EVERY same-sign group, both positive and negative.",
        },
      ],
    },
  },
  "cf-1363a": {
    statement:
      "You are given a list of whole numbers and a target count x. Decide whether you can choose exactly x numbers from the list so that their sum is odd.",
    runner: {
      functionName: "canSelectOddSumSubset",
      kind: "standard",
      comparator: "exact",
      starterCode: `function canSelectOddSumSubset(x, nums) {\n  // Return true if any x elements sum to an odd number\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "x = 1, nums = [999]",
          expectedDisplay: "true",
          args: [1, [999]],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "x = 1, nums = [1000]",
          expectedDisplay: "false",
          args: [1, [1000]],
          expected: false,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "x = 2, nums = [51,50]",
          expectedDisplay: "true",
          args: [2, [51, 50]],
          expected: true,
        },
      ],
    },
    guide: {
      mentalModel:
        "Even numbers never change whether a sum is odd or even — only odd numbers do! To get an odd total, you must pick an odd number of odd items (1 odd, or 3 odds, or 5 odds, and so on) and fill any leftover slots out of x with even items. Just try each valid odd count and see if you have enough even numbers left to finish the pick.",
      steps: [
        "Count how many odd numbers and how many even numbers are in the list.",
        "Try picking oddCountChosen = 1, then 3, then 5, ... while it does not exceed the available odd numbers or x.",
        "For each try, check if the remaining slots (x - oddCountChosen) can be filled using the even numbers you have. If yes, return true.",
        "If none of those odd choices work, return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Only Even Numbers Available",
          inputSummary: "x = 1, nums = [1000]",
          walkthrough: "With zero odd numbers, any sum you make is always even, so return false.",
          answer: "false",
        },
        {
          level: "medium",
          title: "Only Odd Numbers, Forced to Pick Two",
          inputSummary: "x = 2, nums = [1,3,5]",
          walkthrough: "Picking 2 odd numbers always adds up to an even total (like 1 + 3 = 4), and there are no even numbers to mix in, so return false.",
          answer: "false",
        },
        {
          level: "hard",
          title: "Mixing One Odd With Two Evens",
          inputSummary: "x = 3, nums = [1,2,4,6]",
          walkthrough: "Pick 1 odd number (1) and fill the other 2 spots with even numbers (2 and 4). Their sum is 7, which is odd — return true.",
          answer: "true",
        },
      ],
    },
    edgeCases: {
      summary:
        "If there are no even numbers at all, every picked number must be odd — which only works if x itself is odd.",
      pitfalls: [
        {
          title: "Only Checking Whether at Least One Odd Number Exists",
          whyItFails:
            "Having an odd number is not enough when you are forced to pick an even number of odd numbers (like choosing all items when there is an even count of odds, or choosing 2 items from all-odd numbers).",
          whatToGuard: "Try every odd count c = 1, 3, 5, ... up to the smaller of x and your odd count, and verify that x - c is at most your even count.",
        },
      ],
    },
  },
  "cf-1520d": {
    statement:
      "Given a list of numbers, count how many pairs of positions (i before j) satisfy the rule: the difference between the two values equals the distance between their positions (nums[j] - nums[i] = j - i).",
    runner: {
      functionName: "countSameDifferences",
      kind: "standard",
      comparator: "exact",
      starterCode: `function countSameDifferences(nums) {\n  // Count pairs (i < j) where nums[j] - nums[i] === j - i\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "nums = [3,5,1,4,6,6]",
          expectedDisplay: "1",
          args: [[3, 5, 1, 4, 6, 6]],
          expected: 1,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "nums = [1,2,3]",
          expectedDisplay: "3",
          args: [[1, 2, 3]],
          expected: 3,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "nums = [1,3,3,4]",
          expectedDisplay: "3",
          args: [[1, 3, 3, 4]],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Comparing every pair one by one is slow when the list is big. A tiny algebra shuffle makes it super fast: move i and j to match their own values, turning nums[j] - nums[i] = j - i into (nums[j] - j) = (nums[i] - i). That means you just give every position a label equal to (value minus position), and count how many earlier positions share that exact same label!",
      steps: [
        "Create a map to count how many times each label has appeared so far, and start your pair count at 0.",
        "Walk through the list from left to right. At position i, compute label = nums[i] - i.",
        "Look up how many earlier spots already had that same label and add that count to your answer.",
        "Increase the saved count for that label by 1, then move on to the next position.",
      ],
      examples: [
        {
          level: "easy",
          title: "Counting Up by Ones",
          inputSummary: "[1,2,3]",
          walkthrough: "Subtracting each position (0, 1, 2) gives labels [1, 1, 1]. All three match each other, forming 3 pairs: (0, 1), (0, 2), and (1, 2).",
          answer: "3",
        },
        {
          level: "medium",
          title: "Counting Down by Ones",
          inputSummary: "[5,4,3,2,1]",
          walkthrough: "Subtracting positions (0, 1, 2, 3, 4) gives labels [5, 3, 1, -1, -3]. Every label is unique, so there are 0 matching pairs.",
          answer: "0",
        },
        {
          level: "hard",
          title: "Only One Matching Label",
          inputSummary: "[3,5,1,4,6,6]",
          walkthrough: "Subtracting positions gives labels [3, 4, -1, 1, 2, 1]. Only positions 3 (value 4) and 5 (value 6) share label 1 — and indeed 6 - 4 = 2 matches 5 - 3 = 2, making 1 valid pair.",
          answer: "1",
        },
      ],
    },
    edgeCases: {
      summary:
        "The label (value minus position) can easily be negative, so use a Map instead of trying to index a regular array with it.",
      pitfalls: [
        {
          title: "Checking Every Pair With Two Nested Loops",
          whyItFails: "Comparing every earlier and later item becomes way too slow on long lists. Giving each item a single label solves it in one quick pass.",
          whatToGuard: "Rearrange the rule to nums[i] - i === nums[j] - j and count matching labels as you walk left to right.",
        },
      ],
    },
  },
  "cf-1692e": {
    statement:
      "You have a row of 0s and 1s and a target sum s. In each move, you may delete either the leftmost remaining item or the rightmost remaining item. Find the fewest moves needed so the remaining items add up to exactly s — or return -1 if it is impossible.",
    runner: {
      functionName: "minDeletionsToTargetSum",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minDeletionsToTargetSum(s, bits) {\n  // Min removals from ends so remaining sum === s, or -1\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "s = 1, bits = [1,0,0]",
          expectedDisplay: "0",
          args: [1, [1, 0, 0]],
          expected: 0,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "s = 1, bits = [1,1,0]",
          expectedDisplay: "1",
          args: [1, [1, 1, 0]],
          expected: 1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "s = 2, bits = [1,1,0,0,1,0,0,1,1]",
          expectedDisplay: "3",
          args: [2, [1, 1, 0, 0, 1, 0, 0, 1, 1]],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Flip your point of view! Removing as few items as possible from the two ends is the exact same as KEEPING the longest connected stretch inside the list whose sum equals s. Because the list only has 0s and 1s (nothing negative), a sliding window lets you find that longest stretch in one smooth pass.",
      steps: [
        "Set a window with left = 0, running windowSum = 0, and bestKeep = -1.",
        "Move the right end forward one item at a time, adding the new item to windowSum.",
        "Whenever windowSum grows larger than s, shrink the window from the left (subtracting the leftmost item and moving left forward) until windowSum is at most s.",
        "Whenever windowSum equals s, update bestKeep if this window is longer than your previous best.",
        "If bestKeep is still -1, return -1; otherwise return (list length - bestKeep).",
      ],
      examples: [
        {
          level: "easy",
          title: "Target Is Bigger Than Everything Combined",
          inputSummary: "s = 5, bits = [1,1,1]",
          walkthrough: "Even keeping every single item only sums to 3, which is less than 5. No deletions can ever increase the sum, so return -1.",
          answer: "-1",
        },
        {
          level: "medium",
          title: "Keeping Only Zeros for Target 0",
          inputSummary: "s = 0, bits = [1,0,0,1]",
          walkthrough: "The longest stretch summing to 0 is the middle [0, 0] of length 2. Deleting the 1 on each end takes 4 - 2 = 2 moves.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Finding the Longest Stretch to Keep",
          inputSummary: "s = 2, bits = [1,1,0,0,1,0,0,1,1]",
          walkthrough: "The longest connected stretch summing to 2 is [1, 0, 0, 1, 0, 0] (6 items long). Keeping those 6 items means deleting only 9 - 6 = 3 items from the ends.",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary: "If the total sum of the list is less than s, it is impossible — and if s is 0 with only 1s, you can't keep any non-empty stretch of sum 0.",
      pitfalls: [
        {
          title: "Always Deleting Whichever 1 Is Closer to an Edge",
          whyItFails:
            "That shortcut can throw away the wrong side when there is a bigger pocket of 0s waiting behind a slightly farther 1, leaving a shorter leftover piece.",
          whatToGuard: "Use a sliding window to directly find the longest connected stretch whose sum equals s, then subtract its length from the total length.",
        },
      ],
    },
  },
  "cf-1742e": {
    statement:
      "You are climbing a staircase where each entry in steps is the height jump of that step. For each day's leg length query, Timur can climb a step only if his leg length is at least as big as that step's height jump — he stops at the very first step that is too tall for him. Return the total height he climbs for each leg length.",
    runner: {
      functionName: "maxStairHeightReached",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxStairHeightReached(steps, queries) {\n  // Stop at first step > query leg length; return total height climbed\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "steps = [1,2,1,5], queries = [1,2,4,9,10]",
          expectedDisplay: "[1,4,4,9,9]",
          args: [
            [1, 2, 1, 5],
            [1, 2, 4, 9, 10],
          ],
          expected: [1, 4, 4, 9, 9],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "steps = [5,1,1], queries = [1,4,5]",
          expectedDisplay: "[0,0,7]",
          args: [
            [5, 1, 1],
            [1, 4, 5],
          ],
          expected: [0, 0, 7],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "steps = [2,2,2], queries = [1,2]",
          expectedDisplay: "[0,6]",
          args: [
            [2, 2, 2],
            [1, 2],
          ],
          expected: [0, 6],
        },
      ],
    },
    guide: {
      mentalModel:
        "You can reach a step only if your leg is long enough for every single step leading up to it — meaning your leg must be at least as tall as the tallest step seen so far. If you record both the tallest step so far and the total height climbed so far, the tallest-step list only ever stays flat or goes up. That lets you use fast halving (binary search) for each leg length to jump straight to how far Timur can climb!",
      steps: [
        "Walk through the steps once and build two lists: totalHeight (running sum of step heights) and tallestSoFar (largest step height seen up to that point).",
        "For each leg-length query, binary search the tallestSoFar list to find how many steps have tallestSoFar less than or equal to the leg length.",
        "If zero steps fit, Timur stays at height 0; otherwise read the matching entry from totalHeight.",
      ],
      examples: [
        {
          level: "easy",
          title: "Stopped at the Very First Step",
          inputSummary: "steps = [5,1,1], queries = [1,4,5]",
          walkthrough: "The first step has height 5, so leg lengths 1 and 4 cannot even start (height 0). Once leg length hits 5, Timur clears every step for height 5 + 1 + 1 = 7.",
          answer: "[0,0,7]",
        },
        {
          level: "medium",
          title: "A Tall Step Blocks Easy Steps Behind It",
          inputSummary: "steps = [2,10,1], queries = [5]",
          walkthrough: "With leg length 5, Timur clears the step of height 2, then gets stopped by the step of height 10 — he never reaches the small step of height 1 behind it.",
          answer: "[2]",
        },
        {
          level: "hard",
          title: "Using Tallest-So-Far and Total Height",
          inputSummary: "steps = [1,2,1,5], queries = [1,2,4,9,10]",
          walkthrough: "Tallest step so far is [1, 2, 2, 5] and total height is [1, 3, 4, 9]. Leg 1 clears step 1 (height 1). Legs 2 and 4 clear steps 1–3 (height 4). Legs 9 and 10 clear all 4 steps (height 9).",
          answer: "[1,4,4,9,9]",
        },
      ],
    },
    edgeCases: {
      summary:
        "You cannot skip over a tall step to climb shorter steps behind it — always track the tallest step seen so far before searching.",
      pitfalls: [
        {
          title: "Binary Searching the Original Unsorted Step Heights",
          whyItFails: "Steps like [3, 1, 4] go down and back up, so binary search cannot work on them directly. Building the tallest-step-so-far list turns it into [3, 3, 4], which never goes down.",
          whatToGuard: "Always run binary search on your tallest-so-far list, not the raw steps list.",
        },
      ],
    },
  },
};
