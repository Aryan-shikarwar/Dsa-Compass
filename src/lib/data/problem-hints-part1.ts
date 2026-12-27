import type { ProblemHintGuide } from "./problem-guides-types";

export const PROBLEM_HINTS_PART_1: Record<string, ProblemHintGuide> = {
  "two-sum": {
    mentalModel:
      "Instead of checking every pair of numbers from scratch, walk through the list once and keep a mental notebook of every number you have already seen along with its position. For each new number, ask: what exact partner number would complete the target sum? If that partner is already in your notebook, you have your answer immediately.",
    steps: [
      "Keep a lookup table mapping each previously seen value to its index.",
      "For each element, subtract it from the target to find the needed partner.",
      "If the needed partner is already in your lookup table, return both positions.",
      "Otherwise, record the current number and its position, then move on.",
    ],
    examples: [
      {
        level: "easy",
        title: "Simple Positive Numbers",
        inputSummary: "Numbers: 2, 7, 11, 15 | Target: 9",
        walkthrough:
          "Start at 2 (position 0): needs 7 to reach 9 — not seen yet, write down 2 at position 0. Move to 7 (position 1): needs 2 — and 2 is already in the notebook at position 0!",
        answer: "Positions 0 and 1",
      },
      {
        level: "medium",
        title: "Duplicate Values",
        inputSummary: "Numbers: 3, 3, 4 | Target: 6",
        walkthrough:
          "At the first 3 (position 0), partner 3 is not recorded yet, so record 3 at position 0. At the second 3 (position 1), we check before recording and find the first 3 already at position 0 — avoiding pairing an element with itself.",
        answer: "Positions 0 and 1",
      },
      {
        level: "hard",
        title: "Negatives and Unsorted Order",
        inputSummary: "Numbers: -4, 10, 1, -2, 8 | Target: 6",
        walkthrough:
          "Check -4 (needs 10) -> save -4. Check 10 (needs -4) -> -4 is already saved at position 0! Subtraction works identically with negative values, finding the pair in one single pass.",
        answer: "Positions 0 and 1",
      },
    ],
  },
  "best-time-to-buy-and-sell-stock": {
    mentalModel:
      "You must buy before you sell. As you move day by day from left to right, track the cheapest buying price seen so far. On every new day, imagine selling today and check how much profit that gives compared to that cheapest past day.",
    steps: [
      "Track the lowest price seen up to the current day.",
      "Initialize your best profit to zero (in case prices only fall).",
      "On each day, update the lowest price if today is cheaper.",
      "Otherwise, compute today's profit against that lowest price and keep the maximum.",
    ],
    examples: [
      {
        level: "easy",
        title: "Clear Dip Then Peak",
        inputSummary: "Prices: 7, 1, 5, 3, 6, 4",
        walkthrough:
          "Lowest seen starts at 7, then drops to 1 on day 2. Selling at 5 gives 4, selling at 3 gives 2, and selling at 6 gives 5. That 5 is the best possible profit.",
        answer: "Profit of 5 (buy at 1, sell at 6)",
      },
      {
        level: "medium",
        title: "Early Profit Before a Deeper Dip",
        inputSummary: "Prices: 5, 8, 2, 4",
        walkthrough:
          "Buy at 5, sell at 8 for profit 3. Later price drops to 2 (new lowest), then rises to 4 (profit 2). Because we remembered the best profit of 3, we do not lose it when updating the lowest price.",
        answer: "Profit of 3",
      },
      {
        level: "hard",
        title: "Strictly Falling Market",
        inputSummary: "Prices: 9, 7, 4, 3, 1",
        walkthrough:
          "Every day is cheaper than the last, so the lowest price keeps updating and no selling day beats a previous buying day. Keeping the best profit floor at zero guarantees we choose not to trade.",
        answer: "Profit of 0",
      },
    ],
  },
  "contains-duplicate": {
    mentalModel:
      "Imagine checking IDs at a door: keep a guestbook of everyone who has already entered. The moment someone arrives whose ID is already in the guestbook, you immediately know there is a duplicate.",
    steps: [
      "Create an empty set to remember values already encountered.",
      "Scan the numbers one by one.",
      "If the current number is already in the set, stop and report true.",
      "Otherwise add it to the set; if you finish the whole list, report false.",
    ],
    examples: [
      {
        level: "easy",
        title: "Immediate Repeat",
        inputSummary: "Numbers: 1, 2, 3, 1",
        walkthrough:
          "See 1, 2, 3 and add each to the guestbook. When the second 1 arrives, it is already inside, so we stop early.",
        answer: "True",
      },
      {
        level: "medium",
        title: "All Distinct Values",
        inputSummary: "Numbers: 4, 1, 7, 9, 2",
        walkthrough:
          "Each number is checked against the guestbook and added once. After inspecting all five elements without any collision, we conclude all elements are unique.",
        answer: "False",
      },
      {
        level: "hard",
        title: "Negative Numbers and Zeroes",
        inputSummary: "Numbers: -5, 0, 12, -1, 0",
        walkthrough:
          "Sets distinguish -5 from 5 and track 0 accurately. On the second 0 at the very end, the collision triggers immediately without needing to sort.",
        answer: "True",
      },
    ],
  },
  "valid-anagram": {
    mentalModel:
      "Two words are anagrams if and only if they contain the exact same bag of letters in the exact same quantities. Think of counting tiles in Scrabble: add one tile for each letter in the first word, then remove one tile for each letter in the second word—at the end every letter bin should be zero.",
    steps: [
      "First check if both words have the same length; if not, they cannot be anagrams.",
      "Count how many times each character appears in the first word.",
      "Walk through the second word and subtract one from that character's count.",
      "If any count drops below zero, return false; otherwise all counts balance to zero.",
    ],
    examples: [
      {
        level: "easy",
        title: "Classic Anagram",
        inputSummary: "First: 'anagram' | Second: 'nagaram'",
        walkthrough:
          "Both have 7 letters. Counting gives three a's and one each of n, g, r, m. Subtracting every letter of 'nagaram' brings every bin cleanly back to zero.",
        answer: "True",
      },
      {
        level: "medium",
        title: "Same Letters, Different Counts",
        inputSummary: "First: 'aacc' | Second: 'ccac'",
        walkthrough:
          "First word has two a's and two c's. Second word tries to subtract three c's. On the third c, the c-bin goes negative, catching the mismatch right away.",
        answer: "False",
      },
      {
        level: "hard",
        title: "Single-Letter Difference in Long Words",
        inputSummary: "First: 'listenings' | Second: 'silentingz'",
        walkthrough:
          "Lengths match at 10. Almost every letter cancels out, until the final 'z' is encountered with zero remaining budget in the z-bin.",
        answer: "False",
      },
    ],
  },
  "group-anagrams": {
    mentalModel:
      "Every family of anagrams shares one unique fingerprint: when you arrange a word's letters alphabetically (or list its 26 letter counts), every anagram produces the exact same signature. Use that signature as a folder label and drop each word into its matching folder.",
    steps: [
      "Prepare a dictionary of folders keyed by anagram signature.",
      "For each word, build its canonical signature (sorted letters or letter-count key).",
      "Append the original word into the folder matching that signature.",
      "Return all folders as your grouped lists.",
    ],
    examples: [
      {
        level: "easy",
        title: "Distinct Small Words",
        inputSummary: "Words: 'eat', 'tea', 'tan', 'ate', 'nat', 'bat'",
        walkthrough:
          "'eat', 'tea', and 'ate' all sort to 'aet', so they land in one folder. 'tan' and 'nat' sort to 'ant'. 'bat' sorts to 'abt' alone.",
        answer: "3 groups: [eat, tea, ate], [tan, nat], [bat]",
      },
      {
        level: "medium",
        title: "Empty Strings and Single Characters",
        inputSummary: "Words: '', '', 'a'",
        walkthrough:
          "Both empty strings produce an empty signature and land together in one folder, while 'a' gets its own folder.",
        answer: "2 groups: ['', ''], ['a']",
      },
      {
        level: "hard",
        title: "Repeated-Character Traps",
        inputSummary: "Words: 'abb', 'aab', 'bab', 'bba'",
        walkthrough:
          "'abb', 'bab', and 'bba' all share the signature '1 a, 2 b' and group together, whereas 'aab' has '2 a, 1 b' and stays separate despite using the same alphabet.",
        answer: "2 groups: [abb, bab, bba] and [aab]",
      },
    ],
  },
  "top-k-frequent-elements": {
    mentalModel:
      "First count how often each number appears. Now imagine hanging labeled buckets on a wall numbered 1 up to the total length of the list, where bucket F holds every number that appeared F times. Walking the wall from highest bucket down collects the top K winners without even sorting.",
    steps: [
      "Count the frequency of every unique number in a frequency map.",
      "Create buckets indexed by frequency from 1 to list length.",
      "Place each unique number into the bucket matching its frequency.",
      "Collect numbers starting from the highest frequency bucket until you have K items.",
    ],
    examples: [
      {
        level: "easy",
        title: "Clear Frequency Ranking",
        inputSummary: "Numbers: 1, 1, 1, 2, 2, 3 | K: 2",
        walkthrough:
          "Counts are 1->3, 2->2, 3->1. Bucket 3 holds [1], bucket 2 holds [2], bucket 1 holds [3]. Reading from the top buckets yields 1 and 2.",
        answer: "1 and 2",
      },
      {
        level: "medium",
        title: "Negative Values Mixed In",
        inputSummary: "Numbers: -1, -1, 4, 4, 4, 0 | K: 2",
        walkthrough:
          "Bucket 3 holds [4] and bucket 2 holds [-1]. Frequency buckets work identically regardless of whether numbers are negative, zero, or huge.",
        answer: "4 and -1",
      },
      {
        level: "hard",
        title: "K Equals All Unique Elements",
        inputSummary: "Numbers: 5, 3, 1, 1, 3, 5, 7 | K: 4",
        walkthrough:
          "Bucket 2 holds [5, 3, 1] and bucket 1 holds [7]. Scanning down collects all three from bucket 2 and finishes with 7 from bucket 1.",
        answer: "5, 3, 1, 7",
      },
    ],
  },
  "product-of-array-except-self": {
    mentalModel:
      "Division is off-limits, so split each position's answer into two halves: everything to its left multiplied together, times everything to its right multiplied together. One sweep left-to-right fills in all left products; a second sweep right-to-left multiplies in all right products.",
    steps: [
      "Initialize an answer list where each slot starts at 1.",
      "Sweep left-to-right carrying a running prefix product, storing it before multiplying the current value.",
      "Sweep right-to-left carrying a running suffix product, multiplying it into each answer slot.",
      "This avoids division completely, even when zeroes appear.",
    ],
    examples: [
      {
        level: "easy",
        title: "Standard Positive List",
        inputSummary: "Numbers: 1, 2, 3, 4",
        walkthrough:
          "Left sweep produces [1, 1, 2, 6]. Right sweep multiplies suffixes [24, 12, 4, 1] into those slots.",
        answer: "24, 12, 8, 6",
      },
      {
        level: "medium",
        title: "Contains a Single Zero",
        inputSummary: "Numbers: -1, 1, 0, -3, 3",
        walkthrough:
          "Every slot except the zero position includes 0 in either its left or right product, becoming 0. The zero slot multiplies (-1 * 1) from the left with (-3 * 3) from the right, giving 9.",
        answer: "0, 0, 9, 0, 0",
      },
      {
        level: "hard",
        title: "Contains Two Zeroes",
        inputSummary: "Numbers: 0, 4, 0, 2",
        walkthrough:
          "Because there are two zeroes, every single slot has at least one other zero on its left or right, so every position naturally evaluates to zero without any divide-by-zero edge case.",
        answer: "0, 0, 0, 0",
      },
    ],
  },
  "longest-consecutive-sequence": {
    mentalModel:
      "Put all numbers into a set for instant lookup. A number is only the true start of a consecutive streak if (number - 1) is NOT in the set. Only count forward from true streak starters—that way every number is touched at most twice total.",
    steps: [
      "Insert all numbers into a set (removing duplicates automatically).",
      "Loop through each unique number in the set.",
      "Skip it if (number - 1) exists, because it belongs to an earlier streak.",
      "Otherwise count upward (number + 1, number + 2, ...) while present and record the longest streak.",
    ],
    examples: [
      {
        level: "easy",
        title: "One Clear Run",
        inputSummary: "Numbers: 100, 4, 200, 1, 3, 2",
        walkthrough:
          "100 has no 99 -> streak 1. 200 has no 199 -> streak 1. 4, 3, 2 all have a smaller neighbor so we skip them! Only 1 has no 0, so it counts 1->2->3->4 for length 4.",
        answer: "4",
      },
      {
        level: "medium",
        title: "Duplicates Inside a Sequence",
        inputSummary: "Numbers: 0, 3, 7, 2, 5, 8, 4, 6, 0, 1",
        walkthrough:
          "The set collapses duplicate zeroes into one. Starting only at 0 (no -1), it walks cleanly from 0 through 8.",
        answer: "9",
      },
      {
        level: "hard",
        title: "Negative-to-Positive Bridge",
        inputSummary: "Numbers: -3, -2, -1, 0, 1, 10",
        walkthrough:
          "-3 has no -4, so it begins counting across zero: -3, -2, -1, 0, 1, finding a length-5 bridge.",
        answer: "5",
      },
    ],
  },
  "valid-palindrome": {
    mentalModel:
      "Place one finger at the very beginning of the text and one finger at the very end. Move them toward each other, skipping any punctuation or spaces, and compare the lowercase letters they point to—if they ever disagree, it is not a palindrome.",
    steps: [
      "Set a left pointer at the start and a right pointer at the end.",
      "Advance left past any non-alphanumeric character; move right backward past any non-alphanumeric character.",
      "Compare the two characters case-insensitively.",
      "If they differ, return false; if the pointers meet or cross, return true.",
    ],
    examples: [
      {
        level: "easy",
        title: "Sentence With Punctuation",
        inputSummary: "Text: 'A man, a plan, a canal: Panama'",
        walkthrough:
          "Left reads 'a', right skips nothing and reads 'a'. Left skips space, reads 'm', right reads 'm', continuing inward cleanly until the middle.",
        answer: "True",
      },
      {
        level: "medium",
        title: "Numbers Included",
        inputSummary: "Text: '0P'",
        walkthrough:
          "Zero is alphanumeric! Left points to '0' and right points to 'p'. They do not match, catching a classic trap where people forget digits count.",
        answer: "False",
      },
      {
        level: "hard",
        title: "Only Punctuation and Spaces",
        inputSummary: "Text: '   .,!?!   '",
        walkthrough:
          "Both pointers skip past all punctuation until they cross without finding any mismatched characters, making an empty cleaned string a valid palindrome.",
        answer: "True",
      },
    ],
  },
  "3sum": {
    mentalModel:
      "Sort the numbers first. Fix one number as an anchor, then use two inward-moving pointers on the remaining right-hand slice to find pairs summing to the negative of your anchor. Skipping identical neighboring values at both the anchor and the pointers prevents duplicate triplets.",
    steps: [
      "Sort the array in ascending order.",
      "Loop an anchor index from left to right, skipping duplicate anchor values.",
      "Run left and right pointers inward on the rest of the array to hit target = -anchor.",
      "When a triplet sums to zero, save it and slide both pointers past duplicates.",
    ],
    examples: [
      {
        level: "easy",
        title: "Standard Mixed List",
        inputSummary: "Numbers: -1, 0, 1, 2, -1, -4",
        walkthrough:
          "Sorted: -4, -1, -1, 0, 1, 2. Anchor -4 finds nothing. Anchor -1 pairs with (0, 1) and (-1, 2). The second -1 anchor is skipped to avoid repeating [-1, 0, 1].",
        answer: "[-1, -1, 2] and [-1, 0, 1]",
      },
      {
        level: "medium",
        title: "All Zeroes",
        inputSummary: "Numbers: 0, 0, 0, 0",
        walkthrough:
          "First 0 anchor finds (0, 0) summing to 0. All subsequent 0 anchors match the previous anchor and are skipped immediately.",
        answer: "[0, 0, 0]",
      },
      {
        level: "hard",
        title: "Impossible Target (All Positive)",
        inputSummary: "Numbers: 1, 2, 3, 4",
        walkthrough:
          "As soon as the sorted anchor exceeds 0, three positive numbers can never sum to zero, so we can stop early immediately.",
        answer: "No triplets (empty)",
      },
    ],
  },
  "container-with-most-water": {
    mentalModel:
      "Start as wide as possible with one wall at the left end and one at the right end. The water level is limited by the shorter wall. Moving the taller wall inward can only shrink the width without raising the water limit, so always move the shorter wall inward hoping to find a taller one.",
    steps: [
      "Place left pointer at index 0 and right pointer at the end.",
      "Compute area as (right - left) multiplied by the shorter of the two heights.",
      "Update your maximum area seen so far.",
      "Move whichever pointer has the smaller height one step inward until they meet.",
    ],
    examples: [
      {
        level: "easy",
        title: "Tall Outer Pillars",
        inputSummary: "Heights: 1, 8, 6, 2, 5, 4, 8, 3, 7",
        walkthrough:
          "Left starts at 1 (moves right to 8). Now 8 vs 7 has width 7 and min height 7 = 49. Moving 7 inward finds smaller heights, so 49 stays the winner.",
        answer: "49",
      },
      {
        level: "medium",
        title: "Narrow Tall Center vs Wide Short Ends",
        inputSummary: "Heights: 2, 1, 10, 10, 1, 2",
        walkthrough:
          "Ends give width 5 * height 2 = 10. Moving inward reaches the two 10s at width 1 * height 10 = 10—either way our greedy inward move checks both!",
        answer: "10",
      },
      {
        level: "hard",
        title: "Zero-Height Gaps",
        inputSummary: "Heights: 0, 5, 0, 0, 5, 0",
        walkthrough:
          "Outer zeroes yield 0 area and immediately step inward to the two 5s, giving width 3 * height 5 = 15.",
        answer: "15",
      },
    ],
  },
  "trapping-rain-water": {
    mentalModel:
      "Water above any bar depends on the tallest wall on its left AND the tallest wall on its right—specifically the smaller of those two peaks minus the bar's own height. Using two inward pointers, whichever side currently has the smaller outer peak already knows its limiting water level for sure.",
    steps: [
      "Start left and right pointers at the two ends, tracking leftMax and rightMax.",
      "If leftMax <= rightMax, advance left: update leftMax and add (leftMax - height[left]) water.",
      "Otherwise step right inward: update rightMax and add (rightMax - height[right]) water.",
      "Stop when left and right meet.",
    ],
    examples: [
      {
        level: "easy",
        title: "Single Valley",
        inputSummary: "Heights: 3, 0, 2, 0, 4",
        walkthrough:
          "Left peak is 3, right peak is 4. Every position between them fills up to height 3: capturing 3, then 1, then 3 units.",
        answer: "7",
      },
      {
        level: "medium",
        title: "Multi-Basin Skyline",
        inputSummary: "Heights: 0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1",
        walkthrough:
          "Because the smaller outer boundary always guarantees no lower leak on that side, each step safely sums 1 + 1 + 2 + 1 + 1 across the basins.",
        answer: "6",
      },
      {
        level: "hard",
        title: "Pyramid With Zero Trapped Water",
        inputSummary: "Heights: 1, 2, 5, 3, 1",
        walkthrough:
          "Water spills right off both sides of a single central peak: every step raises its side's max to the current height, adding zero trapped water.",
        answer: "0",
      },
    ],
  },
  "longest-substring-without-repeating-characters": {
    mentalModel:
      "Imagine a stretchy window sliding across the string. Expand the right edge one letter at a time. Whenever the new letter is already inside your window, jump the left edge right past the previous occurrence of that letter so the window stays duplicate-free.",
    steps: [
      "Track the last seen index of every character.",
      "Expand the right edge across the string.",
      "If the current character was seen inside the current window, move left to (lastSeen + 1).",
      "Update the character's last seen index and record the largest window size.",
    ],
    examples: [
      {
        level: "easy",
        title: "Repeating Pattern",
        inputSummary: "Text: 'abcabcbb'",
        walkthrough:
          "Window grows to 'abc' (length 3). Next 'a' forces left past the old 'a', keeping length 3. Longest stays 3.",
        answer: "3",
      },
      {
        level: "medium",
        title: "All Identical Letters",
        inputSummary: "Text: 'bbbbb'",
        walkthrough:
          "Every new 'b' immediately pushes the left pointer to match the right pointer, keeping the window at length 1.",
        answer: "1",
      },
      {
        level: "hard",
        title: "Stale Character Earlier Than Left",
        inputSummary: "Text: 'abba'",
        walkthrough:
          "When 'b' repeats at index 2, left jumps to index 2. When 'a' appears at index 3, its old position 0 is BEFORE left (2), so left must NEVER move backward!",
        answer: "2",
      },
    ],
  },
  "longest-repeating-character-replacement": {
    mentalModel:
      "A window is valid if (window size minus count of its most frequent letter) is at most K—meaning K edits can turn every other letter in the window into that dominant letter. Expand right; if too many replacements are needed, slide left by one.",
    steps: [
      "Maintain letter frequencies inside the current window and track the highest count seen.",
      "Extend the right boundary by adding the new character's count.",
      "If (windowLength - maxFreq) > K, shrink from the left by removing the leftmost character.",
      "Keep track of the largest valid window length achieved.",
    ],
    examples: [
      {
        level: "easy",
        title: "One Edit Completes a Run",
        inputSummary: "Text: 'ABAB' | K: 2",
        walkthrough:
          "All 4 characters fit with 2 A's and 2 B's: replacing the 2 B's takes exactly 2 edits, so the whole string works.",
        answer: "4",
      },
      {
        level: "medium",
        title: "Sliding Past a Mismatch",
        inputSummary: "Text: 'AABABBA' | K: 1",
        walkthrough:
          "Window 'AABA' (length 4, 3 A's, 1 B) is valid. Adding another B forces left forward, keeping best length at 4.",
        answer: "4",
      },
      {
        level: "hard",
        title: "Zero Replacements Allowed",
        inputSummary: "Text: 'AAABBCCCC' | K: 0",
        walkthrough:
          "With K = 0, no edits are allowed, so the window automatically shrinks whenever a different letter enters, finding the longest pure run 'CCCC'.",
        answer: "4",
      },
    ],
  },
  "minimum-window-substring": {
    mentalModel:
      "Expand the right edge until your window contains every required letter from T. Once satisfied, greedily squeeze the left edge inward as far as possible while still satisfying all requirements—recording the shortest valid snapshot before expanding right again.",
    steps: [
      "Count how many of each target letter you need, and track how many unique requirements are satisfied.",
      "Expand right, updating window counts until all requirements are met.",
      "While all requirements remain met, record the window if it is the shortest so far, then shrink from the left.",
      "Return the shortest recorded slice, or empty string if never satisfied.",
    ],
    examples: [
      {
        level: "easy",
        title: "Classic Match Inside Larger Text",
        inputSummary: "Text: 'ADOBECODEBANC' | Target: 'ABC'",
        walkthrough:
          "First valid window is 'ADOBEC' (len 6). Sliding forward later hits 'CODEBA' (len 6) and finally squeezes down to 'BANC' (len 4).",
        answer: "'BANC'",
      },
      {
        level: "medium",
        title: "Duplicate Letters Needed",
        inputSummary: "Text: 'AAABBC' | Target: 'AAB'",
        walkthrough:
          "Even though 'AB' has both letters, it only has one A. We keep expanding until we have two A's and one B, then squeeze from left to 'AAB'.",
        answer: "'AAB'",
      },
      {
        level: "hard",
        title: "Impossible Target",
        inputSummary: "Text: 'A' | Target: 'AA'",
        walkthrough:
          "Right reaches the end with only one A, never fulfilling the requirement of two A's, so no valid window is ever recorded.",
        answer: "'' (empty string)",
      },
    ],
  },
  "valid-parentheses": {
    mentalModel:
      "Use a stack like a pile of open boxes. Whenever you see an opening bracket, put its matching closer on top of the stack. Whenever you see a closing bracket, it MUST match the top of the stack—otherwise the nesting is broken.",
    steps: [
      "Maintain an empty stack.",
      "When reading '(', '[', or '{', push it onto the stack.",
      "When reading ')', ']', or '}', pop the stack and verify it is the exact matching opener.",
      "At the end, the string is valid only if the stack is completely empty.",
    ],
    examples: [
      {
        level: "easy",
        title: "Nested Brackets",
        inputSummary: "Text: '{[()]}'",
        walkthrough: "Push {, [, (. Then ) pops (, ] pops [, } pops {. Stack is empty at the end.",
        answer: "True",
      },
      {
        level: "medium",
        title: "Crossed Order Mismatch",
        inputSummary: "Text: '([)]'",
        walkthrough:
          "Push ( then [. Next character is ), which expects ( on top—but [ is on top, immediately catching the crossed brackets.",
        answer: "False",
      },
      {
        level: "hard",
        title: "Leftover Opener or Stray Closer",
        inputSummary: "Text: '(((' or ']()'",
        walkthrough:
          "For '(((', the loop finishes with 3 openers still sitting on the stack (not empty -> False). For ']()', popping an empty stack fails immediately.",
        answer: "False",
      },
    ],
  },
  "min-stack": {
    mentalModel:
      "To always know the minimum in constant time even after pops, store pairs on your stack: (actual value, minimum-so-far at that moment). Every layer remembers the smallest value beneath or equal to itself, so popping automatically restores the previous minimum!",
    steps: [
      "Maintain a stack where each entry stores both the value and the running minimum up to that entry.",
      "On push(x), compare x with the current top's running minimum to compute the new running minimum.",
      "On pop(), simply remove the top entry.",
      "top() reads the value of the top entry; getMin() reads its stored running minimum.",
    ],
    examples: [
      {
        level: "easy",
        title: "Push and Pop Minimum",
        inputSummary: "Push 5, Push 2, Push 8, getMin, Pop, getMin",
        walkthrough:
          "Stack holds (5, min 5), (2, min 2), (8, min 2). First getMin reads 2. Popping (8, min 2) still leaves (2, min 2) on top!",
        answer: "2, then 2",
      },
      {
        level: "medium",
        title: "Popping the Actual Minimum",
        inputSummary: "Push 4, Push 1, getMin, Pop, getMin",
        walkthrough:
          "Stack holds (4, min 4) then (1, min 1). Popping (1, min 1) exposes (4, min 4), instantly restoring 4 as the minimum.",
        answer: "1, then 4",
      },
      {
        level: "hard",
        title: "Duplicate Minimums",
        inputSummary: "Push 0, Push 1, Push 0, getMin, Pop, getMin",
        walkthrough:
          "Both zeroes store min 0 in their pairs: (0,0), (1,0), (0,0). Popping the top 0 still leaves (1,0) and (0,0), so getMin stays 0 cleanly.",
        answer: "0, then 0",
      },
    ],
  },
  "largest-rectangle-in-histogram": {
    mentalModel:
      "Each bar can stretch left and right until it hits a strictly shorter bar. Maintain an increasing stack of bar positions. The moment a shorter bar arrives, every taller bar on the stack has hit its right wall—pop it and compute its area using the new top of the stack as its left wall!",
    steps: [
      "Keep a stack storing indices of bars in strictly non-decreasing height order.",
      "Scan bars left to right (plus a sentinel 0-height bar at the end to flush the stack).",
      "While the current bar is shorter than the stack top, pop the top height and compute width = currentIndex - newStackTop - 1.",
      "Push the current index and track the maximum area found.",
    ],
    examples: [
      {
        level: "easy",
        title: "Classic Twin Peak",
        inputSummary: "Heights: 2, 1, 5, 6, 2, 3",
        walkthrough:
          "Bars 5 and 6 sit side by side. When bar 2 arrives, 6 pops (width 1 * 6 = 6), then 5 pops (width 2 * 5 = 10)!",
        answer: "10",
      },
      {
        level: "medium",
        title: "Uniform Flat Row",
        inputSummary: "Heights: 4, 4, 4, 4",
        walkthrough:
          "No bar is shorter than the previous until the end sentinel flushes all four bars across width 4 * height 4 = 16.",
        answer: "16",
      },
      {
        level: "hard",
        title: "Zero Bar Splitting Two Halves",
        inputSummary: "Heights: 3, 5, 0, 6, 2",
        walkthrough:
          "The 0 bar flushes 5 (area 5) and 3 (width 2 * 3 = 6), resetting the stack so the right half starts fresh with 6 and 2.",
        answer: "6",
      },
    ],
  },
  "binary-search": {
    mentalModel:
      "Because the list is already sorted, checking the middle element immediately rules out half of the remaining candidates. If the middle is too small, look only to the right; if too large, look only to the left.",
    steps: [
      "Set low = 0 and high = length - 1.",
      "While low <= high, pick mid = halfway between low and high.",
      "If nums[mid] equals target, return mid.",
      "If nums[mid] < target, set low = mid + 1; else set high = mid - 1.",
    ],
    examples: [
      {
        level: "easy",
        title: "Target Found on Second Guess",
        inputSummary: "Numbers: -1, 0, 3, 5, 9, 12 | Target: 9",
        walkthrough:
          "Mid is 3 (too small -> jump right). Next mid between 5, 9, 12 is 9 — exact match at index 4!",
        answer: "Index 4",
      },
      {
        level: "medium",
        title: "Target Missing Between Neighbors",
        inputSummary: "Numbers: -1, 0, 3, 5, 9, 12 | Target: 2",
        walkthrough:
          "Mid 3 -> left half [-1, 0] -> mid -1 -> right [0] -> mid 0 -> low crosses high. Stop and return -1.",
        answer: "-1",
      },
      {
        level: "hard",
        title: "Single-Element List Boundary",
        inputSummary: "Numbers: 5 | Target: 5 (and Target: -5)",
        walkthrough:
          "Using low <= high ensures the single-element case (low == high == 0) is checked properly instead of skipped.",
        answer: "0 for target 5, -1 for target -5",
      },
    ],
  },
  "search-in-rotated-sorted-array": {
    mentalModel:
      "Even when a sorted array is rotated once, cutting it at the midpoint ALWAYS guarantees at least one of the two halves is normally sorted. Check which half is cleanly sorted, then test whether your target falls inside that sorted range—if yes, go there; otherwise go to the other half.",
    steps: [
      "Set left = 0 and right = length - 1.",
      "At mid, return mid if it equals target.",
      "Check if the left half (nums[left] <= nums[mid]) is cleanly sorted; if so, check if target lies between nums[left] and nums[mid].",
      "Otherwise the right half is cleanly sorted; check if target lies between nums[mid] and nums[right], and discard the irrelevant half.",
    ],
    examples: [
      {
        level: "easy",
        title: "Target in Rotated Left Half",
        inputSummary: "Numbers: 4, 5, 6, 7, 0, 1, 2 | Target: 0",
        walkthrough:
          "Mid is 7. Left half [4..7] is sorted, and 0 is NOT between 4 and 7, so jump right to [0, 1, 2] where mid finds 0.",
        answer: "Index 4",
      },
      {
        level: "medium",
        title: "Target on the Other Side of Pivot",
        inputSummary: "Numbers: 6, 7, 1, 2, 3, 4, 5 | Target: 6",
        walkthrough:
          "Mid is 2. Right half [2..5] is sorted, and 6 is NOT between 2 and 5, so jump left to [6, 7, 1] and find 6.",
        answer: "Index 0",
      },
      {
        level: "hard",
        title: "Two-Element Rotated Array",
        inputSummary: "Numbers: 3, 1 | Target: 1",
        walkthrough:
          "Mid rounds down to index 0 (value 3). Checking nums[left] <= nums[mid] (3 <= 3) identifies left half [3..3] as sorted; 1 isn't in it, so we step right to index 1.",
        answer: "Index 1",
      },
    ],
  },
  "find-minimum-in-rotated-sorted-array": {
    mentalModel:
      "The minimum sits right at the cliff where big rotated values drop back down to the smallest value. Compare the midpoint against the RIGHT end: if mid is bigger than right, the cliff MUST be to the right of mid; otherwise the minimum is at mid or to its left.",
    steps: [
      "Initialize left = 0 and right = length - 1.",
      "While left < right, compute mid.",
      "If nums[mid] > nums[right], the drop happens after mid, so set left = mid + 1.",
      "Else set right = mid (because mid itself could be the minimum). Return nums[left] when they meet.",
    ],
    examples: [
      {
        level: "easy",
        title: "Standard Rotation",
        inputSummary: "Numbers: 3, 4, 5, 1, 2",
        walkthrough:
          "Mid is 5 > right (2), so jump left to index 3 (value 1). Now mid is 1 <= right (2), so pull right to index 3. Left == right -> 1.",
        answer: "1",
      },
      {
        level: "medium",
        title: "Not Rotated at All",
        inputSummary: "Numbers: 11, 13, 15, 17",
        walkthrough:
          "Mid 13 <= 17 -> pull right to 13. Mid 11 <= 13 -> pull right to 11. Works seamlessly even with zero rotation!",
        answer: "11",
      },
      {
        level: "hard",
        title: "Minimum at Very Last Element",
        inputSummary: "Numbers: 2, 3, 4, 5, 1",
        walkthrough:
          "Mid 4 > 1 -> left jumps to 5. Mid 5 > 1 -> left jumps to 1. Stops immediately at the last element.",
        answer: "1",
      },
    ],
  },
  "reverse-linked-list": {
    mentalModel:
      "Walk along the chain of nodes holding three bookmarks: prev (initially nothing), curr (current node), and next (the rest of the chain so you don't drop it). At each node, save next, flip curr's arrow backward to prev, and step both prev and curr forward.",
    steps: [
      "Start with prev = null and curr = head.",
      "While curr exists, save curr.next in a temporary variable.",
      "Point curr.next backward to prev.",
      "Advance prev = curr and curr = saved next; return prev at the end.",
    ],
    examples: [
      {
        level: "easy",
        title: "Five-Node List",
        inputSummary: "List: 1 -> 2 -> 3 -> 4 -> 5",
        walkthrough:
          "1 points to null, 2 points to 1, 3 points to 2, 4 points to 3, 5 points to 4. When curr reaches null, prev sits at 5.",
        answer: "5 -> 4 -> 3 -> 2 -> 1",
      },
      {
        level: "medium",
        title: "Two-Node Swap",
        inputSummary: "List: 1 -> 2",
        walkthrough: "1 flips to null, 2 flips to 1, curr becomes null, returning 2 -> 1 cleanly.",
        answer: "2 -> 1",
      },
      {
        level: "hard",
        title: "Empty or Single-Node List",
        inputSummary: "List: empty or [1]",
        walkthrough:
          "If head is null, loop never runs and prev (null) is returned. For [1], 1 points to null and prev returns [1].",
        answer: "Empty or [1]",
      },
    ],
  },
  "merge-two-sorted-lists": {
    mentalModel:
      "Imagine two sorted lines of numbered cards. Create a fake 'dummy' starter node so you never have to worry about which list goes first. Compare the front cards of both lines, attach the smaller one to your merged tail, and advance that line.",
    steps: [
      "Create a dummy head node and a tail pointer starting at dummy.",
      "While both lists have nodes, attach whichever front node has the smaller value to tail.next.",
      "Advance tail and the chosen list pointer.",
      "When one list runs out, attach the entire remainder of the other list and return dummy.next.",
    ],
    examples: [
      {
        level: "easy",
        title: "Interleaved Lists",
        inputSummary: "List A: 1, 2, 4 | List B: 1, 3, 4",
        walkthrough:
          "Pick 1 from A, 1 from B, 2 from A, 3 from B, 4 from A, then attach remaining 4 from B.",
        answer: "1, 1, 2, 3, 4, 4",
      },
      {
        level: "medium",
        title: "One List Much Shorter",
        inputSummary: "List A: 5 | List B: 1, 2, 10, 20, 30",
        walkthrough:
          "Pick 1, 2 from B, then 5 from A. List A finishes, so we link 10 -> 20 -> 30 in one single step.",
        answer: "1, 2, 5, 10, 20, 30",
      },
      {
        level: "hard",
        title: "One Empty List",
        inputSummary: "List A: empty | List B: 0",
        walkthrough:
          "The loop exits immediately, dummy attaches List B directly, returning [0] with zero special-case code.",
        answer: "0",
      },
    ],
  },
  "linked-list-cycle": {
    mentalModel:
      "Think of two runners on a track: a slow runner taking 1 step at a time and a fast runner taking 2 steps at a time. If the track is a straight line, the fast runner hits the finish line (null). If the track loops in a circle, the fast runner must eventually lap and collide with the slow runner.",
    steps: [
      "Start both slow and fast pointers at head.",
      "While fast and fast.next exist, move slow 1 step and fast 2 steps.",
      "If slow and fast ever point to the exact same node, return true.",
      "If fast reaches null, there is no cycle—return false.",
    ],
    examples: [
      {
        level: "easy",
        title: "Tail Connects Back to Index 1",
        inputSummary: "List: 3 -> 2 -> 0 -> -4 (loops back to 2)",
        walkthrough:
          "Slow visits 3, 2, 0, -4. Fast visits 3, 0, 2, -4. They collide right on -4, proving a cycle exists.",
        answer: "True",
      },
      {
        level: "medium",
        title: "Two-Node Loop",
        inputSummary: "List: 1 -> 2 (loops back to 1)",
        walkthrough:
          "Step 1: slow at 2, fast at 1. Step 2: slow at 1, fast at 1 — instant collision!",
        answer: "True",
      },
      {
        level: "hard",
        title: "Single Node With No Loop",
        inputSummary: "List: 1 -> null",
        walkthrough:
          "Checking fast.next before stepping prevents a crash, exiting cleanly with false.",
        answer: "False",
      },
    ],
  },
  "remove-nth-node-from-end-of-list": {
    mentalModel:
      "Use a dummy node before head and two runners spaced exactly N steps apart. Advance the front runner N+1 steps ahead of the back runner. Now slide both together until the front runner hits the end—the back runner will stop right BEFORE the node you need to delete!",
    steps: [
      "Attach a dummy node pointing to head, and set both slow and fast at dummy.",
      "Move fast forward N + 1 times so the gap is N nodes.",
      "Move both slow and fast one step at a time until fast reaches null.",
      "Skip the target node by setting slow.next = slow.next.next, and return dummy.next.",
    ],
    examples: [
      {
        level: "easy",
        title: "Remove Second From End",
        inputSummary: "List: 1 -> 2 -> 3 -> 4 -> 5 | N: 2",
        walkthrough:
          "Fast moves 3 steps ahead to node 3. Moving together until fast hits null lands slow at node 3, which skips node 4.",
        answer: "1 -> 2 -> 3 -> 5",
      },
      {
        level: "medium",
        title: "Remove the Very First Head Node",
        inputSummary: "List: 1 -> 2 | N: 2",
        walkthrough:
          "Because slow starts at dummy, when fast hits null, slow is still at dummy! Setting dummy.next = dummy.next.next cleanly removes node 1.",
        answer: "2",
      },
      {
        level: "hard",
        title: "Single-Node Removal",
        inputSummary: "List: 1 | N: 1",
        walkthrough:
          "Slow stays at dummy, skips node 1 to point at null, and returns empty list safely.",
        answer: "Empty list",
      },
    ],
  },
};
