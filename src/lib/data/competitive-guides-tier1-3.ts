import type { CompetitiveProblemGuideSpec } from "./competitive-guides-types";

export const COMPETITIVE_GUIDES_TIER_1_3: Record<string, CompetitiveProblemGuideSpec> = {
  "cf-4a": {
    statement:
      "You are given the whole-number weight of a watermelon (from 1 to 100). Return true if you can slice it into two pieces so that BOTH pieces weigh a positive even number (like 2, 4, 6, ...), and return false if that is impossible.",
    runner: {
      functionName: "canDivideWatermelon",
      kind: "standard",
      comparator: "exact",
      starterCode: `function canDivideWatermelon(w) {\n  // Return true if w splits into two positive even weights\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "w = 8",
          expectedDisplay: "true",
          args: [8],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "w = 2",
          expectedDisplay: "false",
          args: [2],
          expected: false,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "w = 5",
          expectedDisplay: "false",
          args: [5],
          expected: false,
        },
      ],
    },
    guide: {
      mentalModel:
        "Think about the smallest two positive even pieces you can possibly cut: 2 and 2, which add up to 4. Whenever you add two even numbers together, you always get another even number — so any even weight of 4 or more can simply be split into 2 and whatever is left over. That means you really only need to ask two quick questions: is the weight even, and is it bigger than 2?",
      steps: [
        "Check if the weight w divides evenly by 2 (meaning there is no remainder left over when you divide by 2).",
        "Check if the weight w is strictly greater than 2, so neither piece has to be 0.",
        "If both checks pass, return true; otherwise return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Smallest Weight That Works",
          inputSummary: "w = 4",
          walkthrough:
            "Start with w = 4. First, 4 divides evenly by 2 (4 / 2 = 2 with remainder 0). Second, 4 is greater than 2. Specifically, you can cut it into 2 and 2 — both are positive and even.",
          answer: "true",
        },
        {
          level: "medium",
          title: "The Sneaky Weight of 2",
          inputSummary: "w = 2",
          walkthrough:
            "Start with w = 2. It does divide evenly by 2, which fools a lot of people! But if you try to split 2 into two even pieces, your only choice is 2 and 0. Since 0 is not a positive weight, you cannot make two real slices.",
          answer: "false",
        },
        {
          level: "hard",
          title: "A Big Even Watermelon",
          inputSummary: "w = 98",
          walkthrough:
            "Start with w = 98. It divides evenly by 2 (98 / 2 = 49 with remainder 0) and it is greater than 2. You do not even need to find every possible split — just peeling off 2 leaves 96, and both 2 and 96 are positive even numbers.",
          answer: "true",
        },
      ],
    },
    edgeCases: {
      summary:
        "Almost every mistake on this problem comes from assuming every even number works and forgetting that 2 cannot be split into two positive even pieces.",
      pitfalls: [
        {
          title: "Forgetting That w = 2 Fails",
          whyItFails:
            "If you only check whether w is even (remainder 0 when divided by 2), your code says true for w = 2, even though the only even split is 2 + 0 and 0 is not allowed.",
          whatToGuard: "Always require both conditions: w must be even AND w must be greater than 2.",
        },
      ],
    },
  },
  "cf-71a": {
    statement:
      "You are given a lowercase word. If it is strictly longer than 10 letters, shorten it by keeping the first letter, putting the count of all the letters hidden in the middle, and ending with the last letter. If it has 10 letters or fewer, just return the word exactly as it is.",
    runner: {
      functionName: "abbreviateWord",
      kind: "standard",
      comparator: "exact",
      starterCode: `function abbreviateWord(word) {\n  // Abbreviate words with length > 10\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'word = "word"',
          expectedDisplay: '"word"',
          args: ["word"],
          expected: "word",
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'word = "localization"',
          expectedDisplay: '"l10n"',
          args: ["localization"],
          expected: "l10n",
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'word = "internationalization"',
          expectedDisplay: '"i18n"',
          args: ["internationalization"],
          expected: "i18n",
        },
      ],
    },
    guide: {
      mentalModel:
        "Short words (10 letters or fewer) stay completely untouched. Once a word crosses 10 letters, you only keep the two bookend letters — the very first and the very last — and replace every letter squeezed between them with a single number telling you how many letters you removed. Since you kept 2 letters, the middle count is simply the total length minus 2.",
      steps: [
        "Count how many letters are in the word.",
        "If the count is 10 or less, stop and return the original word unchanged.",
        "Otherwise, grab the first letter and the last letter.",
        "Subtract 2 from the total letter count to get the number of middle letters, and glue them together as: first letter + middle count + last letter.",
      ],
      examples: [
        {
          level: "easy",
          title: "A Short Everyday Word",
          inputSummary: 'word = "hello"',
          walkthrough:
            'Count the letters in "hello": h (1), e (2), l (3), l (4), o (5). Since 5 is not greater than 10, leave it completely alone and return "hello".',
          answer: '"hello"',
        },
        {
          level: "medium",
          title: "Right on the 10-Letter Border",
          inputSummary: 'word = "abcdefghij"',
          walkthrough:
            'Count the letters in "abcdefghij": there are exactly 10 letters. Because the rule says STRICTLY longer than 10, 10 does not qualify, so we keep the whole word unchanged.',
          answer: '"abcdefghij"',
        },
        {
          level: "hard",
          title: "Just Over the Border (11 Letters)",
          inputSummary: 'word = "abcdefghijk"',
          walkthrough:
            'Count the letters in "abcdefghijk": there are 11 letters, which IS longer than 10. Keep the first letter "a" and the last letter "k". That leaves 11 - 2 = 9 letters ("bcdefghij") in the middle, so we write "a9k".',
          answer: '"a9k"',
        },
      ],
    },
    edgeCases: {
      summary:
        "The most common slip-up is accidentally shortening words that are exactly 10 letters long instead of waiting until 11 letters.",
      pitfalls: [
        {
          title: "Shortening 10-Letter Words by Mistake",
          whyItFails:
            "If you check length >= 10 instead of length > 10, a 10-letter word like \"abcdefghij\" gets turned into \"a8j\" when it should stay untouched.",
          whatToGuard: "Only shorten the word when its length is strictly greater than 10 (meaning 11 or more).",
        },
      ],
    },
  },
  "cf-231a": {
    statement:
      "Three friends are teaming up to solve contest problems. You are given a list where each row has three votes (1 means that friend is sure they can solve the problem, 0 means they are not). Return how many problems the team will solve — they only attempt a problem if at least 2 of the 3 friends are sure about it.",
    runner: {
      functionName: "countSolvedProblems",
      kind: "standard",
      comparator: "exact",
      starterCode: `function countSolvedProblems(opinions) {\n  // Return count of rows where sum >= 2\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "opinions = [[1,1,0],[1,1,1],[1,0,0]]",
          expectedDisplay: "2",
          args: [
            [
              [1, 1, 0],
              [1, 1, 1],
              [1, 0, 0],
            ],
          ],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "opinions = [[1,0,0],[0,1,1]]",
          expectedDisplay: "1",
          args: [
            [
              [1, 0, 0],
              [0, 1, 1],
            ],
          ],
          expected: 1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "opinions = [[0,0,0],[0,0,1]]",
          expectedDisplay: "0",
          args: [
            [
              [0, 0, 0],
              [0, 0, 1],
            ],
          ],
          expected: 0,
        },
      ],
    },
    guide: {
      mentalModel:
        "Every problem is its own completely separate vote, so you never need to compare one row with another. Because each vote is just a 0 or a 1, adding the three numbers together literally counts how many friends raised their hand. Whenever that total is 2 or 3, add one to your solved count.",
      steps: [
        "Start a counter at 0 to keep track of solved problems.",
        "Look at one row (one problem) at a time and add the three numbers in that row together.",
        "If that sum is 2 or more, add 1 to your counter.",
        "After checking every row, return the final counter.",
      ],
      examples: [
        {
          level: "easy",
          title: "One Problem With Two Yes Votes",
          inputSummary: "opinions = [[1,0,1]]",
          walkthrough:
            "Look at the only row [1, 0, 1]. Adding the votes gives 1 + 0 + 1 = 2. Since 2 is at least 2, the team solves this 1 problem.",
          answer: "1",
        },
        {
          level: "medium",
          title: "One Solved, One Skipped",
          inputSummary: "opinions = [[1,0,0],[0,1,1]]",
          walkthrough:
            "Row 1 is [1, 0, 0] → sum is 1 (not enough, count stays 0). Row 2 is [0, 1, 1] → sum is 2 (at least 2, count becomes 1). Final answer is 1.",
          answer: "1",
        },
        {
          level: "hard",
          title: "Everyone Knows Different Problems",
          inputSummary: "opinions = [[0,0,1],[0,1,0],[1,0,0]]",
          walkthrough:
            "Row 1 sums to 1, row 2 sums to 1, and row 3 sums to 1. Even though there are three 1s in total across the whole table, no single row has 2 or more friends agreeing, so the answer is 0.",
          answer: "0",
        },
      ],
    },
    edgeCases: {
      summary:
        "Make sure you allow a problem when exactly 2 friends know it — you do not need all 3 to agree.",
      pitfalls: [
        {
          title: "Requiring All 3 Friends to Agree",
          whyItFails:
            "Checking whether the row sum is strictly greater than 2 throws away every problem where exactly 2 friends know the answer.",
          whatToGuard: "Use \"at least 2\" (sum is 2 or 3, i.e., sum >= 2).",
        },
      ],
    },
  },
  "cf-282a": {
    statement:
      "You have a single number variable x that starts at 0. You are given a list of tiny text commands — each one is either '++X' or 'X++' (add 1 to x), or '--X' or 'X--' (subtract 1 from x). Run all the commands from start to finish and return the final value of x.",
    runner: {
      functionName: "executeBitStatements",
      kind: "standard",
      comparator: "exact",
      starterCode: `function executeBitStatements(statements) {\n  // Start x = 0 and apply each ++ or -- statement\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'statements = ["++X"]',
          expectedDisplay: "1",
          args: [["++X"]],
          expected: 1,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'statements = ["X++","--X"]',
          expectedDisplay: "0",
          args: [["X++", "--X"]],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'statements = ["--X","X--","--X"]',
          expectedDisplay: "-3",
          args: [["--X", "X--", "--X"]],
          expected: -3,
        },
      ],
    },
    guide: {
      mentalModel:
        "In some programming languages, putting '++' before versus after a variable matters when you read its value on the same line. Here, each command stands completely by itself, so '++X' and 'X++' both simply mean add 1, and '--X' and 'X--' both simply mean subtract 1. Better yet, whether the plus signs are at the start or the end, the command always contains a '+' when adding and a '-' when subtracting.",
      steps: [
        "Set your running total x to 0 before reading any commands.",
        "Go through each command string in the list one by one.",
        "If the string contains a '+' character anywhere inside it, add 1 to x; otherwise subtract 1 from x.",
        "After the last command, return x.",
      ],
      examples: [
        {
          level: "easy",
          title: "One Add Command",
          inputSummary: '["++X"]',
          walkthrough:
            'Start with x = 0. The command "++X" contains "+", so add 1 to get x = 1.',
          answer: "1",
        },
        {
          level: "medium",
          title: "Up One, Down One",
          inputSummary: '["X++","--X"]',
          walkthrough:
            'Start with x = 0. "X++" contains "+", so x becomes 1. Next, "--X" has no "+", so subtract 1 and x goes right back to 0.',
          answer: "0",
        },
        {
          level: "hard",
          title: "Going Below Zero",
          inputSummary: '["X--","--X","--X"]',
          walkthrough:
            'Start with x = 0. All three commands subtract 1: after "X--" x is -1, after "--X" x is -2, and after the final "--X" x is -3.',
          answer: "-3",
        },
      ],
    },
    edgeCases: {
      summary:
        "Do not assume the '+' or '-' always sits at the very beginning of the string — it can sit at the end too.",
      pitfalls: [
        {
          title: "Only Checking the First Character",
          whyItFails:
            "If you only check whether character 0 is '+', then a command like \"X++\" starts with 'X' and accidentally gets treated as a subtract command.",
          whatToGuard:
            "Check if '+' appears anywhere in the string (or check the middle character, index 1, which is always '+' or '-').",
        },
      ],
    },
  },
  "cf-158a": {
    statement:
      "You are given a list of contest scores sorted from highest to lowest, plus a cutoff rank k (counted starting from 1, so k = 1 means 1st place). A player advances to the next round only if their score is greater than 0 AND at least as high as the k-th place player's score. Return how many players advance.",
    runner: {
      functionName: "countAdvancers",
      kind: "standard",
      comparator: "exact",
      starterCode: `function countAdvancers(k, scores) {\n  // Return count with score > 0 and score >= scores[k - 1]\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "k = 5, scores = [10,9,8,7,7,7,5,5]",
          expectedDisplay: "6",
          args: [5, [10, 9, 8, 7, 7, 7, 5, 5]],
          expected: 6,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "k = 2, scores = [0,0,0,0]",
          expectedDisplay: "0",
          args: [2, [0, 0, 0, 0]],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "k = 1, scores = [5,5,5]",
          expectedDisplay: "3",
          args: [1, [5, 5, 5]],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "First find the score belonging to the player sitting in k-th place — remember that arrays start counting at 0, so 1st place is index 0 and k-th place is index k - 1. Once you have that cutoff score, just walk through every player and ask two questions: did they score more than 0, and did they tie or beat the cutoff? Anyone who answers yes to both moves on.",
      steps: [
        "Look up the cutoff score at position k - 1 in the scores array.",
        "Start a counter at 0 for advancing players.",
        "Check every score in the list: if it is strictly greater than 0 AND greater than or equal to the cutoff score, add 1 to the counter.",
        "Return the final counter.",
      ],
      examples: [
        {
          level: "easy",
          title: "Everyone Ties at the Top",
          inputSummary: "k = 1, scores = [5,5,5]",
          walkthrough:
            "With k = 1, the 1st-place score is scores[0] = 5. Now check all three players: 5, 5, and 5 are all above 0 and at least 5, so all 3 players advance.",
          answer: "3",
        },
        {
          level: "medium",
          title: "When the Cutoff Score Is Zero",
          inputSummary: "k = 3, scores = [5,4,0,0]",
          walkthrough:
            "The 3rd-place score is scores[2] = 0. Even though 0 ties the cutoff, players with a score of 0 are never allowed to advance. Only 5 and 4 are strictly greater than 0, so 2 players advance.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Extra Players Tied With k-th Place",
          inputSummary: "k = 5, scores = [10,9,8,7,7,7,5,5]",
          walkthrough:
            "The 5th-place score is scores[4] = 7. Checking each score: 10, 9, 8, 7, 7, and 7 are all positive and at least 7 (that's 6 players!). The two 5s are below 7, so they stay behind.",
          answer: "6",
        },
      ],
    },
    edgeCases: {
      summary:
        "Two sneaky traps here: mixing up human counting (1, 2, 3...) with array indexes (0, 1, 2...), and letting players with score 0 advance.",
      pitfalls: [
        {
          title: "Off-by-One Rank and Zero Scores",
          whyItFails:
            "Reading scores[k] checks the (k+1)-th player instead of the k-th, and forgetting the score > 0 check lets zero-scorers sneak into the next round.",
          whatToGuard: "Always read the cutoff at scores[k - 1], and require score > 0 as well as score >= cutoff.",
        },
      ],
    },
  },
  "cf-50a": {
    statement:
      "You have a rectangular board made of m rows and n columns of small 1x1 squares. You also have plenty of domino tiles, each covering 2 squares next to each other (2x1, which you can place flat or sideways). Return the biggest number of dominoes you can fit onto the board without overlapping or sticking off the edge.",
    runner: {
      functionName: "maxDominoes",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxDominoes(m, n) {\n  // Return max non-overlapping 2x1 dominoes on an m x n board\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "m = 2, n = 4",
          expectedDisplay: "4",
          args: [2, 4],
          expected: 4,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "m = 3, n = 3",
          expectedDisplay: "4",
          args: [3, 3],
          expected: 4,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "m = 1, n = 5",
          expectedDisplay: "2",
          args: [1, 5],
          expected: 2,
        },
      ],
    },
    guide: {
      mentalModel:
        "Every single domino covers exactly 2 squares, so you can never fit more than half the total number of squares on the board. The nice surprise is that you can always achieve that exact limit! You can fill almost the whole board by snaking dominoes row by row, leaving zero empty squares if the total area is even, or just 1 lonely leftover square if the total area is odd.",
      steps: [
        "Multiply m and n to find the total number of small squares on the board.",
        "Divide that total by 2.",
        "Drop any .5 remainder by rounding down to a whole number (since you cannot place half a domino), and return the result.",
      ],
      examples: [
        {
          level: "easy",
          title: "A Tiny 1x1 Board",
          inputSummary: "m = 1, n = 1",
          walkthrough:
            "Total squares = 1 * 1 = 1. Dividing by 2 gives 0.5, which rounds down to 0. A single square is simply too small for a 2-square domino.",
          answer: "0",
        },
        {
          level: "medium",
          title: "An Odd-Sized 3x3 Board",
          inputSummary: "m = 3, n = 3",
          walkthrough:
            "Total squares = 3 * 3 = 9. Dividing 9 by 2 gives 4.5, which rounds down to 4. You can place 4 dominoes covering 8 squares, leaving 1 single square uncovered.",
          answer: "4",
        },
        {
          level: "hard",
          title: "A Large Even Board",
          inputSummary: "m = 15, n = 16",
          walkthrough:
            "Total squares = 15 * 16 = 240. Since 240 is even, dividing by 2 gives 120 with no leftover squares at all — 120 dominoes pack in neatly.",
          answer: "120",
        },
      ],
    },
    edgeCases: {
      summary:
        "In JavaScript, regular division produces decimals like 4.5 for odd boards, so remember to round down to a whole number.",
      pitfalls: [
        {
          title: "Returning a Decimal Answer",
          whyItFails:
            "For a 3x3 board, doing (3 * 3) / 2 returns 4.5 instead of 4, and you cannot place half of a domino.",
          whatToGuard: "Always round down using Math.floor so the answer is a whole number.",
        },
      ],
    },
  },
  "cf-263a": {
    statement:
      "You are given a 5x5 grid filled with twenty-four 0s and a single 1. In one move, you may swap two neighboring rows or two neighboring columns. Return the fewest moves needed to bring the 1 right into the center square (row 2, column 2, counting from 0).",
    runner: {
      functionName: "minSwapsToCenter",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minSwapsToCenter(matrix) {\n  // Return Manhattan distance from '1' to center [2][2]\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "1 at [1][4]",
          expectedDisplay: "3",
          args: [
            [
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 1],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
            ],
          ],
          expected: 3,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "1 at [2][2]",
          expectedDisplay: "0",
          args: [
            [
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 1, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
            ],
          ],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "1 at [0][0]",
          expectedDisplay: "4",
          args: [
            [
              [1, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
              [0, 0, 0, 0, 0],
            ],
          ],
          expected: 4,
        },
      ],
    },
    guide: {
      mentalModel:
        "Don't bother actually swapping rows and columns in the grid! Every swap of neighboring rows moves the 1 exactly one step up or down, and every swap of neighboring columns moves it exactly one step left or right. So the minimum number of moves is just how many steps away the 1 is from the center — vertical distance plus horizontal distance (often called Manhattan distance, like walking city blocks).",
      steps: [
        "Loop through all 5 rows (0 to 4) and all 5 columns (0 to 4) to find where the single 1 is sitting, noting its row r and column c.",
        "Measure how many rows away it is from the center row 2 (take the positive difference between r and 2).",
        "Measure how many columns away it is from the center column 2 (take the positive difference between c and 2).",
        "Add those two step counts together and return the total.",
      ],
      examples: [
        {
          level: "easy",
          title: "Already in the Middle",
          inputSummary: "1 at [2][2]",
          walkthrough:
            "The 1 is at row 2, column 2. Vertical distance from 2 is 0, and horizontal distance from 2 is 0. Total = 0 + 0 = 0 moves.",
          answer: "0",
        },
        {
          level: "medium",
          title: "One Row Above Center",
          inputSummary: "1 at [1][2]",
          walkthrough:
            "The 1 is at row 1, column 2. It is 1 row away from row 2 and 0 columns away from column 2. Swap row 1 with row 2 once: 1 + 0 = 1 move.",
          answer: "1",
        },
        {
          level: "hard",
          title: "All the Way in a Corner",
          inputSummary: "1 at [0][0]",
          walkthrough:
            "The 1 is at row 0, column 0. It needs 2 swaps down to reach row 2, plus 2 swaps right to reach column 2. Total = 2 + 2 = 4 moves.",
          answer: "4",
        },
      ],
    },
    edgeCases: {
      summary:
        "Because JavaScript arrays start counting at 0, the middle of rows 0, 1, 2, 3, 4 is index 2 — not 3.",
      pitfalls: [
        {
          title: "Aiming for [3][3] Instead of [2][2]",
          whyItFails:
            "Thinking of the 5x5 grid as 1-indexed puts the center at (3, 3), which gives the wrong answer when applied directly to 0-indexed row and column numbers.",
          whatToGuard: "Remember the 5 indices are 0, 1, 2, 3, 4 — so the exact center is [2][2].",
        },
      ],
    },
  },
  "cf-112a": {
    statement:
      "You are given two words a and b of the same length. Compare them in dictionary (alphabetical) order while completely ignoring capital vs. lowercase letters. Return -1 if a comes before b, 1 if a comes after b, and 0 if they match.",
    runner: {
      functionName: "compareIgnoreCase",
      kind: "standard",
      comparator: "exact",
      starterCode: `function compareIgnoreCase(a, b) {\n  // Return -1, 0, or 1 ignoring uppercase/lowercase differences\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'a = "aaaa", b = "aaaA"',
          expectedDisplay: "0",
          args: ["aaaa", "aaaA"],
          expected: 0,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'a = "abs", b = "Abz"',
          expectedDisplay: "-1",
          args: ["abs", "Abz"],
          expected: -1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'a = "abcdefg", b = "AbCdEfF"',
          expectedDisplay: "1",
          args: ["abcdefg", "AbCdEfF"],
          expected: 1,
        },
      ],
    },
    guide: {
      mentalModel:
        "Computers treat uppercase letters like 'Z' as completely different characters from lowercase 'z' — in fact, in standard character codes, every uppercase letter sits before every lowercase letter. Converting both words to lowercase first puts them on a fair playing field. After that, a normal alphabetical comparison tells you which word comes first.",
      steps: [
        "Turn both string a and string b completely lowercase.",
        "If the lowercase version of a comes before the lowercase version of b, return -1.",
        "If the lowercase version of a comes after the lowercase version of b, return 1.",
        "If they are identical, return 0.",
      ],
      examples: [
        {
          level: "easy",
          title: "Only the Capital Letter Differs",
          inputSummary: '"Hello", "hello"',
          walkthrough:
            'Lowercase both strings: "Hello" becomes "hello", and "hello" stays "hello". They match letter for letter, so return 0.',
          answer: "0",
        },
        {
          level: "medium",
          title: "Capital Z vs Lowercase a",
          inputSummary: '"Zebra", "apple"',
          walkthrough:
            'Without lowercasing, "Z" would wrongly look smaller than "a"! After lowercasing we compare "zebra" and "apple". Since "z" comes after "a" in the alphabet, return 1.',
          answer: "1",
        },
        {
          level: "hard",
          title: "Same Until the Very Last Letter",
          inputSummary: '"abcdefg", "AbCdEfF"',
          walkthrough:
            'Lowercase both to get "abcdefg" and "abcdeff". The first six letters ("abcdef") are identical. At the seventh letter, "g" comes after "f", so return 1.',
          answer: "1",
        },
      ],
    },
    edgeCases: {
      summary:
        "Uppercase letters have smaller internal character codes than lowercase ones, so always convert both strings to the same case before comparing.",
      pitfalls: [
        {
          title: "Relying on localeCompare Directly",
          whyItFails:
            "In JavaScript, localeCompare can return numbers other than -1, 0, or 1 on some systems, or order characters slightly differently based on language settings.",
          whatToGuard: "Lowercase both strings first, compare with < and >, and explicitly return -1, 1, or 0.",
        },
      ],
    },
  },
  "cf-339a": {
    statement:
      "You are given a math sum written as text containing only the digits 1, 2, and 3 separated by '+' signs (like \"3+2+1\"). Rearrange the numbers from smallest to largest and return the new sum string (like \"1+2+3\").",
    runner: {
      functionName: "sortSumExpression",
      kind: "standard",
      comparator: "exact",
      starterCode: `function sortSumExpression(expr) {\n  // Sort the summands in non-decreasing order and rejoin with '+'\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'expr = "3+2+1"',
          expectedDisplay: '"1+2+3"',
          args: ["3+2+1"],
          expected: "1+2+3",
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'expr = "1+1+3+1+3"',
          expectedDisplay: '"1+1+1+3+3"',
          args: ["1+1+3+1+3"],
          expected: "1+1+1+3+3",
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'expr = "2"',
          expectedDisplay: '"2"',
          args: ["2"],
          expected: "2",
        },
      ],
    },
    guide: {
      mentalModel:
        "Don't try to swap digits around inside the raw string while dodging '+' signs — that makes things unnecessarily messy. Just break the string apart at every '+' so you have a clean list of numbers, put that list in order from smallest to largest, and glue it back together with '+' in between.",
      steps: [
        "Split the input string wherever you see a '+' so you get a list of individual digit pieces.",
        "Sort that list from smallest to largest (since the digits are only 1, 2, and 3, standard sorting already puts them in the right order).",
        "Join the sorted list back into a single string with '+' between every pair of digits.",
      ],
      examples: [
        {
          level: "easy",
          title: "Only One Number",
          inputSummary: '"2"',
          walkthrough:
            'Splitting "2" on "+" gives ["2"]. Sorting a single item leaves ["2"]. Joining back with "+" adds zero plus signs and gives "2".',
          answer: '"2"',
        },
        {
          level: "medium",
          title: "Backwards Order",
          inputSummary: '"3+2+1"',
          walkthrough:
            'Split on "+" to get ["3", "2", "1"]. Sort ascending to get ["1", "2", "3"]. Join back with "+" to get "1+2+3".',
          answer: '"1+2+3"',
        },
        {
          level: "hard",
          title: "Duplicate Numbers",
          inputSummary: '"3+3+2+1"',
          walkthrough:
            'Split on "+" to get ["3", "3", "2", "1"]. Sorting keeps every duplicate: ["1", "2", "3", "3"]. Join with "+" to produce "1+2+3+3".',
          answer: '"1+2+3+3"',
        },
      ],
    },
    edgeCases: {
      summary:
        "Make sure you never mix '+' signs into the sorting step, and never leave an extra '+' at the start or end.",
      pitfalls: [
        {
          title: "Sorting the Raw Characters Together With '+'",
          whyItFails:
            "If you sort every single character without splitting first, all the '+' signs move to the front (like \"++123\") because '+' comes before digits in computer character order.",
          whatToGuard: "Always split on '+' first, sort only the number pieces, and join with '+' afterward.",
        },
      ],
    },
  },
  "cf-281a": {
    statement:
      "You are given a non-empty word. Make sure the very first letter is uppercase, and leave every single other letter in the word completely unchanged — even if some of them are uppercase or lowercase.",
    runner: {
      functionName: "capitalizeWord",
      kind: "standard",
      comparator: "exact",
      starterCode: `function capitalizeWord(word) {\n  // Uppercase only the first character\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'word = "ApPLe"',
          expectedDisplay: '"ApPLe"',
          args: ["ApPLe"],
          expected: "ApPLe",
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'word = "konjac"',
          expectedDisplay: '"Konjac"',
          args: ["konjac"],
          expected: "Konjac",
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'word = "z"',
          expectedDisplay: '"Z"',
          args: ["z"],
          expected: "Z",
        },
      ],
    },
    guide: {
      mentalModel:
        "This is a gentle two-piece stitch job: snip off the very first letter, turn it into its uppercase version, and tape the rest of the word right back onto it untouched. If the first letter was already uppercase, uppercasing it simply leaves it as-is.",
      steps: [
        "Take the first character of the word (position 0).",
        "Convert only that single character to uppercase.",
        "Take the rest of the word starting from position 1 without changing any letter's case.",
        "Combine the uppercased first character with the untouched remainder and return it.",
      ],
      examples: [
        {
          level: "easy",
          title: "A One-Letter Word",
          inputSummary: '"z"',
          walkthrough:
            'The first letter "z" becomes "Z". There are no remaining letters after position 0, so the final word is "Z".',
          answer: '"Z"',
        },
        {
          level: "medium",
          title: "A Normal Lowercase Word",
          inputSummary: '"konjac"',
          walkthrough:
            'Turn the first letter "k" into "K". Keep the rest ("onjac") exactly the same. Glue them together to get "Konjac".',
          answer: '"Konjac"',
        },
        {
          level: "hard",
          title: "Mixed Upper and Lower Inside",
          inputSummary: '"cOdE"',
          walkthrough:
            'Turn only the first letter "c" into "C". Leave "OdE" untouched — do NOT turn "O" or "E" lowercase. The result is "COdE".',
          answer: '"COdE"',
        },
      ],
    },
    edgeCases: {
      summary:
        "The only common mistake is accidentally making the rest of the word lowercase instead of leaving it alone.",
      pitfalls: [
        {
          title: "Lowercasing the Rest of the Word",
          whyItFails:
            'Turning the remainder lowercase changes "ApPLe" into "Apple", when the rule specifically asks to keep "pPLe" untouched so the answer stays "ApPLe".',
          whatToGuard: "Uppercase position 0 only, and append everything from position 1 onward as-is.",
        },
      ],
    },
  },
  // LEVEL 2 (CF 900)
  "cf-96a": {
    statement:
      "You are given a string of '0's and '1's representing football players standing in a line, where '0' is one team and '1' is the other. Return true if the situation is 'dangerous' — meaning at least 7 players from the SAME team are standing right next to each other in a row. Otherwise return false.",
    runner: {
      functionName: "isDangerousSituation",
      kind: "standard",
      comparator: "exact",
      starterCode: `function isDangerousSituation(s) {\n  // Return true if any run of 0s or 1s has length >= 7\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 's = "001001"',
          expectedDisplay: "false",
          args: ["001001"],
          expected: false,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 's = "1000000001"',
          expectedDisplay: "true",
          args: ["1000000001"],
          expected: true,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 's = "1111111"',
          expectedDisplay: "true",
          args: ["1111111"],
          expected: true,
        },
      ],
    },
    guide: {
      mentalModel:
        "Picture walking down the line of players and keeping a streak count in your head. Every time the next player wears the same jersey as the player before them, your streak grows by 1. The moment you spot a different jersey, the streak starts over at 1. If your streak ever reaches 7, you can stop immediately and say true!",
      steps: [
        "If the string has fewer than 7 characters, it is impossible to have 7 in a row, so you can return false right away.",
        "Start a streak counter at 1 for the first player in line.",
        "Walk from the second player to the end: if the current character matches the previous character, add 1 to streak; otherwise reset streak back to 1.",
        "As soon as streak reaches 7, return true.",
        "If you reach the end without ever hitting 7, return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Exactly Seven 1s in a Row",
          inputSummary: '"1111111"',
          walkthrough:
            "Start with streak = 1 at the first '1'. Each of the next six '1's extends the streak: 2, 3, 4, 5, 6, 7. It hits 7, so return true.",
          answer: "true",
        },
        {
          level: "medium",
          title: "Broken Up by One Opponent",
          inputSummary: '"0000001000000"',
          walkthrough:
            "First come six '0's (streak reaches 6). Then a '1' breaks the chain and resets streak to 1. Then come six more '0's (streak reaches 6 again). Since the streak never reaches 7, return false.",
          answer: "false",
        },
        {
          level: "hard",
          title: "A Long Run Hidden in the Middle",
          inputSummary: '"1000000001"',
          walkthrough:
            "Start at '1' (streak 1). The first '0' resets streak to 1, and then seven more '0's in a row push the streak up to 2, 3, 4, 5, 6, 7, 8. Since it hits 7 along the way, return true.",
          answer: "true",
        },
      ],
    },
    edgeCases: {
      summary:
        "The players must stand RIGHT next to each other — having 7 total players of the same team scattered across the line does not count.",
      pitfalls: [
        {
          title: "Counting Total '0's and '1's Instead of Streaks",
          whyItFails:
            'In "0000001000000", there are twelve "0"s in total, which looks dangerous if you only count totals — but there are only six in a row before the "1" interrupts them.',
          whatToGuard: "Reset your streak counter back to 1 every time the character changes from '0' to '1' or from '1' to '0'.",
        },
      ],
    },
  },
  "cf-160a": {
    statement:
      "You and your twin are splitting a pile of coins with different values. You want to grab the FEWEST possible number of coins so that the total money you take is STRICTLY larger than the total money left behind for your twin. Return the minimum number of coins you need to pick.",
    runner: {
      functionName: "minCoinsForMajority",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minCoinsForMajority(coins) {\n  // Return min number of coins whose sum > remaining coins sum\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "coins = [3,3]",
          expectedDisplay: "2",
          args: [[3, 3]],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "coins = [2,1,2]",
          expectedDisplay: "2",
          args: [[2, 1, 2]],
          expected: 2,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "coins = [10]",
          expectedDisplay: "1",
          args: [[10]],
          expected: 1,
        },
      ],
    },
    guide: {
      mentalModel:
        "If you want the fewest coins possible while collecting the biggest pile of money, always grab the single most valuable coin left on the table first (this 'take the best option right now' habit is called a greedy strategy). Each time you pick a coin, add it to your pile and check whether your pile is now strictly bigger than what remains. A neat shortcut: instead of computing remaining money every time, just check whether your sum is strictly greater than half the total.",
      steps: [
        "Add up all coin values to find the total sum of the entire pile.",
        "Sort the coins from largest value to smallest value.",
        "Start your taken sum at 0 and your coin count at 0.",
        "Pick coins one by one from the front (biggest first), adding each value to your taken sum and adding 1 to your coin count.",
        "Stop and return your coin count as soon as your taken sum is strictly greater than the leftover sum (equivalently, taken sum times 2 is strictly greater than the total sum).",
      ],
      examples: [
        {
          level: "easy",
          title: "One Giant Coin Beats Everything",
          inputSummary: "[1,2,3,10]",
          walkthrough:
            "Total sum is 1 + 2 + 3 + 10 = 16. Sort descending: [10, 3, 2, 1]. Pick the first coin (10): your sum is 10, leaving 6 behind. Since 10 > 6 immediately, you only need 1 coin.",
          answer: "1",
        },
        {
          level: "medium",
          title: "A Tie Is Not Enough",
          inputSummary: "[4,2,2]",
          walkthrough:
            "Total sum is 4 + 2 + 2 = 8. Pick 4: your sum is 4 and the remaining sum is 4. That is a tie, NOT strictly bigger! So grab the next biggest coin (2): now you have 6 vs. 2 remaining. 6 > 2, so return 2.",
          answer: "2",
        },
        {
          level: "hard",
          title: "All Coins Have the Same Value",
          inputSummary: "[1,1,1,1,1]",
          walkthrough:
            "Total sum is 5. Pick 1 coin → 1 vs. 4 left (keep going). Pick a 2nd coin → 2 vs. 3 left (keep going). Pick a 3rd coin → 3 vs. 2 left (now strictly bigger!). You need 3 coins.",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary:
        "You must have STRICTLY more money than your twin — splitting the value exactly 50/50 does not count as winning.",
      pitfalls: [
        {
          title: "Stopping When the Sums Are Tied",
          whyItFails:
            "For [3, 3], total is 6. If you stop when taken >= total / 2, you stop at 1 coin (3 vs. 3), even though 3 is not strictly greater than 3.",
          whatToGuard: "Keep picking until takenSum > totalSum - takenSum (or takenSum * 2 > totalSum).",
        },
      ],
    },
  },
  "cf-318a": {
    statement:
      "Imagine writing down all whole numbers from 1 to n in a new order: first write ALL the odd numbers from smallest to largest (1, 3, 5, ...), then write ALL the even numbers from smallest to largest (2, 4, 6, ...). Given n and a position k (counting from 1), return which number sits at position k.",
    runner: {
      functionName: "kthOddThenEven",
      kind: "standard",
      comparator: "exact",
      starterCode: `function kthOddThenEven(n, k) {\n  // Return the k-th (1-indexed) number in [odds(1..n), evens(1..n)]\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 10, k = 3",
          expectedDisplay: "5",
          args: [10, 3],
          expected: 5,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 7, k = 7",
          expectedDisplay: "6",
          args: [7, 7],
          expected: 6,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 10, k = 6",
          expectedDisplay: "2",
          args: [10, 6],
          expected: 2,
        },
      ],
    },
    guide: {
      mentalModel:
        "Don't actually build the whole list of numbers — in real contests n can be a trillion, which would instantly run out of memory and time! Instead, notice the list is just two simple halves glued together. First figure out how many odd numbers exist from 1 to n (that's n / 2 rounded UP, because odd n gives odds one extra spot). If k falls inside that first odd group, jump straight to the k-th odd number; otherwise subtract the odd group's size and jump straight to that even number.",
      steps: [
        "Find how many odd numbers are between 1 and n by dividing n by 2 and rounding up (for example, 7 / 2 = 3.5 rounds up to 4 odd numbers: 1, 3, 5, 7).",
        "Check if k is less than or equal to that odd count.",
        "If yes, k is in the odd half, so return 2 * k - 1 (1st odd is 1, 2nd odd is 3, 3rd odd is 5, and so on).",
        "If no, subtract the odd count from k to find its position inside the even half, and return 2 times that position (1st even is 2, 2nd even is 4, and so on).",
      ],
      examples: [
        {
          level: "easy",
          title: "Landing Inside the Odd Half",
          inputSummary: "n = 10, k = 3",
          walkthrough:
            "With n = 10, there are 5 odd numbers first: [1, 3, 5, 7, 9]. Since k = 3 is within those first 5 spots, compute the 3rd odd number: 2 * 3 - 1 = 5.",
          answer: "5",
        },
        {
          level: "medium",
          title: "First Spot of the Even Half",
          inputSummary: "n = 10, k = 6",
          walkthrough:
            "With n = 10, there are 5 odd numbers first. Since k = 6 is past 5, shift into the even half: 6 - 5 = 1st even number. Compute 2 * 1 = 2.",
          answer: "2",
        },
        {
          level: "hard",
          title: "When n Is Odd (Extra Odd Number)",
          inputSummary: "n = 7, k = 7",
          walkthrough:
            "With n = 7, dividing by 2 gives 3.5, which rounds UP to 4 odd numbers: [1, 3, 5, 7]. Since k = 7 > 4, its spot in the even half is 7 - 4 = 3rd even number. Compute 2 * 3 = 6.",
          answer: "6",
        },
      ],
    },
    edgeCases: {
      summary:
        "Rounding down instead of up when counting odd numbers breaks every odd value of n — and trying to build an array fails for huge inputs.",
      pitfalls: [
        {
          title: "Building the Entire Sequence in an Array",
          whyItFails:
            "When n gets huge (like 10^12 in contests), a loop that creates every number runs out of time and memory immediately.",
          whatToGuard: "Calculate the odd count with Math.ceil(n / 2) and jump directly to the answer using simple arithmetic.",
        },
      ],
    },
  },
  "cf-133a": {
    statement:
      "HQ9+ is a silly tiny programming language with only four real commands: 'H' prints \"Hello, World!\", 'Q' prints the program itself, '9' prints the \"99 Bottles of Beer\" song, and '+' quietly adds 1 to a hidden counter without printing anything. Every other character does nothing. Given a program string, return true if running it prints ANY output at all, and false otherwise.",
    runner: {
      functionName: "producesOutput",
      kind: "standard",
      comparator: "exact",
      starterCode: `function producesOutput(program) {\n  // Return true if program contains 'H', 'Q', or '9'\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'program = "Hi!"',
          expectedDisplay: "true",
          args: ["Hi!"],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'program = "Codeforces"',
          expectedDisplay: "false",
          args: ["Codeforces"],
          expected: false,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'program = "+++"',
          expectedDisplay: "false",
          args: ["+++"],
          expected: false,
        },
      ],
    },
    guide: {
      mentalModel:
        "Don't get distracted by the joke language story — you don't actually have to print anything or track the '+' counter! Since only the exact characters uppercase 'H', uppercase 'Q', and digit '9' ever print text to the screen, the whole problem is just a treasure hunt for any one of those three characters.",
      steps: [
        "Walk through the program string one character at a time.",
        "Check if the character is exactly uppercase 'H', uppercase 'Q', or '9'.",
        "As soon as you spot any one of those three, stop and return true.",
        "If you finish reading the whole string without seeing any of them, return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Contains Uppercase H",
          inputSummary: '"Hi!"',
          walkthrough:
            'Check each character: the very first one is uppercase "H", which prints output. We can immediately stop and return true.',
          answer: "true",
        },
        {
          level: "medium",
          title: "Only Plus Signs",
          inputSummary: '"++++"',
          walkthrough:
            'Every character is "+". Remember that "+" only bumps an invisible counter — it never prints anything to the screen. So return false.',
          answer: "false",
        },
        {
          level: "hard",
          title: "Lowercase Letters Don't Count",
          inputSummary: '"hq"',
          walkthrough:
            'Look closely: "h" and "q" are lowercase, not uppercase "H" and "Q". In HQ9+, lowercase letters are ignored, so nothing gets printed.',
          answer: "false",
        },
      ],
    },
    edgeCases: {
      summary:
        "This language is strictly case-sensitive, and '+' silently updates a counter instead of printing.",
      pitfalls: [
        {
          title: "Accepting Lowercase 'h'/'q' or '+'",
          whyItFails:
            'Converting the string to lowercase or treating "+" as output wrongly returns true for inputs like "hq" or "+++".',
          whatToGuard: "Match only the exact characters 'H', 'Q', and '9' without changing letter case.",
        },
      ],
    },
  },
  "cf-405a": {
    statement:
      "Imagine a box holding several columns of toy cubes stacked on the floor. You are given a list of how tall each column is from left to right. Suddenly, gravity flips so it pulls all cubes to the RIGHT wall instead of down. Return the new list of column heights from left to right after the cubes settle.",
    runner: {
      functionName: "gravityFlip",
      kind: "standard",
      comparator: "exact",
      starterCode: `function gravityFlip(columns) {\n  // Return final column heights after gravity pulls blocks right\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "columns = [3,2,1,2]",
          expectedDisplay: "[1,2,2,3]",
          args: [[3, 2, 1, 2]],
          expected: [1, 2, 2, 3],
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "columns = [2,3,8]",
          expectedDisplay: "[2,3,8]",
          args: [[2, 3, 8]],
          expected: [2, 3, 8],
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "columns = [10,5,1]",
          expectedDisplay: "[1,5,10]",
          args: [[10, 5, 1]],
          expected: [1, 5, 10],
        },
      ],
    },
    guide: {
      mentalModel:
        "Instead of moving cubes one by one, look at any horizontal row across the box. Every cube in that row slides straight across until it slams against the right wall — so the exact same number of cubes stay in every row, they just all bunch up on the right side! When you stack them back up and read the new column heights from left to right, the shortest column always ends up on the left and the tallest on the right. In short: gravity flipping right simply sorts the column heights from smallest to largest!",
      steps: [
        "Make a copy of the columns list so you do not accidentally mess up the original input.",
        "Sort the copy in ascending numeric order (smallest number first, largest number last).",
        "Return the sorted list.",
      ],
      examples: [
        {
          level: "easy",
          title: "Already Packed Right",
          inputSummary: "[2,3,8]",
          walkthrough:
            "Every column is already as tall as or taller than the one to its left. When gravity pulls right, no cube has room to slide, so it stays [2, 3, 8].",
          answer: "[2,3,8]",
        },
        {
          level: "medium",
          title: "Tall Columns Slide Right",
          inputSummary: "[3,2,1,2]",
          walkthrough:
            "Imagine the horizontal layers: the bottom layer has 4 cubes (slides right to fill all 4 spots), the middle layer has 3 cubes (fills the right 3 spots), and the top layer has 1 cube (slides to the rightmost spot). Reading column heights left to right gives [1, 2, 2, 3] — the sorted array!",
          answer: "[1,2,2,3]",
        },
        {
          level: "hard",
          title: "Numbers With Multiple Digits",
          inputSummary: "[10,2,100]",
          walkthrough:
            "Sorting by actual numeric value compares 2 < 10 < 100, producing [2, 10, 100]. (An alphabetical sort would wrongly put 10 and 100 before 2!)",
          answer: "[2,10,100]",
        },
      ],
    },
    edgeCases: {
      summary:
        "In JavaScript, calling .sort() with nothing inside treats numbers like words in a dictionary — putting 10 before 2!",
      pitfalls: [
        {
          title: "Alphabetical Sorting Instead of Number Sorting",
          whyItFails:
            'In JavaScript, [10, 2].sort() compares "10" and "2" as text strings, and since "1" comes before "2", it wrongly returns [10, 2].',
          whatToGuard: "Always pass a numeric compare function like (a, b) => a - b to sort().",
        },
      ],
    },
  },
  "cf-580a": {
    statement:
      "You are given a list of daily earnings numbers. You want to find the longest streak of BACK-TO-BACK days where earnings never dropped compared to the day before (staying the same counts as fine!). Return the length of that longest streak.",
    runner: {
      functionName: "longestNonDecreasingSubsegment",
      kind: "standard",
      comparator: "exact",
      starterCode: `function longestNonDecreasingSubsegment(nums) {\n  // Return max length of contiguous non-decreasing subarray\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "nums = [2,2,1,3,4,1]",
          expectedDisplay: "3",
          args: [[2, 2, 1, 3, 4, 1]],
          expected: 3,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "nums = [2,2,9]",
          expectedDisplay: "3",
          args: [[2, 2, 9]],
          expected: 3,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "nums = [5,4,3,2,1]",
          expectedDisplay: "1",
          args: [[5, 4, 3, 2, 1]],
          expected: 1,
        },
      ],
    },
    guide: {
      mentalModel:
        "Think of climbing a hill that is allowed to have flat plateaus — you only have to start a brand-new streak when the numbers actually dip downward. Keep two numbers in your head as you walk left to right: the length of the streak you're currently on, and the best streak you've ever seen so far. Whenever today's number is at least as big as yesterday's, extend your current streak; otherwise reset it to 1.",
      steps: [
        "If the array is empty, return 0.",
        "Start both currentStreak and bestStreak at 1 (a single day is always a streak of length 1).",
        "Walk from the second day to the last day: if today >= yesterday, add 1 to currentStreak; otherwise reset currentStreak back to 1.",
        "After each day, update bestStreak to be whichever is bigger: bestStreak or currentStreak.",
        "At the end, return bestStreak.",
      ],
      examples: [
        {
          level: "easy",
          title: "Completely Flat Days",
          inputSummary: "[3,3,3,3]",
          walkthrough:
            "Every single day matches the day before (3 >= 3). So currentStreak grows 1 → 2 → 3 → 4, giving a best streak of 4.",
          answer: "4",
        },
        {
          level: "medium",
          title: "Dropping Every Single Day",
          inputSummary: "[5,4,3,2,1]",
          walkthrough:
            "4 < 5 resets to 1; 3 < 4 resets to 1; 2 < 3 resets to 1; 1 < 2 resets to 1. The longest streak is just a single day, so bestStreak stays 1.",
          answer: "1",
        },
        {
          level: "hard",
          title: "Two Streaks Competing",
          inputSummary: "[1,2,3,2,3,4,5]",
          walkthrough:
            "First streak [1, 2, 3] grows to length 3 (best = 3). At 2 (which is less than 3), currentStreak resets to 1. Then [2, 3, 4, 5] grows 1 → 2 → 3 → 4, beating 3 and updating best to 4.",
          answer: "4",
        },
      ],
    },
    edgeCases: {
      summary:
        "\"Never dropped\" (non-decreasing) allows two days in a row to have the exact same value.",
      pitfalls: [
        {
          title: "Rejecting Equal Neighbors",
          whyItFails:
            "If you check today > yesterday instead of today >= yesterday, a flat step like [2, 2, 9] breaks the streak at the second 2 and gives 2 instead of 3.",
          whatToGuard: "Use >= so equal back-to-back earnings keep the current streak alive.",
        },
      ],
    },
  },
  "cf-337a": {
    statement:
      "You need to buy puzzles for n students from a shop that sells several puzzles with different piece counts (listed in the pieces array). To be fair, you want the gap between the biggest puzzle you buy and the smallest puzzle you buy to be as tiny as possible. Return the smallest possible difference (largest minus smallest) among any n puzzles you choose.",
    runner: {
      functionName: "minPuzzleDifference",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minPuzzleDifference(n, pieces) {\n  // Pick n puzzles minimizing max - min piece count difference\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 4, pieces = [10,12,10,7,5,22]",
          expectedDisplay: "5",
          args: [4, [10, 12, 10, 7, 5, 22]],
          expected: 5,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 2, pieces = [4,5,6]",
          expectedDisplay: "1",
          args: [2, [4, 5, 6]],
          expected: 1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 3, pieces = [1,1,1,1]",
          expectedDisplay: "0",
          args: [3, [1, 1, 1, 1]],
          expected: 0,
        },
      ],
    },
    guide: {
      mentalModel:
        "Picking puzzles with nearly the same piece count is way easier once they are lined up in order from smallest to largest! Once sorted, the tightest group of n puzzles will ALWAYS sit right next to each other (because skipping a middle number and grabbing one further out only makes the gap wider). So you can just slide a group-of-n window from left to right and remember the smallest gap between its right end and its left end.",
      steps: [
        "Sort a copy of the pieces list from smallest number to largest number (using numeric sorting).",
        "Set your bestGap to a very large number (like Infinity).",
        "Slide a window of size n across the sorted list, starting at index 0 and stopping at the last valid start index (length minus n).",
        "For each window, subtract the first number (smallest) from the last number (largest) to get that window's gap, and update bestGap if it is smaller.",
        "Return bestGap.",
      ],
      examples: [
        {
          level: "easy",
          title: "Identical Puzzles",
          inputSummary: "n = 3, pieces = [1,1,1,1]",
          walkthrough:
            "Sorted list is [1, 1, 1, 1]. Any group of 3 puzzles is [1, 1, 1], so the gap is 1 - 1 = 0.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Best Cluster in the Middle",
          inputSummary: "n = 4, pieces = [5,7,10,10,12,22]",
          walkthrough:
            "Already sorted! Slide a window of 4: [5, 7, 10, 10] gives gap 10 - 5 = 5; [7, 10, 10, 12] gives gap 12 - 7 = 5; [10, 10, 12, 22] gives gap 22 - 10 = 12. The smallest gap is 5.",
          answer: "5",
        },
        {
          level: "hard",
          title: "Only One Possible Group",
          inputSummary: "n = 5, pieces = [1,3,5,7,9]",
          walkthrough:
            "There are 5 puzzles and you must pick all 5. That gives only one window starting at index 0: [1, 3, 5, 7, 9]. Gap = 9 - 1 = 8.",
          answer: "8",
        },
      ],
    },
    edgeCases: {
      summary:
        "Make sure your sliding-window loop includes the very last window, especially when the number of students equals the total number of puzzles.",
      pitfalls: [
        {
          title: "Stopping One Window Too Early",
          whyItFails:
            "If you loop while i < pieces.length - n instead of i <= pieces.length - n, you skip the last window completely — and when n equals pieces.length, the loop does not run even once!",
          whatToGuard: "Include the final start position with i <= pieces.length - n (and sort numerically).",
        },
      ],
    },
  },
  "cf-451a": {
    statement:
      "Lay n horizontal sticks across m vertical sticks to make a grid where sticks cross. Akshat goes first and Malvika goes second. On each turn, a player picks one crossing point and removes BOTH the horizontal stick and the vertical stick meeting there. Whoever cannot make a move (because no crossings remain) loses. Return \"Akshat\" if the first player wins, or \"Malvika\" if the second player wins.",
    runner: {
      functionName: "stickGameWinner",
      kind: "standard",
      comparator: "exact",
      starterCode: `function stickGameWinner(n, m) {\n  // Return "Akshat" if first player wins, else "Malvika"\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 2, m = 2",
          expectedDisplay: '"Malvika"',
          args: [2, 2],
          expected: "Malvika",
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 2, m = 3",
          expectedDisplay: '"Malvika"',
          args: [2, 3],
          expected: "Malvika",
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 3, m = 3",
          expectedDisplay: '"Akshat"',
          args: [3, 3],
          expected: "Akshat",
        },
      ],
    },
    guide: {
      mentalModel:
        "This game sounds sneaky, but players actually have zero clever choices! No matter which crossing point a player picks, removing it always wipes out exactly 1 horizontal stick and 1 vertical stick. So the game always ends as soon as the smaller group of sticks runs out — meaning the total number of moves is strictly equal to the smaller of n and m.",
      steps: [
        "Find the smaller number between n and m — that is the exact number of turns the game will last.",
        "Check whether that number of turns is odd or even (whether dividing by 2 leaves remainder 1 or 0).",
        "If it is odd, Akshat takes the very last move, so return \"Akshat\".",
        "If it is even, Malvika takes the very last move, so return \"Malvika\".",
      ],
      examples: [
        {
          level: "easy",
          title: "Just One Horizontal Stick",
          inputSummary: "n = 1, m = 100",
          walkthrough:
            "The smaller number is min(1, 100) = 1. On turn 1, Akshat removes the only horizontal stick (plus one vertical stick), leaving zero crossings. Since 1 is odd, Akshat wins.",
          answer: '"Akshat"',
        },
        {
          level: "medium",
          title: "Two Horizontal, Three Vertical",
          inputSummary: "n = 2, m = 3",
          walkthrough:
            "The smaller number is min(2, 3) = 2. Akshat's turn leaves 1 horizontal and 2 vertical sticks. Malvika's turn leaves 0 horizontal and 1 vertical stick — game over! Since 2 is even, Malvika wins.",
          answer: '"Malvika"',
        },
        {
          level: "hard",
          title: "A 3x3 Grid of Sticks",
          inputSummary: "n = 3, m = 3",
          walkthrough:
            "The smaller number is min(3, 3) = 3. The turns go: Akshat (leaves 2x2), Malvika (leaves 1x1), Akshat (leaves 0x0). Since 3 is odd, Akshat wins.",
          answer: '"Akshat"',
        },
      ],
    },
    edgeCases: {
      summary:
        "Don't multiply n and m to count crossings — a single move destroys an entire row stick and column stick at once.",
      pitfalls: [
        {
          title: "Checking Whether n * m Is Odd or Even",
          whyItFails:
            "For n = 2, m = 3, there are 6 crossings, which happens to be even, but for n = 1, m = 100 there are 100 crossings (even!) yet Akshat wins in just 1 move!",
          whatToGuard: "Only check whether Math.min(n, m) is odd or even.",
        },
      ],
    },
  },
  "cf-313a": {
    statement:
      "You are given a bank account balance n, which can be positive, zero, or negative (in debt!). You are allowed to make at most one edit: leave n alone, erase its very last digit, or erase its second-to-last digit. Return the LARGEST balance you can end up with (remember: -1 is larger than -9!).",
    runner: {
      functionName: "maxBankBalance",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxBankBalance(n) {\n  // Return maximum balance using at most 1 digit removal\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 2230",
          expectedDisplay: "2230",
          args: [2230],
          expected: 2230,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = -10",
          expectedDisplay: "0",
          args: [-10],
          expected: 0,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = -100003",
          expectedDisplay: "-10000",
          args: [-100003],
          expected: -10000,
        },
      ],
    },
    guide: {
      mentalModel:
        "If you already have money (0 or positive), erasing any digit only makes your balance smaller — so leave it untouched! If you are in debt (negative), erasing a digit shrinks the size of your debt, which makes your balance larger. You only have two choices to compare: drop the very last digit, or drop the second-to-last digit, and pick whichever result is closer to zero (bigger).",
      steps: [
        "If n is 0 or positive, immediately return n without deleting anything.",
        "Otherwise n is negative. Compute option 1 by erasing the last digit (truncate n / 10 toward zero).",
        "Compute option 2 by keeping the digits before the last two, then sticking the very last digit back on (erasing only the second-to-last digit).",
        "Pick whichever of option 1 and option 2 is larger (closer to 0), turn -0 into normal 0 if it happens, and return it.",
      ],
      examples: [
        {
          level: "easy",
          title: "Already Out of Debt",
          inputSummary: "n = 2230",
          walkthrough:
            "2230 is positive. Erasing a digit would leave 223 or 220, both much smaller than 2230. Leave it alone and return 2230.",
          answer: "2230",
        },
        {
          level: "medium",
          title: "Turning Debt Into Zero",
          inputSummary: "n = -10",
          walkthrough:
            "Option 1 (erase last digit '0'): leaves -1. Option 2 (erase second-to-last digit '1'): leaves -0, which is simply 0. Between -1 and 0, 0 is bigger, so return 0.",
          answer: "0",
        },
        {
          level: "hard",
          title: "Bigger Tens Digit Should Go",
          inputSummary: "n = -91",
          walkthrough:
            "Option 1 (erase last digit '1'): leaves -9. Option 2 (erase second-to-last digit '9'): leaves -1. Since -1 is less debt (bigger) than -9, return -1.",
          answer: "-1",
        },
      ],
    },
    edgeCases: {
      summary:
        "Rounding negative decimals behaves differently from just chopping off a digit, and JavaScript can even produce a weird negative zero (-0).",
      pitfalls: [
        {
          title: "Math.floor Rounding the Wrong Way & -0",
          whyItFails:
            "In JavaScript, Math.floor(-19 / 10) rounds DOWN to -2 instead of chopping off the 9 to get -1, and deleting '1' from -10 can leave -0.",
          whatToGuard: "Use Math.trunc (which chops toward zero) and add + 0 at the end so -0 becomes normal 0.",
        },
      ],
    },
  },
  "cf-1374b": {
    statement:
      "You start with a positive whole number n. On each move, you can either multiply it by 2, OR divide it by 6 (but only if 6 divides into it evenly). Return the fewest moves needed to turn n into 1, or return -1 if it is impossible.",
    runner: {
      functionName: "minMovesToOne",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minMovesToOne(n) {\n  // Minimum *2 or /6 steps to reach 1, or -1 if impossible\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 1",
          expectedDisplay: "0",
          args: [1],
          expected: 0,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 12",
          expectedDisplay: "-1",
          args: [12],
          expected: -1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 15116544",
          expectedDisplay: "12",
          args: [15116544],
          expected: 12,
        },
      ],
    },
    guide: {
      mentalModel:
        "Break the number down into its building blocks (multipliers). Dividing by 6 strips away one 2 and one 3 at the same time, while multiplying by 2 only adds an extra 2. That means any other prime building block (like 5 or 7) can NEVER be removed — you're stuck forever! And since you can add extra 2s whenever you want, you succeed only when you have at least as many 3s as 2s: first supply the missing 2s (one move each), then divide by 6 once for every 3.",
      steps: [
        "Count how many times you can evenly divide n by 2 (call this count c2), dividing n by 2 each time.",
        "Count how many times you can evenly divide the remaining n by 3 (call this count c3), dividing n by 3 each time.",
        "Check what is left of n: if it is NOT 1 (meaning some other factor like 5 or 7 is stuck inside), return -1.",
        "If c2 is greater than c3 (meaning you have too many 2s and no way to remove them), return -1.",
        "Otherwise, you need (c3 - c2) multiply-by-2 moves to match the 3s, plus c3 divide-by-6 moves to wipe everything down to 1 — return (c3 - c2) + c3.",
      ],
      examples: [
        {
          level: "easy",
          title: "Already Sitting at 1",
          inputSummary: "n = 1",
          walkthrough:
            "You already have 1! Count of 2s is 0, count of 3s is 0, leftover is 1. Total moves = (0 - 0) + 0 = 0.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Too Many 2s to Cancel",
          inputSummary: "n = 12",
          walkthrough:
            "Divide out 2s: 12 → 6 → 3 (so c2 = 2). Divide out 3s: 3 → 1 (so c3 = 1). Leftover is 1, but we have more 2s than 3s (2 > 1). Since we can never delete an extra 2, return -1.",
          answer: "-1",
        },
        {
          level: "hard",
          title: "Need One Extra 2 First",
          inputSummary: "n = 18",
          walkthrough:
            "Divide out 2s: 18 → 9 (c2 = 1). Divide out 3s: 9 → 3 → 1 (c3 = 2). Since c2 (1) <= c3 (2): multiply by 2 once (18 → 36), then divide by 6 twice (36 → 6 → 1). That takes (2 - 1) + 2 = 3 moves.",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary:
        "You can add more 2s by multiplying, but you can never erase extra 2s or any factor other than 2 and 3.",
      pitfalls: [
        {
          title: "Multiplying Repeatedly Until Numbers Overflow",
          whyItFails:
            "Blindly trying both *2 and /6 moves can loop forever or create gigantic numbers on impossible inputs like 12 or 5.",
          whatToGuard: "Simply count how many times 2 and 3 divide out cleanly, then check leftover === 1 and c2 <= c3.",
        },
      ],
    },
  },
  // LEVEL 3 (CF 1000)
  "cf-1a": {
    statement:
      "You need to pave a rectangular town square of size n by m using square stone tiles of size a by a. The tiles must line up straight with the edges of the square, cannot be broken into smaller pieces, and ARE allowed to overhang past the edges so the entire square gets covered. Return the fewest tiles you need.",
    runner: {
      functionName: "minFlagstones",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minFlagstones(n, m, a) {\n  // Return minimum a x a flagstones needed to cover n x m\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 6, m = 6, a = 4",
          expectedDisplay: "4",
          args: [6, 6, 4],
          expected: 4,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 1, m = 1, a = 1",
          expectedDisplay: "1",
          args: [1, 1, 1],
          expected: 1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 2, m = 10, a = 4",
          expectedDisplay: "3",
          args: [2, 10, 4],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Don't just divide the total area of the square by the area of one tile — that assumes you could melt or cut leftover tiles to fill gaps, which isn't allowed! Since tiles must stay whole and sit in straight rows and columns, treat the length and the width completely separately. Find how many full tiles it takes to span side n (rounding UP for any tiny leftover strip), do the same for side m, and multiply those two counts together.",
      steps: [
        "Divide n by a and round UP to a whole number — that is how many tiles you need to cover the length.",
        "Divide m by a and round UP to a whole number — that is how many tiles you need to cover the width.",
        "Multiply those two whole numbers together to get the total grid of tiles, and return that product.",
      ],
      examples: [
        {
          level: "easy",
          title: "Fits With Zero Overhang",
          inputSummary: "n = 12, m = 8, a = 4",
          walkthrough:
            "Along n = 12: 12 / 4 = 3 exact tiles. Along m = 8: 8 / 4 = 2 exact tiles. Total tiles = 3 * 2 = 6.",
          answer: "6",
        },
        {
          level: "medium",
          title: "Leftover Strip on Both Sides",
          inputSummary: "n = 6, m = 6, a = 4",
          walkthrough:
            "Along n = 6: 6 / 4 = 1.5, which rounds UP to 2 tiles (covering 8 meters). Along m = 6: 6 / 4 = 1.5, rounding UP to 2 tiles. Together they form a 2x2 sheet of 2 * 2 = 4 tiles.",
          answer: "4",
        },
        {
          level: "hard",
          title: "A Long Narrow Plaza",
          inputSummary: "n = 2, m = 10, a = 4",
          walkthrough:
            "Along n = 2: 2 / 4 = 0.5, which rounds UP to 1 tile. Along m = 10: 10 / 4 = 2.5, rounding UP to 3 tiles. Total tiles = 1 * 3 = 3.",
          answer: "3",
        },
      ],
    },
    edgeCases: {
      summary:
        "Never divide total areas directly, because uncut square tiles cannot be reshaped to fill partial strips.",
      pitfalls: [
        {
          title: "Dividing Plaza Area by Tile Area",
          whyItFails:
            "For a 6x6 square with 4x4 tiles, dividing areas gives 36 / 16 = 2.25, rounded up to 3 — which is impossible because 3 unbreakable 4x4 squares cannot cover a 6x6 square!",
          whatToGuard: "Round UP each side separately first: Math.ceil(n / a) * Math.ceil(m / a).",
        },
      ],
    },
  },
  "cf-118a": {
    statement:
      "You are given a word containing uppercase and lowercase letters. Transform it with three simple rules: (1) delete every vowel — and note that in this problem, the vowels are A, O, Y, E, U, and I (yes, Y counts as a vowel!), (2) turn every remaining letter (consonant) lowercase, and (3) put a dot '.' right before each consonant. Return the new string.",
    runner: {
      functionName: "stringTask",
      kind: "standard",
      comparator: "exact",
      starterCode: `function stringTask(s) {\n  // Drop vowels (a,o,y,e,u,i) and prefix each consonant lowercase with '.'\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 's = "tour"',
          expectedDisplay: '".t.r"',
          args: ["tour"],
          expected: ".t.r",
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 's = "Codeforces"',
          expectedDisplay: '".c.d.f.r.c.s"',
          args: ["Codeforces"],
          expected: ".c.d.f.r.c.s",
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 's = "aBAcAba"',
          expectedDisplay: '".b.c.b"',
          args: ["aBAcAba"],
          expected: ".b.c.b",
        },
      ],
    },
    guide: {
      mentalModel:
        "Lowercasing the whole word right at the start cuts your work in half — you no longer have to worry about uppercase versus lowercase vowels or consonants. Then just walk through each letter: skip it if it's in the vowel list 'aoyeui', and otherwise glue a '.' followed by that letter onto your answer string.",
      steps: [
        "Convert the entire input string to lowercase.",
        "Start an empty answer string.",
        "Loop through each letter: if it is one of 'a', 'o', 'y', 'e', 'u', or 'i', skip it.",
        "Otherwise (it is a consonant), append '.' followed by that letter to your answer string.",
        "Return the final answer string.",
      ],
      examples: [
        {
          level: "easy",
          title: "A Short Word",
          inputSummary: '"tour"',
          walkthrough:
            'Lowercase is "tour". Check each letter: "t" (keep → ".t"), "o" (vowel, skip), "u" (vowel, skip), "r" (keep → ".t.r"). Final result: ".t.r".',
          answer: '".t.r"',
        },
        {
          level: "medium",
          title: "Mixed Upper and Lower Case",
          inputSummary: '"Codeforces"',
          walkthrough:
            'Lowercase is "codeforces". Drop the vowels o, e, o, e. Keep c, d, f, r, c, s, each with a dot in front: ".c.d.f.r.c.s".',
          answer: '".c.d.f.r.c.s"',
        },
        {
          level: "hard",
          title: "Y Counts as a Vowel!",
          inputSummary: '"YoyO"',
          walkthrough:
            'Lowercase is "yoyo". Both "y" and "o" are in the vowel list "aoyeui", so every single letter gets deleted, leaving an empty string "".',
          answer: '""',
        },
      ],
    },
    edgeCases: {
      summary:
        "Nearly everyone who misses this problem forgets that 'y' is treated as a vowel here.",
      pitfalls: [
        {
          title: "Forgetting to Drop the Letter 'y'",
          whyItFails:
            "If you only check 'aeiou', words containing 'y' or 'Y' keep '.y' in the output when the problem explicitly defines vowels as {a, o, y, e, u, i}.",
          whatToGuard: "Include 'y' in your vowel list ('aoyeui') and lowercase the input first.",
        },
      ],
    },
  },
  "cf-69a": {
    statement:
      "Several pushes are pulling on an object in 3D space. Each push is listed as three numbers [x, y, z] — left/right push (x), up/down push (y), and forward/backward push (z). Return true if the object stays completely still (balanced), meaning all x pushes cancel to 0, all y pushes cancel to 0, AND all z pushes cancel to 0. Otherwise return false.",
    runner: {
      functionName: "isEquilibrium",
      kind: "standard",
      comparator: "exact",
      starterCode: `function isEquilibrium(forces) {\n  // Return true iff sum of x, y, and z components are all 0\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "forces = [[4,1,7],[-2,4,-1],[1,-5,-3]]",
          expectedDisplay: "false",
          args: [
            [
              [4, 1, 7],
              [-2, 4, -1],
              [1, -5, -3],
            ],
          ],
          expected: false,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "forces = [[3,-1,7],[-5,2,-4],[2,-1,-3]]",
          expectedDisplay: "true",
          args: [
            [
              [3, -1, 7],
              [-5, 2, -4],
              [2, -1, -3],
            ],
          ],
          expected: true,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "forces = [[0,0,0]]",
          expectedDisplay: "true",
          args: [[[0, 0, 0]]],
          expected: true,
        },
      ],
    },
    guide: {
      mentalModel:
        "Think of three completely separate tug-of-war games happening at the same time: one pushing left-right (x), one pushing up-down (y), and one pushing forward-backward (z). Pulling up does NOT cancel pulling to the right! So simply keep three separate running totals — one for x, one for y, and one for z — and check that ALL three end up at 0.",
      steps: [
        "Set three separate totals to 0: totalX = 0, totalY = 0, and totalZ = 0.",
        "Go through each force [x, y, z] in the list and add x to totalX, y to totalY, and z to totalZ.",
        "After checking every force, return true only if totalX === 0, totalY === 0, AND totalZ === 0; otherwise return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "One Zero Push",
          inputSummary: "[[0,0,0]]",
          walkthrough:
            "There is only [0, 0, 0]. So totalX = 0, totalY = 0, and totalZ = 0. Nothing moves — return true.",
          answer: "true",
        },
        {
          level: "medium",
          title: "Numbers Cancel Across Different Directions",
          inputSummary: "[[1,2,-3]]",
          walkthrough:
            "Even though 1 + 2 + (-3) equals 0 overall, each direction stands alone: totalX = 1, totalY = 2, totalZ = -3. None of them is 0, so the object gets pushed — return false.",
          answer: "false",
        },
        {
          level: "hard",
          title: "Three Pushes That Balance Every Axis",
          inputSummary: "[[3,-1,7],[-5,2,-4],[2,-1,-3]]",
          walkthrough:
            "Check each direction separately: x total is 3 + (-5) + 2 = 0; y total is -1 + 2 + (-1) = 0; z total is 7 + (-4) + (-3) = 0. All three equal 0, so return true.",
          answer: "true",
        },
      ],
    },
    edgeCases: {
      summary:
        "Never lump all numbers into one big sum — forces along different directions do not cancel each other out.",
      pitfalls: [
        {
          title: "Mixing x, y, and z Into One Total",
          whyItFails:
            "If you add x + y + z together into one variable, a single push like [1, 2, -3] fools your code into thinking the object is balanced when it is actually flying off diagonally.",
          whatToGuard: "Keep three completely separate totals (totalX, totalY, totalZ) and verify all three equal 0.",
        },
      ],
    },
  },
  "cf-58a": {
    statement:
      "Vasya tried to type \"hello\" into a chat, but accidentally mashed extra letters in between. You are given the lowercase string he actually typed. Return true if you can cross out some (or zero) letters — without rearranging the remaining ones — to leave \"hello\" behind. Otherwise return false.",
    runner: {
      functionName: "canSayHello",
      kind: "standard",
      comparator: "exact",
      starterCode: `function canSayHello(s) {\n  // Return true if "hello" appears as a subsequence in s\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 's = "ahhellllloou"',
          expectedDisplay: "true",
          args: ["ahhellllloou"],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 's = "hlelo"',
          expectedDisplay: "false",
          args: ["hlelo"],
          expected: false,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 's = "hello"',
          expectedDisplay: "true",
          args: ["hello"],
          expected: true,
        },
      ],
    },
    guide: {
      mentalModel:
        "This is a subsequence check — meaning we just need the letters 'h', 'e', 'l', 'l', 'o' to appear in that exact order, even if junk letters sit between them. Think of keeping a finger pointed at the next letter of \"hello\" we are looking for. Walk through Vasya's string from left to right: whenever you spot the letter your finger is pointing at, slide your finger forward by one. If you reach the end of \"hello\", you win!",
      steps: [
        "Write down the target word \"hello\" and start a pointer index j = 0 (pointing at 'h').",
        "Walk through Vasya's string s one letter at a time from left to right.",
        "If the current letter matches the letter target[j], move j forward by 1 (and if j reaches 5, you've found all 5 letters — return true!).",
        "If you finish reading the whole string and j never reached 5, return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Typed Perfectly",
          inputSummary: '"hello"',
          walkthrough:
            "Every letter matches in order: 'h' (j=1), 'e' (j=2), 'l' (j=3), 'l' (j=4), 'o' (j=5). All 5 found → true.",
          answer: "true",
        },
        {
          level: "medium",
          title: "Right Letters, Wrong Order",
          inputSummary: '"hlelo"',
          walkthrough:
            "Scan for 'h' → found at position 0 (now looking for 'e'). Scan 'l' (skip), 'e' → found at position 2 (now looking for 'l'). Scan 'l' → found at position 3 (now looking for second 'l'). Scan 'o' (not 'l'). String ends with j = 4, still missing the second 'l' → false.",
          answer: "false",
        },
        {
          level: "hard",
          title: "Extra Noisy Letters Everywhere",
          inputSummary: '"ahhellllloou"',
          walkthrough:
            "Skip 'a', match 'h', skip second 'h', match 'e', match 'l', match second 'l', skip extra 'l's, match 'o'. We matched h-e-l-l-o in order (j hits 5) → true.",
          answer: "true",
        },
      ],
    },
    edgeCases: {
      summary:
        "Don't just check if the string contains the word \"hello\" unbroken — and don't just count letter frequencies ignoring order.",
      pitfalls: [
        {
          title: "Searching for One Unbroken \"hello\" Chunk",
          whyItFails:
            'Using .includes("hello") returns false for "ahhellllloou" because extra letters sit right inside the word, even though deleting those extras leaves "hello".',
          whatToGuard: "Walk letter by letter matching 'h', 'e', 'l', 'l', 'o' in order, skipping any letters in between.",
        },
      ],
    },
  },
  "cf-122a": {
    statement:
      "A \"lucky number\" is a positive number made ONLY of the digits 4 and 7 (like 4, 7, 44, 47, or 744). A number is \"almost lucky\" if it can be evenly divided (no remainder) by at least one lucky number — including itself! Given a whole number n between 1 and 1000, return true if n is almost lucky, and false otherwise.",
    runner: {
      functionName: "isAlmostLucky",
      kind: "standard",
      comparator: "exact",
      starterCode: `function isAlmostLucky(n) {\n  // Return true if n is divisible by any lucky number (digits only 4 and 7)\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 47",
          expectedDisplay: "true",
          args: [47],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 16",
          expectedDisplay: "true",
          args: [16],
          expected: true,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 78",
          expectedDisplay: "false",
          args: [78],
          expected: false,
        },
      ],
    },
    guide: {
      mentalModel:
        "Since n is at most 1000, you don't need any fancy number theory trick at all! There are only 14 lucky numbers up to 1000 (2 one-digit, 4 two-digit, and 8 three-digit numbers). You can just put all 14 of them in a short list and check whether any single one divides into n with zero remainder.",
      steps: [
        "Make a list of all lucky numbers from 1 to 1000: 4, 7, 44, 47, 74, 77, 444, 447, 474, 477, 744, 747, 774, and 777.",
        "Go through each lucky number in that list one by one.",
        "Divide n by that lucky number and check if the remainder is 0.",
        "If any lucky number divides evenly into n, return true right away; if none of them do, return false.",
      ],
      examples: [
        {
          level: "easy",
          title: "Divisible by 4",
          inputSummary: "n = 16",
          walkthrough:
            "Check the first lucky number, 4: 16 divided by 4 is 4 with remainder 0. Since 4 divides 16 evenly, return true.",
          answer: "true",
        },
        {
          level: "medium",
          title: "Looks Unlucky, Yet Divisible by 47!",
          inputSummary: "n = 799",
          walkthrough:
            "799 contains a 9, so it is not lucky itself. Keep checking the list: 799 / 4 = remainder 3, 799 / 7 = remainder 1, 799 / 44 = remainder 7, 799 / 47 = 17 with remainder 0! So return true.",
          answer: "true",
        },
        {
          level: "hard",
          title: "No Lucky Divisor Exists",
          inputSummary: "n = 78",
          walkthrough:
            "Test every lucky number up to 78 (4, 7, 44, 47, 74, 77): none of them divides 78 with remainder 0 (78 / 4 = 19 r2, 78 / 7 = 11 r1, 78 / 44 = 1 r34, 78 / 47 = 1 r31, 78 / 74 = 1 r4, 78 / 77 = 1 r1). Return false.",
          answer: "false",
        },
      ],
    },
    edgeCases: {
      summary:
        "Don't stop after checking only 4 and 7 — multi-digit lucky numbers like 47, 74, and 444 can divide n evenly too!",
      pitfalls: [
        {
          title: "Only Checking Divisibility by 4 and 7",
          whyItFails:
            "A number like 94 (47 * 2) or 799 (47 * 17) is not divisible by 4 or 7, yet it IS divisible by the lucky number 47.",
          whatToGuard: "Check divisibility against ALL 14 lucky numbers up to 1000 (or every divisor <= n that contains only 4s and 7s).",
        },
      ],
    },
  },
  "cf-479a": {
    statement:
      "You are given three positive whole numbers a, b, and c (each from 1 to 10). Keeping them in that exact order (a, then b, then c), you may put '+' or '*' signs between them and add parentheses anywhere you like. Return the BIGGEST total value you can make.",
    runner: {
      functionName: "maxArithmeticExpression",
      kind: "standard",
      comparator: "exact",
      starterCode: `function maxArithmeticExpression(a, b, c) {\n  // Max value inserting +, *, and parentheses keeping order a, b, c\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "a = 1, b = 2, c = 3",
          expectedDisplay: "9",
          args: [1, 2, 3],
          expected: 9,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "a = 2, b = 10, c = 3",
          expectedDisplay: "60",
          args: [2, 10, 3],
          expected: 60,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "a = 1, b = 1, c = 1",
          expectedDisplay: "3",
          args: [1, 1, 1],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Because there are only three numbers and two operators ('+' and '*'), you don't need to be clever with if-statements at all! There are only 6 distinct ways to write them with symbols and parentheses. Just calculate all 6 results and return whichever one is the biggest.",
      steps: [
        "Compute the two all-same-sign options: a + b + c, and a * b * c.",
        "Compute the two grouped options: (a + b) * c, and a * (b + c).",
        "Compute the two ungrouped mixed options: a + b * c, and a * b + c.",
        "Return the largest number among all 6 values.",
      ],
      examples: [
        {
          level: "easy",
          title: "When Every Number Is 1",
          inputSummary: "1, 1, 1",
          walkthrough:
            "Try all 6: 1+1+1 = 3, 1*1*1 = 1, (1+1)*1 = 2, 1*(1+1) = 2, 1+1*1 = 2, 1*1+1 = 2. Adding beats multiplying completely here, giving 3.",
          answer: "3",
        },
        {
          level: "medium",
          title: "A 1 Sitting at the End",
          inputSummary: "10, 10, 1",
          walkthrough:
            "Multiplying everything gives 10 * 10 * 1 = 100. Adding the 1 to the 10 first with parentheses gives 10 * (10 + 1) = 10 * 11 = 110! That beats every other option.",
          answer: "110",
        },
        {
          level: "hard",
          title: "A 1 Sitting in the Middle",
          inputSummary: "2, 1, 5",
          walkthrough:
            "Compare the top candidates: 2*1*5 = 10, 2*(1+5) = 12, and (2+1)*5 = 3*5 = 15. Adding 1 to the smaller number (2) before multiplying by the bigger number (5) wins with 15.",
          answer: "15",
        },
      ],
    },
    edgeCases: {
      summary:
        "Don't reorder the numbers — and never assume multiplying everything always wins, because the number 1 helps way more when added first.",
      pitfalls: [
        {
          title: "Assuming Multiply Always Gives the Biggest Answer",
          whyItFails:
            "Multiplying by 1 wastes the 1 completely (for example, 10 * 10 * 1 = 100 is smaller than 10 * (10 + 1) = 110).",
          whatToGuard: "Simply compute all 6 possible ways to combine a, b, and c and take the maximum.",
        },
      ],
    },
  },
  "cf-131a": {
    statement:
      "Someone accidentally left Caps Lock on while typing a word. We apply the Caps Lock fix ONLY if: every single letter in the word is uppercase (like \"HTTP\"), OR every letter EXCEPT the very first one is uppercase (like \"cAPS\"). When that happens, flip every letter's case (uppercase becomes lowercase, lowercase becomes uppercase). Otherwise, return the word untouched.",
    runner: {
      functionName: "fixCapsLock",
      kind: "standard",
      comparator: "exact",
      starterCode: `function fixCapsLock(word) {\n  // Flip all letters' case iff word[1..] are all uppercase\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: 'word = "cAPS"',
          expectedDisplay: '"Caps"',
          args: ["cAPS"],
          expected: "Caps",
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: 'word = "Lock"',
          expectedDisplay: '"Lock"',
          args: ["Lock"],
          expected: "Lock",
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: 'word = "HTTP"',
          expectedDisplay: '"http"',
          args: ["HTTP"],
          expected: "http",
        },
      ],
    },
    guide: {
      mentalModel:
        "Both of those rules are really saying the exact same simple thing! Whether the first letter is uppercase (\"HTTP\") or lowercase (\"cAPS\"), we don't even care about the first letter when deciding whether to fix the word. All that matters is: is every letter from the SECOND letter to the end uppercase? If yes, flip every letter in the whole word (including the first one); if no, leave the word alone.",
      steps: [
        "Grab the tail of the word — everything starting from the second letter (index 1) to the end.",
        "Check if that tail is identical to its all-uppercase version.",
        "If NO, return the original word untouched.",
        "If YES, build a new word where every uppercase letter becomes lowercase and every lowercase letter becomes uppercase, and return it.",
      ],
      examples: [
        {
          level: "easy",
          title: "A Single Lowercase Letter",
          inputSummary: '"a"',
          walkthrough:
            'The tail after index 0 is empty "". An empty string trivially equals its uppercase version "". So we trigger the fix and flip "a" to "A".',
          answer: '"A"',
        },
        {
          level: "medium",
          title: "Classic Accidental Caps Lock",
          inputSummary: '"cAPS"',
          walkthrough:
            'The tail is "APS". Is "APS" all uppercase? Yes! So flip every letter: "c" → "C", "A" → "a", "P" → "p", "S" → "s", giving "Caps".',
          answer: '"Caps"',
        },
        {
          level: "hard",
          title: "One Lowercase Letter in the Tail",
          inputSummary: '"cAPs"',
          walkthrough:
            'The tail is "APs". Its all-uppercase version is "APS", which does NOT match "APs". So the fix does NOT trigger, and we return "cAPs" unchanged.',
          answer: '"cAPs"',
        },
      ],
    },
    edgeCases: {
      summary:
        "An all-uppercase word like \"HTTP\" DOES trigger the fix and flips completely to lowercase \"http\".",
      pitfalls: [
        {
          title: "Forgetting Words That Are ALL Uppercase",
          whyItFails:
            'If you require the first letter to be lowercase, you miss words like "HTTP" or "Z", which are supposed to flip to "http" and "z".',
          whatToGuard: "Only test whether the characters from index 1 to the end are all uppercase — ignore index 0 during the check.",
        },
      ],
    },
  },
  "cf-230a": {
    statement:
      "Kirito starts with strength s and needs to defeat a list of dragons in ANY order he chooses. Each dragon is given as [dragonStrength, bonus]. To beat a dragon, Kirito's current strength must be STRICTLY greater than dragonStrength — if he wins, he levels up and gains +bonus strength for the rest of the fights. Return true if Kirito can beat every dragon, and false if he gets stuck.",
    runner: {
      functionName: "canDefeatAllDragons",
      kind: "standard",
      comparator: "exact",
      starterCode: `function canDefeatAllDragons(s, dragons) {\n  // Each dragon is [x, y]; fight in optimal order to clear all\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "s = 2, dragons = [[1,99],[100,0]]",
          expectedDisplay: "true",
          args: [
            2,
            [
              [1, 99],
              [100, 0],
            ],
          ],
          expected: true,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "s = 10, dragons = [[100,100]]",
          expectedDisplay: "false",
          args: [10, [[100, 100]]],
          expected: false,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "s = 5, dragons = [[6,10],[4,3]]",
          expectedDisplay: "true",
          args: [
            5,
            [
              [6, 10],
              [4, 3],
            ],
          ],
          expected: true,
        },
      ],
    },
    guide: {
      mentalModel:
        "Since beating ANY dragon only makes Kirito stronger (bonuses are never negative), there is zero downside to grabbing every easy win right away! That's a classic greedy rule: always fight the weakest remaining dragon first. Every time you beat one, you collect its strength bonus, giving you the highest possible strength before facing the tougher dragons ahead.",
      steps: [
        "Make a copy of the dragons list and sort it from weakest dragon to strongest dragon (by dragonStrength, the first number in each pair).",
        "Walk through the sorted dragons one by one.",
        "If Kirito's current strength s is less than or equal to the dragon's strength, he loses — immediately return false.",
        "Otherwise Kirito wins! Add the dragon's bonus (the second number) to s and move on to the next dragon.",
        "If he defeats every dragon in the list, return true.",
      ],
      examples: [
        {
          level: "easy",
          title: "Tied Strength Means You Lose",
          inputSummary: "s = 10, dragons = [[10,5]]",
          walkthrough:
            "Kirito's strength is 10, and the dragon's strength is 10. Because Kirito must be STRICTLY stronger than the dragon (10 is not > 10), he loses — return false.",
          answer: "false",
        },
        {
          level: "medium",
          title: "Beat the Weak One to Level Up",
          inputSummary: "s = 5, dragons = [[6,10],[4,3]]",
          walkthrough:
            "Sort weakest first: [[4, 3], [6, 10]]. First fight [4, 3]: 5 > 4, Kirito wins and grows to 5 + 3 = 8! Next fight [6, 10]: 8 > 6, Kirito wins! All dragons defeated → true.",
          answer: "true",
        },
        {
          level: "hard",
          title: "Not Enough Bonus to Reach the Boss",
          inputSummary: "s = 3, dragons = [[2,1],[5,10]]",
          walkthrough:
            "Already sorted weakest first. Fight [2, 1]: 3 > 2, Kirito wins and grows to 3 + 1 = 4. Next fight [5, 10]: 4 is NOT greater than 5, so Kirito gets stuck → false.",
          answer: "false",
        },
      ],
    },
    edgeCases: {
      summary:
        "Kirito must be STRICTLY stronger than a dragon — tying a dragon's strength means losing that fight.",
      pitfalls: [
        {
          title: "Letting Kirito Win on a Tie",
          whyItFails:
            "If you stop only when s < dragonStrength, a fight with s = 10 against dragon [10, 5] wrongly counts as a win.",
          whatToGuard: "Return false whenever s <= dragon[0] (and remember to sort dragons by dragon[0] first).",
        },
      ],
    },
  },
  "cf-339b": {
    statement:
      "There are n houses arranged in a one-way circle, numbered 1, 2, ..., n going clockwise (so after house n comes house 1 again). You start at house 1 and can ONLY move forward clockwise, taking 1 unit of time to walk to the next house. Given a list of houses you must visit in exact order, return the total time it takes to finish all tasks.",
    runner: {
      functionName: "ringroadTravelTime",
      kind: "standard",
      comparator: "exact",
      starterCode: `function ringroadTravelTime(n, tasks) {\n  // Start at house 1 moving clockwise through tasks in order\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "n = 4, tasks = [3,2,3]",
          expectedDisplay: "6",
          args: [4, [3, 2, 3]],
          expected: 6,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "n = 4, tasks = [2,3,3]",
          expectedDisplay: "2",
          args: [4, [2, 3, 3]],
          expected: 2,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "n = 5, tasks = [1,1,1]",
          expectedDisplay: "0",
          args: [5, [1, 1, 1]],
          expected: 0,
        },
      ],
    },
    guide: {
      mentalModel:
        "Picture moving forward around a clock face — you are never allowed to walk backwards! To walk from your current house to the next house, there are only two cases. If the target house number is ahead of you (or the exact same house), just subtract: target minus current. If the target house number is smaller than where you are now, you have to keep walking forward past house n and wrap around back to 1: that takes (n - current) steps to reach n, plus target steps to get around to the target.",
      steps: [
        "Start at currentHouse = 1 and totalTime = 0.",
        "For each nextHouse in the tasks list, check where it sits relative to currentHouse.",
        "If nextHouse >= currentHouse, add (nextHouse - currentHouse) to totalTime (if they are equal, this neatly adds 0!).",
        "If nextHouse < currentHouse, you must wrap around past house n, so add (n - currentHouse + nextHouse) to totalTime.",
        "Update currentHouse = nextHouse, and return totalTime after all tasks are done.",
      ],
      examples: [
        {
          level: "easy",
          title: "Never Leaving House 1",
          inputSummary: "n = 5, tasks = [1,1,1]",
          walkthrough:
            "You start at house 1. First task is house 1 (1 - 1 = 0 time). Second task is house 1 (0 time). Third task is house 1 (0 time). Total time = 0.",
          answer: "0",
        },
        {
          level: "medium",
          title: "Wrapping Around Once",
          inputSummary: "n = 4, tasks = [3,2,3]",
          walkthrough:
            "Start at 1. Move 1 → 3: 3 - 1 = 2 steps. Move 3 → 2 (must wrap past 4 → 1 → 2): (4 - 3) + 2 = 3 steps. Move 2 → 3: 3 - 2 = 1 step. Total = 2 + 3 + 1 = 6.",
          answer: "6",
        },
        {
          level: "hard",
          title: "Wrapping Back to House 1",
          inputSummary: "n = 10, tasks = [10,1,10]",
          walkthrough:
            "Start at 1. Move 1 → 10: 10 - 1 = 9 steps. Move 10 → 1 (wrap right around): (10 - 10) + 1 = 1 step. Move 1 → 10: 10 - 1 = 9 steps. Total = 9 + 1 + 9 = 19.",
          answer: "19",
        },
      ],
    },
    edgeCases: {
      summary:
        "You start at house 1 (not 0), and staying at the same house for two tasks in a row costs 0 time — not a full lap around the circle.",
      pitfalls: [
        {
          title: "Starting at House 0 Instead of 1",
          whyItFails:
            "Because houses are numbered 1 through n and you begin at house 1, starting your variable at 0 adds 1 phantom step to the very first task.",
          whatToGuard: "Always initialize currentHouse = 1, and use >= so repeating the same house adds 0.",
        },
      ],
    },
  },
  "cf-579a": {
    statement:
      "You have an empty box and want to end up with EXACTLY x bacteria inside it. Every night, every bacterium already in the box splits in two (doubling the count). On any morning, you may also drop in 1 brand-new bacterium yourself. Return the fewest total bacteria you need to manually add over all mornings to reach exactly x.",
    runner: {
      functionName: "minAddedBacteria",
      kind: "standard",
      comparator: "exact",
      starterCode: `function minAddedBacteria(x) {\n  // Minimum manually added bacteria to eventually obtain x\n  \n}`,
      visibleTestCases: [
        {
          id: "vis-1",
          label: "Case 1",
          inputDisplay: "x = 5",
          expectedDisplay: "2",
          args: [5],
          expected: 2,
        },
        {
          id: "vis-2",
          label: "Case 2",
          inputDisplay: "x = 8",
          expectedDisplay: "1",
          args: [8],
          expected: 1,
        },
        {
          id: "vis-3",
          label: "Case 3",
          inputDisplay: "x = 7",
          expectedDisplay: "3",
          args: [7],
          expected: 3,
        },
      ],
    },
    guide: {
      mentalModel:
        "Think backwards from your target x! If x is even, you can reach it completely free by doubling x / 2 from the day before — no new bacterium needed today! If x is odd, doubling can never produce an odd number, so you MUST have dropped in 1 bacterium today (making the count even again so you can divide by 2). Doing this over and over actually counts how many 1s appear when you write x in binary (base 2)!",
      steps: [
        "Start an additions counter at 0.",
        "Repeat while x is greater than 0:",
        "If x is odd (remainder 1 when divided by 2), add 1 to your counter — that means you had to place 1 bacterium manually.",
        "Divide x by 2 and round down (undoing one night of doubling).",
        "When x reaches 0, return your additions counter.",
      ],
      examples: [
        {
          level: "easy",
          title: "A Perfect Power of Two",
          inputSummary: "x = 8",
          walkthrough:
            "Work backwards: 8 is even → 4 (even) → 2 (even) → 1 (odd! +1) → 0. Only 1 manual bacterium needed: drop in 1, and let it double 1 → 2 → 4 → 8.",
          answer: "1",
        },
        {
          level: "medium",
          title: "Two Manual Additions",
          inputSummary: "x = 5",
          walkthrough:
            "Work backwards: 5 is odd (+1, down to 4 → halve to 2); 2 is even (halve to 1); 1 is odd (+1, halve down to 0). In binary, 5 is 101 (two 1s). Answer: 2 bacteria added.",
          answer: "2",
        },
        {
          level: "hard",
          title: "Odd Every Step of the Way",
          inputSummary: "x = 15",
          walkthrough:
            "Work backwards: 15 is odd (+1 → 7), 7 is odd (+1 → 3), 3 is odd (+1 → 1), 1 is odd (+1 → 0). Every single step needed 1 extra bacterium (15 in binary is 1111, four 1s), giving 4.",
          answer: "4",
        },
      ],
    },
    edgeCases: {
      summary:
        "Halving with regular division (rounding down) avoids subtle bit-shift surprises on very large numbers.",
      pitfalls: [
        {
          title: "Signed Bit-Shift Trouble on Huge Numbers",
          whyItFails:
            "In JavaScript, using the signed right-shift operator (>>) on numbers of 2^31 or bigger treats the number as negative and can loop forever.",
          whatToGuard: "Divide by 2 with Math.floor(x / 2) and check oddness with x % 2 === 1.",
        },
      ],
    },
  },
};
