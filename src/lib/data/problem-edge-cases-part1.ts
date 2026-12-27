export interface ProblemEdgeCaseItem {
  title: string;
  whyItFails: string;
  whatToGuard: string;
}

export interface ProblemEdgeCaseGuide {
  summary: string;
  pitfalls: ProblemEdgeCaseItem[];
}

export const PROBLEM_EDGE_CASES_PART_1: Record<string, ProblemEdgeCaseGuide> = {
  "two-sum": {
    summary:
      "Most failures happen when reusing the same array position twice or mishandling duplicate values and negatives.",
    pitfalls: [
      {
        title: "Reusing the Same Index Twice",
        whyItFails:
          "If the target is double an element's value, looking up the complement after inserting the current element can pair an index with itself.",
        whatToGuard:
          "Check your lookup table for the complement BEFORE recording the current element's index.",
      },
      {
        title: "Duplicate Values Overwriting Needed Positions",
        whyItFails:
          "Pre-loading a map blindly overwrites the earlier occurrence of a repeated number, which breaks pairs made of two equal values.",
        whatToGuard:
          "Perform a single pass where you check-then-insert so the earlier index is preserved when the second copy arrives.",
      },
      {
        title: "Negative Numbers & Zeroes",
        whyItFails:
          "Assuming only positive numbers (or skipping elements larger than target) fails when a large positive and a negative number cancel out to reach the target.",
        whatToGuard:
          "Never prune values greater than the target; always compute target minus current value.",
      },
    ],
  },
  "best-time-to-buy-and-sell-stock": {
    summary:
      "Solutions typically fail when prices only drop or when a better trade happened before a later market dip.",
    pitfalls: [
      {
        title: "Strictly Decreasing Prices (No Profitable Trade)",
        whyItFails:
          "Initializing profit to a negative number or forcing at least one trade can return a loss instead of choosing not to trade.",
        whatToGuard: "Keep your best profit floor clamped at zero.",
      },
      {
        title: "Single-Day Price List",
        whyItFails:
          "Trying to index the next day without checking array length can throw out-of-bounds errors or return garbage.",
        whatToGuard: "Ensure you handle single-element inputs cleanly with zero profit.",
      },
      {
        title: "Losing an Early Peak After a Later Crash",
        whyItFails:
          "Resetting best profit whenever a new lowest price appears erases a profitable window that already happened earlier.",
        whatToGuard:
          "Track best profit and lowest buying price independently—only update best profit upward.",
      },
    ],
  },
  "contains-duplicate": {
    summary:
      "Boundary failures usually stem from tiny inputs, zeroes treated as falsy, or negatives.",
    pitfalls: [
      {
        title: "Empty or Single-Element Lists",
        whyItFails:
          "Loops that assume at least two adjacent items exist can fail on length 0 or 1.",
        whatToGuard: "Return false immediately if fewer than two elements exist.",
      },
      {
        title: "Falsy Zero Values",
        whyItFails:
          "Using an object/dictionary check like 'if (seen[val])' without checking key existence treats 0 as unseen.",
        whatToGuard:
          "Use a proper Set (or explicit membership check) rather than truthiness checks.",
      },
      {
        title: "Sign Collisions Across Negatives",
        whyItFails:
          "Using fixed-size positive-only offset arrays without shifting breaks when negative integers appear.",
        whatToGuard: "Use a hash set that handles arbitrary signed integers directly.",
      },
    ],
  },
  "valid-anagram": {
    summary:
      "Length mismatches and extra copies of an already-present letter catch naive set-based checks.",
    pitfalls: [
      {
        title: "Different String Lengths",
        whyItFails:
          "Checking only whether every character in the first word exists in the second misses leftover characters.",
        whatToGuard: "Reject immediately if the two string lengths differ.",
      },
      {
        title: "Same Unique Letters, Different Frequencies",
        whyItFails:
          "Comparing character sets ignores duplicates—two words with identical letter sets can still have mismatched counts.",
        whatToGuard: "Track exact counts per character and ensure every bucket balances to zero.",
      },
      {
        title: "Empty Strings",
        whyItFails:
          "Guard clauses that reject empty inputs miss that two empty strings are valid anagrams.",
        whatToGuard: "Allow zero-length matching strings to pass.",
      },
    ],
  },
  "group-anagrams": {
    summary:
      "Hash collisions from naive keys, empty strings, and repeated characters are the classic traps.",
    pitfalls: [
      {
        title: "Multi-Digit Frequency Key Ambiguity",
        whyItFails:
          "Joining character counts without a separator blurs counts like '1, 12' vs '11, 2'.",
        whatToGuard:
          "Use an explicit delimiter between frequency counts or sort each word's characters.",
      },
      {
        title: "Empty Strings Mixed Into Input",
        whyItFails:
          "Failing to initialize a group for empty signatures drops empty strings or merges them incorrectly.",
        whatToGuard: "Treat the empty signature like any valid dictionary key.",
      },
      {
        title: "Repeated Letters Within One Word",
        whyItFails:
          "Deduplicating letters before building the group key wrongly merges words with different letter multiplicities.",
        whatToGuard: "Preserve full letter counts in the signature.",
      },
    ],
  },
  "top-k-frequent-elements": {
    summary:
      "Ties, negative keys, and K equal to all unique elements frequently trip up bucket or sort logic.",
    pitfalls: [
      {
        title: "Sorting Object Keys as Strings",
        whyItFails:
          "In JavaScript, plain object keys turn numbers into strings, so negative numbers or large numbers can misbehave if compared loosely.",
        whatToGuard: "Use a Map for frequency counting so keys stay true numbers.",
      },
      {
        title: "K Equals Total Unique Count",
        whyItFails:
          "Stopping early or off-by-one indexing on bucket loops can miss elements in the lowest frequency bucket.",
        whatToGuard: "Iterate down to bucket 1 and stop only once K items are collected.",
      },
      {
        title: "Buckets Sharing Multiple Numbers",
        whyItFails: "Overwriting a bucket slot instead of pushing to a list drops tied elements.",
        whatToGuard: "Store an array of elements inside every frequency bucket.",
      },
    ],
  },
  "product-of-array-except-self": {
    summary:
      "Zeroes break division-based shortcuts—especially when there is one zero vs two or more zeroes.",
    pitfalls: [
      {
        title: "Single Zero vs Multiple Zeroes",
        whyItFails:
          "Dividing total product by each element crashes on zero; even counting zeroes needs separate handling for one vs two+ zeroes.",
        whatToGuard:
          "Use prefix and suffix products so zero counts are handled naturally without division.",
      },
      {
        title: "Negative Zero (-0) Artifacts",
        whyItFails:
          "Multiplying negative numbers by 0 in JavaScript produces -0, which can fail strict equality checks against 0.",
        whatToGuard: "Normalize -0 to 0 or accumulate products without unnecessary sign flips.",
      },
      {
        title: "Two-Element Array Boundary",
        whyItFails:
          "Hardcoding offsets or skipping the final index breaks the shortest valid input length of 2.",
        whatToGuard: "Verify both left-to-right and right-to-left loops cover index 0 through n-1.",
      },
    ],
  },
  "longest-consecutive-sequence": {
    summary:
      "Duplicates, empty arrays, and O(N^2) re-scanning from non-starter elements cause errors or timeouts.",
    pitfalls: [
      {
        title: "Empty Input Array",
        whyItFails:
          "Initializing max streak to 1 instead of 0 returns 1 when there are zero elements.",
        whatToGuard: "Initialize best streak to 0 and return 0 immediately on empty input.",
      },
      {
        title: "Duplicates Inflating Streak Length",
        whyItFails:
          "Counting repeated occurrences without deduplicating first overcounts streak lengths.",
        whatToGuard: "Deduplicate values into a Set and iterate over the Set.",
      },
      {
        title: "Negative-to-Positive Sequences",
        whyItFails:
          "Assuming consecutive integers start at 0 or 1 misses runs crossing from negative to positive.",
        whatToGuard: "Check strictly whether (value - 1) exists in the Set.",
      },
    ],
  },
  "valid-palindrome": {
    summary:
      "Digits, mixed casing, and strings containing only punctuation often break custom character filters.",
    pitfalls: [
      {
        title: "Forgetting Numeric Digits Are Alphanumeric",
        whyItFails:
          "Filtering only letters a–z strips out digits 0–9 and falsely accepts mismatches between numbers and letters.",
        whatToGuard: "Include 0–9 alongside a–z in your alphanumeric character check.",
      },
      {
        title: "Strings With Only Punctuation or Spaces",
        whyItFails:
          "Skipping non-alphanumeric characters without bounds checks can push pointers past each other.",
        whatToGuard:
          "Always keep left < right inside inner skip loops; empty cleaned text is valid.",
      },
      {
        title: "Case Sensitivity",
        whyItFails:
          "Comparing raw character codes treats uppercase and lowercase versions of the same letter as unequal.",
        whatToGuard: "Normalize both sides to lowercase before comparing.",
      },
    ],
  },
  "3sum": {
    summary:
      "Duplicate triplets are the #1 bug—both at the outer anchor and on the inner two pointers.",
    pitfalls: [
      {
        title: "Duplicate Triplets From Repeated Numbers",
        whyItFails:
          "Skipping duplicates only at the anchor (or only at one inner pointer) still emits repeated triplets when multiple copies exist.",
        whatToGuard:
          "Skip identical adjacent anchors AND advance left/right past duplicates after recording a valid match.",
      },
      {
        title: "Lexicographical vs Numeric Sort",
        whyItFails:
          "Calling default .sort() in JavaScript sorts numbers alphabetically (putting -1 before -4!), completely breaking pointer ordering.",
        whatToGuard: "Always supply an explicit numeric comparator when sorting numbers.",
      },
      {
        title: "All-Zeroes or All-Same Values",
        whyItFails:
          "Failing to stop when the anchor passes 0 or mishandling four+ zeroes produces duplicate zero triplets.",
        whatToGuard: "Check boundary behavior when all elements are equal.",
      },
    ],
  },
  "container-with-most-water": {
    summary:
      "Moving the wrong pointer or ignoring zero-height walls can miss the true maximum area.",
    pitfalls: [
      {
        title: "Moving the Taller Wall Inward",
        whyItFails:
          "Shrinking width while keeping the shorter limiting wall can never increase area and skips taller interior matches.",
        whatToGuard: "Always advance the pointer standing on the shorter wall.",
      },
      {
        title: "Zero-Height Bars",
        whyItFails: "Division or positive-height assumptions break when wall heights include zero.",
        whatToGuard: "Allow zero areas cleanly and let the pointer advance past zeroes.",
      },
      {
        title: "Tie Heights on Both Sides",
        whyItFails:
          "Stalling when both heights are equal causes infinite loops if neither pointer moves.",
        whatToGuard: "Ensure at least one pointer strictly advances on every iteration.",
      },
    ],
  },
  "trapping-rain-water": {
    summary:
      "Monotonic slopes, empty arrays, and updating max boundaries in the wrong order cause miscalculations.",
    pitfalls: [
      {
        title: "Empty or Two-Bar Inputs",
        whyItFails:
          "Fewer than three bars can never form a basin; indexing without length checks can read undefined.",
        whatToGuard: "Return 0 immediately when fewer than 3 bars exist.",
      },
      {
        title: "Subtracting From an Outdated Max",
        whyItFails:
          "Computing trapped water before updating leftMax or rightMax yields negative water when a bar is a new peak.",
        whatToGuard: "Update the running side max first (or clamp difference at 0).",
      },
      {
        title: "Strictly Increasing or Decreasing Slopes",
        whyItFails:
          "Assuming every interior valley holds water fails on pyramids or monotonic ramps where water spills off.",
        whatToGuard: "Verify monotonic ramps produce zero trapped water.",
      },
    ],
  },
  "longest-substring-without-repeating-characters": {
    summary:
      "Moving the left window edge backward to a stale character position is the classic bug.",
    pitfalls: [
      {
        title: "Moving the Left Pointer Backward",
        whyItFails:
          "If a character appeared earlier BEFORE the current left edge, setting left = lastSeen + 1 pulls left backward and re-introduces duplicates.",
        whatToGuard: "Always take max(left, lastSeen + 1) so left never moves backward.",
      },
      {
        title: "Empty String or Spaces/Symbols",
        whyItFails:
          "Assuming lowercase a–z only or non-empty input fails on whitespace, digits, or empty text.",
        whatToGuard: "Use a Map/object keyed by full character and initialize max length to 0.",
      },
      {
        title: "Jumping Left All the Way to Right",
        whyItFails:
          "Resetting the entire window instead of jumping just past the conflicting character loses valid characters in between.",
        whatToGuard: "Jump left specifically to one past the previous occurrence.",
      },
    ],
  },
  "longest-repeating-character-replacement": {
    summary: "Off-by-one replacement budget checks and K=0 cases are the main pitfalls.",
    pitfalls: [
      {
        title: "K = 0 (Zero Edits Allowed)",
        whyItFails:
          "Special-casing K=0 wrongly or dividing by K breaks when no character replacements are permitted.",
        whatToGuard:
          "Let the general formula (windowSize - maxFreq > k) shrink the window naturally.",
      },
      {
        title: "Counting Total String Length Instead of Window",
        whyItFails:
          "Adding K unconditionally to maxFreq can report a length larger than the entire string.",
        whatToGuard: "Ensure the answer never exceeds the actual window bounds.",
      },
      {
        title: "Shrinking Only Once vs While Invalid",
        whyItFails:
          "Because we only care about the maximum window size, keeping window width monotonic works, but you must decrement the outgoing left character's frequency accurately.",
        whatToGuard: "Always update the frequency map when advancing left.",
      },
    ],
  },
  "minimum-window-substring": {
    summary:
      "Duplicate required characters in T and unmatchable targets are where most implementations break.",
    pitfalls: [
      {
        title: "Duplicate Characters in Target T",
        whyItFails:
          "Tracking only unique characters present instead of required counts accepts substrings that have too few copies of a repeated letter.",
        whatToGuard:
          "Increment 'formed' only when a character's window count reaches its exact target count.",
      },
      {
        title: "Target Longer Than Source or Impossible",
        whyItFails:
          "Returning the initial placeholder length instead of an empty string leaks sentinel values when no match exists.",
        whatToGuard: "Return an empty string if your best window length was never updated.",
      },
      {
        title: "Stopping Left Contraction Too Early",
        whyItFails:
          "Only popping one character from the left misses smaller valid windows hidden behind extra junk characters.",
        whatToGuard:
          "Shrink left in a loop for as long as all target requirements remain satisfied.",
      },
    ],
  },
  "valid-parentheses": {
    summary:
      "Unclosed openers at the end, stray closers on an empty stack, and crossed bracket types cause failures.",
    pitfalls: [
      {
        title: "Unclosed Opening Brackets Left Over",
        whyItFails:
          "Returning true simply because the loop finished without mismatches accepts strings of only opening brackets.",
        whatToGuard: "Confirm the stack is completely empty at the end.",
      },
      {
        title: "Closing Bracket on an Empty Stack",
        whyItFails:
          "Popping without checking stack emptiness returns undefined and can fail noisily.",
        whatToGuard: "Immediately return false if a closer appears when the stack is empty.",
      },
      {
        title: "Odd-Length Strings",
        whyItFails:
          "Valid pairs always come in multiples of two, yet unbalanced counts slip through if only counters are used.",
        whatToGuard: "Use a LIFO stack (not just counters) so nesting order is enforced.",
      },
    ],
  },
  "min-stack": {
    summary:
      "Duplicate minimum values and negative numbers (including 0 treated as falsy) break naive min tracking.",
    pitfalls: [
      {
        title: "Duplicate Minimums Popped Once",
        whyItFails:
          "If you store a separate min stack and only push when val < currentMin (instead of <=), popping one copy removes the min prematurely.",
        whatToGuard: "Either store (value, minSoFar) pairs or push to the min stack on <=.",
      },
      {
        title: "Falsy Zero Minimum",
        whyItFails: "Checking 'if (min)' fails when the minimum value on the stack is 0.",
        whatToGuard: "Check stack length explicitly instead of value truthiness.",
      },
      {
        title: "Negative Values Replacing Positive Minimums",
        whyItFails:
          "Initializing running minimum to 0 instead of the first pushed value corrupts negative minimums.",
        whatToGuard: "Initialize running minimum using the element itself when the stack is empty.",
      },
    ],
  },
  "largest-rectangle-in-histogram": {
    summary:
      "Forgetting to flush bars remaining on the stack at the end and mishandling zero-height bars are top culprits.",
    pitfalls: [
      {
        title: "Bars Left Unflushed at the End",
        whyItFails:
          "An increasing staircase never triggers a shorter bar inside the loop, so rectangles spanning to the right edge are never measured.",
        whatToGuard: "Process a trailing sentinel height of 0 (or flush the stack after the loop).",
      },
      {
        title: "Zero-Height Bars",
        whyItFails: "Allowing a rectangle to span across a zero bar overstates width.",
        whatToGuard: "Let zero bars pop taller bars cleanly so width boundaries reset.",
      },
      {
        title: "Width Calculation When Stack Becomes Empty",
        whyItFails:
          "When popping the last bar on the stack, there is no left boundary bar—its width spans all the way from index 0.",
        whatToGuard: "Use full currentIndex as width whenever the stack is empty after popping.",
      },
    ],
  },
  "binary-search": {
    summary:
      "Off-by-one loop conditions (< vs <=) cause single-element arrays and boundary targets to be skipped.",
    pitfalls: [
      {
        title: "Using Strict < Instead of <= in Loop",
        whyItFails:
          "Stopping when low === high skips checking the final narrowed element—breaking 1-element arrays and boundary targets.",
        whatToGuard: "Loop while low <= high.",
      },
      {
        title: "Infinite Loop When Mid Doesn't Advance",
        whyItFails:
          "Updating low = mid or high = mid without +1 / -1 stalls forever on 2-element ranges.",
        whatToGuard: "Always exclude mid by setting low = mid + 1 or high = mid - 1.",
      },
      {
        title: "Midpoint Rounding",
        whyItFails:
          "Forgetting Math.floor in JavaScript produces fractional array indices and returns undefined.",
        whatToGuard: "Always take the integer floor of the midpoint.",
      },
    ],
  },
  "search-in-rotated-sorted-array": {
    summary:
      "Two-element arrays where mid equals left break strict < checks when identifying the sorted half.",
    pitfalls: [
      {
        title: "Strict < Instead of <= for Sorted Half Check",
        whyItFails:
          "On a 2-element slice, mid rounds down to equal left. Checking nums[left] < nums[mid] evaluates false and routes to the wrong half.",
        whatToGuard: "Use nums[left] <= nums[mid] when testing if the left half is sorted.",
      },
      {
        title: "Exclusive Endpoint Checks on Sorted Range",
        whyItFails:
          "Checking strictly between endpoints fails when the target sits right on left or right.",
        whatToGuard: "Include endpoints (nums[left] <= target && target < nums[mid]).",
      },
      {
        title: "Unrotated Input Array",
        whyItFails:
          "Assuming a rotation pivot always exists can crash if the array is already sorted normally.",
        whatToGuard: "Ensure standard sorted-half checks handle zero rotation seamlessly.",
      },
    ],
  },
  "find-minimum-in-rotated-sorted-array": {
    summary: "Comparing mid against left instead of right fails on unrotated arrays.",
    pitfalls: [
      {
        title: "Comparing Mid With Left Instead of Right",
        whyItFails:
          "In an unrotated ascending array, nums[mid] >= nums[left] is true, which falsely pushes left forward past the minimum at index 0.",
        whatToGuard: "Always compare nums[mid] against nums[right].",
      },
      {
        title: "Setting Right = Mid - 1",
        whyItFails:
          "When nums[mid] <= nums[right], mid itself might BE the minimum; skipping it loses the answer.",
        whatToGuard: "Set right = mid (not mid - 1) and loop while left < right.",
      },
      {
        title: "Single-Element Array",
        whyItFails: "Failing to handle length 1 cleanly can index out of bounds.",
        whatToGuard: "Return nums[left] directly when left === right.",
      },
    ],
  },
  "reverse-linked-list": {
    summary:
      "Empty lists, single nodes, and dropping the next pointer before flipping cause crashes or loops.",
    pitfalls: [
      {
        title: "Empty or Single-Node List",
        whyItFails:
          "Accessing head.next before checking whether head is null throws a null-reference error.",
        whatToGuard: "Guard the loop with while (curr !== null).",
      },
      {
        title: "Forgetting to Clear Old Head's Next Pointer",
        whyItFails:
          "In recursive reversals, leaving head.next pointing forward creates a 2-node infinite cycle at the tail.",
        whatToGuard: "Ensure the original head's next pointer ends up pointing to null.",
      },
      {
        title: "Losing the Rest of the Chain",
        whyItFails:
          "Reassigning curr.next = prev before saving curr.next loses access to the rest of the list.",
        whatToGuard: "Save next first, flip the pointer, then advance.",
      },
    ],
  },
  "merge-two-sorted-lists": {
    summary: "Null lists and unequal remaining tails are the main boundaries to protect.",
    pitfalls: [
      {
        title: "One or Both Lists Empty",
        whyItFails:
          "Trying to read list1.val without checking null crashes when either input is empty.",
        whatToGuard:
          "Use a dummy starter node and stop the comparison loop as soon as either list is null.",
      },
      {
        title: "Forgetting the Remaining Tail",
        whyItFails:
          "Exiting the loop without attaching whichever list still has nodes drops the largest values.",
        whatToGuard: "Link tail.next to the remaining non-null list after the loop.",
      },
      {
        title: "Negative or Equal Values",
        whyItFails: "Assuming strictly distinct positive values can misorder duplicates.",
        whatToGuard: "Use <= when comparing node values so ties advance deterministically.",
      },
    ],
  },
  "linked-list-cycle": {
    summary:
      "Null lists, single-node self-loops, and missing fast.next checks crash naive pointer loops.",
    pitfalls: [
      {
        title: "Checking Only fast Instead of fast && fast.next",
        whyItFails:
          "When fast stands on the very last node, reading fast.next.next throws a null-pointer error.",
        whatToGuard: "Check both fast and fast.next before advancing two steps.",
      },
      {
        title: "Empty List or Single Node With No Cycle",
        whyItFails:
          "Comparing slow === fast right at the start before stepping falsely reports a cycle on any non-empty list.",
        whatToGuard: "Advance slow and fast before checking whether they collided.",
      },
      {
        title: "Single-Node Self-Cycle",
        whyItFails:
          "Hardcoding head.next === null shortcuts incorrectly or skipping 1-node checks can miss a self-loop.",
        whatToGuard:
          "Let slow (1 step) and fast (2 steps) step from head naturally—they collide after 1 step.",
      },
    ],
  },
  "remove-nth-node-from-end-of-list": {
    summary:
      "Deleting the very first head node (N equal to list length) breaks implementations without a dummy head.",
    pitfalls: [
      {
        title: "Removing the First Node (N Equals Length)",
        whyItFails:
          "When the head itself must be deleted, there is no preceding node unless you created a dummy node before head.",
        whatToGuard: "Always attach a dummy node pointing to head and return dummy.next.",
      },
      {
        title: "Off-by-One Pointer Gap",
        whyItFails:
          "Advancing fast N times instead of N + 1 times lands slow ON the target node instead of BEFORE it, making deletion impossible.",
        whatToGuard:
          "Advance fast N + 1 steps from dummy so slow stops one node before the target.",
      },
      {
        title: "Single-Node List",
        whyItFails:
          "Returning head instead of dummy.next returns the deleted node instead of an empty list.",
        whatToGuard: "Always return dummy.next.",
      },
    ],
  },
};
