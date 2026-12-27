import type { ProblemEdgeCaseGuide } from "./problem-edge-cases-part1";

export const PROBLEM_EDGE_CASES_PART_2: Record<string, ProblemEdgeCaseGuide> = {
  "lru-cache": {
    summary:
      "Updating an existing key's recency, falsy value 0, and capacity-1 eviction churn are classic edge cases.",
    pitfalls: [
      {
        title: "Updating Existing Key Without Refreshing Recency",
        whyItFails:
          "Overwriting an existing key's value in place without moving it to most-recently-used causes it to be evicted too early.",
        whatToGuard: "Delete and re-insert (or promote to head) on BOTH get and put updates.",
      },
      {
        title: "Falsy Stored Value 0",
        whyItFails:
          "Testing 'if (cache.get(key))' or 'if (val)' treats a legitimately stored 0 as missing.",
        whatToGuard: "Always check explicit key existence rather than value truthiness.",
      },
      {
        title: "Capacity 1 Churn & Missing Get",
        whyItFails:
          "Evicting before checking whether the key already exists drops capacity-1 entries needlessly.",
        whatToGuard: "Only evict the oldest entry when inserting a new key beyond capacity.",
      },
    ],
  },
  "invert-binary-tree": {
    summary: "Null roots and one-sided asymmetric branches break array-style assumptions.",
    pitfalls: [
      {
        title: "Empty Tree (Null Root)",
        whyItFails: "Reading root.left without checking if root is null crashes immediately.",
        whatToGuard: "Return null right away when root is null.",
      },
      {
        title: "Asymmetric Single-Child Nodes",
        whyItFails:
          "Only swapping when both children exist leaves single-child branches unflipped.",
        whatToGuard: "Unconditionally swap left and right even if one side is null.",
      },
      {
        title: "Overwriting Left Before Saving It",
        whyItFails:
          "Assigning root.left = invert(root.right) without saving the original root.left loses the left subtree.",
        whatToGuard: "Store the left reference temporarily before overwriting.",
      },
    ],
  },
  "maximum-depth-of-binary-tree": {
    summary:
      "Null trees, skewed chains, and counting edges instead of nodes cause off-by-one errors.",
    pitfalls: [
      {
        title: "Counting Edges Instead of Nodes",
        whyItFails:
          "Returning 0 for a single leaf node reports height-in-edges instead of node depth (which should be 1).",
        whatToGuard: "Return 0 for null and 1 + max(left, right) for non-null nodes.",
      },
      {
        title: "One-Sided Skewed Trees",
        whyItFails:
          "Confusing minimum depth with maximum depth stops on a null sibling instead of following the deep branch.",
        whatToGuard: "Always take the maximum of left and right subtree depths.",
      },
      {
        title: "Empty Tree",
        whyItFails:
          "Starting BFS depth at 1 before checking if root exists returns 1 for an empty tree.",
        whatToGuard: "Return 0 immediately if root is null.",
      },
    ],
  },
  "same-tree": {
    summary:
      "Zero node values and mirrored one-sided trees catch careless truthiness or value-only checks.",
    pitfalls: [
      {
        title: "Node Value 0 Treated as Falsy",
        whyItFails:
          "Checking 'if (!p.val)' instead of strict null checks mistakes value 0 for a missing node.",
        whatToGuard: "Check node existence (p === null) separately from p.val === q.val.",
      },
      {
        title: "Same Traversal Sequence, Different Shape",
        whyItFails:
          "Comparing flat in-order arrays without null markers makes mirrored single-child trees look identical.",
        whatToGuard: "Verify structural null alignment at every recursive pair.",
      },
      {
        title: "Both Roots Null",
        whyItFails: "Returning false when both trees are empty rejects two identical empty trees.",
        whatToGuard: "Return true when both p and q are null.",
      },
    ],
  },
  "subtree-of-another-tree": {
    summary:
      "Partial matches that still have extra descendants and repeated node values are the main traps.",
    pitfalls: [
      {
        title: "Extra Descendants Below a Partial Match",
        whyItFails:
          "Stopping equality checks when subRoot hits null allows extra trailing children in the main tree to falsely match.",
        whatToGuard: "Require exact structural equality down to the null leaves.",
      },
      {
        title: "Repeated Values Along the Same Branch",
        whyItFails:
          "Only testing the first node whose value equals subRoot.val misses a true match deeper down.",
        whatToGuard:
          "Continue searching left and right subtrees whenever the current node fails to match.",
      },
      {
        title: "Tree Matching Itself",
        whyItFails:
          "Skipping root during traversal misses when subRoot equals the entire main tree.",
        whatToGuard: "Check isSameTree at root first before recursing to children.",
      },
    ],
  },
  "lowest-common-ancestor-of-a-binary-search-tree": {
    summary:
      "Forgetting that a node can be an ancestor of itself and mishandling value comparisons vs node references.",
    pitfalls: [
      {
        title: "One Target Is an Ancestor of the Other",
        whyItFails:
          "Using strict inequalities that keep descending past p or q misses the case where p itself is the LCA.",
        whatToGuard:
          "Stop and return the current node as soon as p and q no longer both sit strictly on the same side.",
      },
      {
        title: "Assuming p.val < q.val",
        whyItFails:
          "Checking p.val < cur.val < q.val fails whenever the caller passes the larger node as p and the smaller as q.",
        whatToGuard:
          "Check whether BOTH p and q are smaller or BOTH are larger than current—never assume order.",
      },
      {
        title: "Returning a Number Instead of the Node",
        whyItFails:
          "Returning node.val instead of the TreeNode object breaks callers expecting a node reference.",
        whatToGuard: "Return the matching TreeNode reference itself.",
      },
    ],
  },
  "binary-tree-level-order-traversal": {
    summary:
      "Null roots and forgetting to snapshot queue length per level scramble depth groupings.",
    pitfalls: [
      {
        title: "Pushing Null Root Into Queue",
        whyItFails:
          "An unguarded queue loop pushes null and tries to read node.val on an empty tree.",
        whatToGuard: "Return an empty array right away if root is null.",
      },
      {
        title: "Not Snapshotting Level Size Before Inner Loop",
        whyItFails:
          "Using live queue.length inside the inner loop mixes next-level children into the current level.",
        whatToGuard: "Capture levelSize = queue.length once at the start of each level.",
      },
      {
        title: "Zero or Negative Node Values",
        whyItFails: "Filtering node values by truthiness drops 0 from the level array.",
        whatToGuard: "Check node !== null, never truthiness of node.val.",
      },
    ],
  },
  "validate-binary-search-tree": {
    summary:
      "Checking only immediate children, allowing duplicate values, and falsy 0 nodes are the classic failures.",
    pitfalls: [
      {
        title: "Checking Only Direct Left/Right Children",
        whyItFails:
          "A grandchild in the right subtree can be smaller than the root while still being smaller than its parent—passing local checks while breaking the BST invariant.",
        whatToGuard: "Pass strict (min, max) bounds down every recursive call.",
      },
      {
        title: "Equal Values in BST",
        whyItFails: "Using <= or >= accepts duplicate values, which violate strict BST ordering.",
        whatToGuard: "Enforce strictly min < node.val < max.",
      },
      {
        title: "Zero Value Treated as Falsy Bound",
        whyItFails:
          "Using 'if (!min)' ignores a valid bound of 0 when comparing negative or positive neighbors.",
        whatToGuard: "Initialize bounds to -Infinity and +Infinity (or check !== null explicitly).",
      },
    ],
  },
  "kth-smallest-element-in-a-bst": {
    summary:
      "Zero-based vs 1-based K indexing and visiting right children after left leaves are common mistakes.",
    pitfalls: [
      {
        title: "0-Indexed vs 1-Indexed K",
        whyItFails: "Returning when K hits 1 vs 0 shifts every answer off by one position.",
        whatToGuard: "Decrement K after popping/visiting each node and return when K equals 0.",
      },
      {
        title: "Forgetting Left Node's Right Child",
        whyItFails:
          "Jumping straight back to the parent after visiting a left child skips values sitting in that left child's right subtree.",
        whatToGuard: "After visiting any node, always step into its right child before moving up.",
      },
      {
        title: "Single-Node BST",
        whyItFails: "Assuming at least two levels exist fails when K = 1 on a 1-node tree.",
        whatToGuard: "Verify iterative/recursive traversal handles leaf-only root cleanly.",
      },
    ],
  },
  "construct-binary-tree-from-preorder-and-inorder-traversal": {
    summary:
      "Empty slice boundaries and building the right subtree before the left subtree scramble the tree.",
    pitfalls: [
      {
        title: "Building Right Before Left With Shared Preorder Index",
        whyItFails:
          "Preorder visits Root -> Left -> Right, so advancing a shared preorder pointer must finish the entire left subtree first.",
        whatToGuard: "Always construct the left subtree before the right subtree.",
      },
      {
        title: "Skewed Left-Only or Right-Only Trees",
        whyItFails:
          "Failing to return null when leftBound > rightBound causes infinite recursion or out-of-bounds reads.",
        whatToGuard: "Return null immediately when the inorder sub-range is empty.",
      },
      {
        title: "Negative Node Values",
        whyItFails: "Checking 'if (!rootVal)' treats 0 as missing.",
        whatToGuard: "Guard strictly on index bounds rather than node value truthiness.",
      },
    ],
  },
  "binary-tree-maximum-path-sum": {
    summary:
      "All-negative trees and failing to clamp negative downward branches to zero break naive sums.",
    pitfalls: [
      {
        title: "All-Negative Node Values",
        whyItFails:
          "Initializing global max to 0 returns 0 instead of the least-negative single node when every node is negative.",
        whatToGuard: "Initialize global max to -Infinity (not 0) since paths must be non-empty.",
      },
      {
        title: "Propagating Negative Branch Gains Upward",
        whyItFails:
          "Including a negative subtree hurts the parent's path sum—you should be able to ignore negative branches.",
        whatToGuard: "Clamp leftGain and rightGain with max(0, childGain).",
      },
      {
        title: "Returning the Arch Sum to the Parent",
        whyItFails:
          "A path cannot fork at a child and also continue up to the parent; passing (val + left + right) upward creates an invalid branched path.",
        whatToGuard:
          "Use (val + left + right) only to update global max; return (val + max(left, right)) upward.",
      },
    ],
  },
  "number-of-islands": {
    summary:
      "Connecting diagonals, empty grids, and failing to mark visited cells cause overcounting or stack overflows.",
    pitfalls: [
      {
        title: "Connecting Diagonally Adjacent Land",
        whyItFails:
          "Including 8 directions instead of 4 merges separate diagonal islands into one.",
        whatToGuard: "Explore strictly up, down, left, and right neighbors.",
      },
      {
        title: "Forgetting to Mark Visited Cells Immediately",
        whyItFails:
          "Marking visited on pop instead of push lets BFS enqueue the same cell many times and blow up memory.",
        whatToGuard: "Mark cell as visited ('0') the instant you visit or enqueue it.",
      },
      {
        title: "All-Water or 1x1 Grids",
        whyItFails:
          "Assuming rectangular grids have multiple rows/columns fails on 1x1 or empty inputs.",
        whatToGuard: "Guard bounds with rows = grid.length and cols = grid[0].length.",
      },
    ],
  },
  "clone-graph": {
    summary:
      "Infinite loops on cyclic edges, returning original node references, and empty null graphs are the key risks.",
    pitfalls: [
      {
        title: "Cloning Neighbors Before Storing in Map",
        whyItFails:
          "Recursing into neighbors before saving the new clone in your visited map causes infinite recursion on any cycle.",
        whatToGuard: "Create the clone and record it in the map BEFORE iterating its neighbors.",
      },
      {
        title: "Sharing Original Neighbor References",
        whyItFails:
          "Shallow-copying the neighbors array reuses original Node objects instead of deep clones.",
        whatToGuard: "Verify every node in the cloned graph is a freshly allocated Node instance.",
      },
      {
        title: "Empty (Null) Graph or Isolated Single Node",
        whyItFails:
          "Reading node.val or node.neighbors without checking null crashes on empty graphs.",
        whatToGuard: "Return null immediately when the input node is null.",
      },
    ],
  },
  "course-schedule": {
    summary:
      "Disconnected cycle components and zero prerequisites frequently slip past incomplete traversals.",
    pitfalls: [
      {
        title: "Disconnected Graph With One Cyclic Component",
        whyItFails:
          "Starting DFS/BFS from only course 0 misses a cycle hiding in disconnected higher-numbered courses.",
        whatToGuard:
          "Run Kahn's topological sort across ALL courses and verify total completed === numCourses.",
      },
      {
        title: "Empty Prerequisites List",
        whyItFails:
          "Returning false when prerequisites is empty breaks independent courses that can all be taken.",
        whatToGuard: "Zero prerequisites means every course starts at in-degree 0 and succeeds.",
      },
      {
        title: "Reversed Edge Direction",
        whyItFails:
          "Interpreting [a, b] backward still detects cycles, but double-check your in-degree increments match edge targets.",
        whatToGuard: "Keep edge direction and in-degree counts consistent.",
      },
    ],
  },
  "climbing-stairs": {
    summary:
      "Off-by-one base cases (n=1, n=2) and exponential recursion timeouts are the main pitfalls.",
    pitfalls: [
      {
        title: "Naive Recursion Without Memoization",
        whyItFails:
          "Recomputing climbStairs(n-1) + climbStairs(n-2) from scratch blows up exponentially and times out.",
        whatToGuard: "Use iterative bottom-up variables or memoize subproblems.",
      },
      {
        title: "Off-by-One Base Case at N = 1 or N = 2",
        whyItFails:
          "Returning 0 or misaligning loop iteration counts shifts the Fibonacci sequence by one step.",
        whatToGuard: "Verify N=1 yields 1, N=2 yields 2, N=3 yields 3.",
      },
    ],
  },
  "coin-change": {
    summary:
      "Greedy coin picking fails on non-canonical denominations; amount=0 and unreachable targets also trip checks.",
    pitfalls: [
      {
        title: "Greedy Largest-Coin-First Fails",
        whyItFails:
          "Always taking the biggest coin can miss combinations of medium coins that use fewer total coins.",
        whatToGuard: "Build bottom-up DP across every amount from 1 up to target.",
      },
      {
        title: "Amount Equals Zero",
        whyItFails: "Returning -1 when amount is 0 misses that 0 coins are needed to make sum 0.",
        whatToGuard: "Set dp[0] = 0 explicitly.",
      },
      {
        title: "Leaking Sentinel Infinity Value",
        whyItFails:
          "Forgetting to convert an untouched dp[amount] sentinel back to -1 returns Infinity or amount+1.",
        whatToGuard: "Return -1 whenever dp[amount] remains unreachable.",
      },
    ],
  },
  "longest-increasing-subsequence": {
    summary:
      "Strict inequality (duplicates do not extend the streak) and strictly decreasing arrays are common pitfalls.",
    pitfalls: [
      {
        title: "Allowing Equal Values to Extend Streak",
        whyItFails:
          "The subsequence must be STRICTLY increasing—using <= instead of < counts repeated numbers as growing.",
        whatToGuard:
          "Require strictly nums[j] < nums[i] (or replace first tail >= num in binary search).",
      },
      {
        title: "Negative Numbers or Decreasing Sequences",
        whyItFails:
          "Initializing LIS length to 0 or assuming positive starts breaks all-negative or falling sequences.",
        whatToGuard: "Every non-empty sequence has minimum LIS length 1.",
      },
    ],
  },
  "word-break": {
    summary:
      "Greedy prefix matching gets stuck when a shorter dictionary word leads to a valid split.",
    pitfalls: [
      {
        title: "Greedy First-Match Prefix Trap",
        whyItFails:
          "Consuming the first or longest dictionary word from index 0 can strand the remainder when an overlapping shorter word was needed.",
        whatToGuard: "Explore all valid jump points with DP or memoized recursion.",
      },
      {
        title: "Exponential Re-Checking Without Memoization",
        whyItFails:
          "Multiple combinations reaching the same dead-end index will re-explore the tail repeatedly and time out.",
        whatToGuard: "Record both reachable and known-unreachable indices.",
      },
    ],
  },
  "longest-common-subsequence": {
    summary:
      "Confusing subsequence (gaps allowed) with substring (contiguous only) and row/column indexing errors.",
    pitfalls: [
      {
        title: "Resetting Count on Mismatch (Substring Bug)",
        whyItFails:
          "Setting dp[i][j] = 0 when characters differ computes Longest Common Substring instead of Subsequence.",
        whatToGuard: "Carry forward max(dp[i-1][j], dp[i][j-1]) on mismatches.",
      },
      {
        title: "1D Rolling Array Overwrite Order",
        whyItFails:
          "Updating a single 1D DP row without saving the previous diagonal value corrupts dp[i-1][j-1].",
        whatToGuard: "Save the previous diagonal cell before overwriting.",
      },
    ],
  },
  "merge-intervals": {
    summary:
      "Unsorted input, touching endpoints, and one interval swallowing another completely cause bugs.",
    pitfalls: [
      {
        title: "Assuming Input Is Already Sorted",
        whyItFails:
          "Unsorted intervals can separate overlapping spans so a single linear pass misses merges.",
        whatToGuard: "Always sort intervals by start time ascending first.",
      },
      {
        title: "Shrinking End Time on Contained Intervals",
        whyItFails:
          "Setting last.end = next.end instead of max(last.end, next.end) truncates a wide interval when a smaller one sits inside it.",
        whatToGuard: "Always update end to max(last.end, next.end).",
      },
      {
        title: "Touching Endpoints",
        whyItFails:
          "Using strict < instead of <= fails to merge intervals that meet at the exact same point.",
        whatToGuard: "Merge whenever next.start <= last.end.",
      },
    ],
  },
  "insert-interval": {
    summary:
      "Inserting into empty arrays, strictly before all intervals, or bridging multiple intervals at once.",
    pitfalls: [
      {
        title: "New Interval Bridges Several Intervals",
        whyItFails:
          "Merging with only the first overlapping interval leaves later overlapping intervals unmerged.",
        whatToGuard:
          "Expand newInterval in a while loop across every interval with start <= newInterval.end.",
      },
      {
        title: "New Interval Before All Existing or Empty List",
        whyItFails:
          "Forgetting to append newInterval when no overlap occurs drops the inserted interval completely.",
        whatToGuard: "Always append newInterval between the 'before' and 'after' phases.",
      },
      {
        title: "Touching Boundary Overlap",
        whyItFails: "Using strict < instead of <= fails to merge touching intervals.",
        whatToGuard: "Treat start <= newInterval.end and end >= newInterval.start as overlapping.",
      },
    ],
  },
  "non-overlapping-intervals": {
    summary:
      "Sorting by start time instead of end time and mishandling negative endpoints are the main errors.",
    pitfalls: [
      {
        title: "Sorting by Start Time Instead of End Time",
        whyItFails:
          "Keeping a very long early-starting interval forces removing multiple shorter intervals inside it.",
        whatToGuard:
          "Sort intervals by end time ascending so you always keep the earliest-finishing interval.",
      },
      {
        title: "Touching Intervals Counted as Overlapping",
        whyItFails:
          "Treating end == next.start as an overlap needlessly removes valid back-to-back intervals.",
        whatToGuard: "Only remove when next.start < prevEnd (strictly less).",
      },
      {
        title: "Initializing prevEnd to 0 With Negative Coordinates",
        whyItFails: "Hardcoding prevEnd = 0 fails when intervals have negative end times.",
        whatToGuard: "Initialize prevEnd from the first sorted interval's end time.",
      },
    ],
  },
  "rotate-image": {
    summary:
      "Swapping full matrix instead of upper triangle during transpose undoes your own swaps!",
    pitfalls: [
      {
        title: "Swapping Every (i, j) Pair Twice During Transpose",
        whyItFails:
          "Looping j from 0 to n-1 swaps (i, j) with (j, i) and later swaps them right back to the original matrix.",
        whatToGuard: "Loop j strictly from i + 1 to n - 1 during transpose.",
      },
      {
        title: "Mutating vs Returning a New Matrix",
        whyItFails:
          "Reassigning the parameter variable to a newly allocated matrix leaves the caller's matrix unchanged.",
        whatToGuard: "Perform swaps strictly in-place on the input array.",
      },
    ],
  },
  "set-matrix-zeroes": {
    summary:
      "Zeroing rows immediately during the first scan or colliding row-0 / col-0 flags corrupts non-zero cells.",
    pitfalls: [
      {
        title: "Cascading Zeroes During First Pass",
        whyItFails:
          "Zeroing out rows/columns as soon as you spot a 0 makes later cells look like original zeroes and turns the whole matrix to 0.",
        whatToGuard: "Mark header flags first, then apply zeroes in a separate pass.",
      },
      {
        title: "Top-Left Corner (0,0) Flag Collision",
        whyItFails:
          "Using matrix[0][0] for both row 0 and col 0 causes a zero in column 0 to wipe out row 0 unintentionally.",
        whatToGuard: "Keep a dedicated separate boolean flag for column 0 (or row 0).",
      },
      {
        title: "Non-Square Rectangular Matrices",
        whyItFails:
          "Using matrix.length for both row and column bounds crashes or skips cells when rows !== cols.",
        whatToGuard: "Track rows = matrix.length and cols = matrix[0].length separately.",
      },
    ],
  },
  "spiral-matrix": {
    summary:
      "Rectangular matrices and 1-row / 1-column shapes duplicate middle elements without boundary checks.",
    pitfalls: [
      {
        title: "Double-Reading Center Row or Column on Rectangular Grids",
        whyItFails:
          "After sweeping top and right on a 1-row or single-middle-row grid, sweeping bottom without rechecking top <= bottom reads the same cells backward.",
        whatToGuard:
          "Check top <= bottom before sweeping bottom, and left <= right before sweeping left.",
      },
      {
        title: "1x1 or Single-Column Matrix",
        whyItFails: "Hardcoding four sweeps per loop adds duplicate elements on thin matrices.",
        whatToGuard: "Verify single-row and single-column inputs return exact element count.",
      },
    ],
  },
};
