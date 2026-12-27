import type { ProblemHintGuide } from "./problem-guides-types";

export const PROBLEM_HINTS_PART_2: Record<string, ProblemHintGuide> = {
  "lru-cache": {
    mentalModel:
      "Think of a desk tray that holds only K folders, ordered from most recently touched (front) to stalest (back). A hash map lets you grab any folder instantly by name, while a doubly linked list (or insertion-ordered map) lets you yank a folder out and move it to the freshest end—or drop the stalest one when full.",
    steps: [
      "Store key-to-value entries in a structure preserving recency order.",
      "On get(key): if missing return -1; otherwise move that key to most-recently-used and return its value.",
      "On put(key, val): if key exists, remove its old slot first; insert at most-recently-used.",
      "If size exceeds capacity, evict the oldest (least recently used) entry.",
    ],
    examples: [
      {
        level: "easy",
        title: "Basic Eviction at Capacity 2",
        inputSummary: "Cap 2: put(1,1), put(2,2), get(1), put(3,3), get(2)",
        walkthrough:
          "After put(1), put(2), order is [1, 2]. Calling get(1) refreshes 1 so order becomes [2, 1]. Adding 3 evicts the oldest (2), leaving [1, 3].",
        answer: "get(1) -> 1, get(2) -> -1",
      },
      {
        level: "medium",
        title: "Updating Existing Key Refreshes Recency",
        inputSummary: "Cap 2: put(1,1), put(2,2), put(1,10), put(3,3), get(1), get(2)",
        walkthrough:
          "Updating key 1 to 10 counts as using it! Order flips from [1, 2] to [2, 1], so put(3) evicts 2 instead of 1.",
        answer: "get(1) -> 10, get(2) -> -1",
      },
      {
        level: "hard",
        title: "Capacity 1 Churn",
        inputSummary: "Cap 1: put(2,1), get(2), put(3,2), get(2), get(3)",
        walkthrough:
          "With capacity 1, every distinct key insertion immediately evicts the sole existing item, leaving only the newest key.",
        answer: "1, -1, 2",
      },
    ],
  },
  "invert-binary-tree": {
    mentalModel:
      "Flipping a tree in a mirror means every single node simply swaps its left child with its right child, then asks both children to do the exact same swap on their subtrees.",
    steps: [
      "If the current node is empty (null), return null.",
      "Swap the node's left and right child references.",
      "Recursively invert the left subtree and the right subtree.",
      "Return the root node.",
    ],
    examples: [
      {
        level: "easy",
        title: "Balanced 3-Level Tree",
        inputSummary: "Root 4, children 2 & 7; 2 has (1,3); 7 has (6,9)",
        walkthrough:
          "Root swaps 2 and 7. Node 7 swaps 6 and 9 to (9,6). Node 2 swaps 1 and 3 to (3,1).",
        answer: "4 -> [7, 2] -> [9, 6, 3, 1]",
      },
      {
        level: "medium",
        title: "One-Sided Skewed Branch",
        inputSummary: "Root 1 -> right child 2 -> right child 3",
        walkthrough:
          "Node 1 swaps (null, 2) into (2, null), and node 2 swaps (null, 3) into (3, null), mirroring the entire spine to the left.",
        answer: "1 -> left 2 -> left 3",
      },
      {
        level: "hard",
        title: "Empty Tree or Single Leaf",
        inputSummary: "Tree: empty or [1]",
        walkthrough:
          "Base case handles null safely without crashing; single node swaps two nulls and stays [1].",
        answer: "Empty or [1]",
      },
    ],
  },
  "maximum-depth-of-binary-tree": {
    mentalModel:
      "Ask your left child how tall its subtree is, and ask your right child how tall its subtree is. Your own height is simply 1 (for yourself) plus the taller of those two answers!",
    steps: [
      "If the node is null, its depth is 0.",
      "Recursively find the depth of the left subtree.",
      "Recursively find the depth of the right subtree.",
      "Return 1 + the larger of the two depths.",
    ],
    examples: [
      {
        level: "easy",
        title: "Three-Level Tree",
        inputSummary: "3 -> left 9, right 20 (with 15, 7)",
        walkthrough:
          "9 has depth 1. 20 has children 15 and 7 (depth 1 each), so 20 has depth 2. Root 3 takes 1 + max(1, 2) = 3.",
        answer: "3",
      },
      {
        level: "medium",
        title: "Lopsided Tree",
        inputSummary: "1 -> right 2 -> right 3 -> right 4",
        walkthrough:
          "Every left child reports depth 0 while the right chain climbs 1 -> 2 -> 3 -> 4.",
        answer: "4",
      },
      {
        level: "hard",
        title: "Empty Tree",
        inputSummary: "Root is null",
        walkthrough:
          "An empty tree has zero nodes along any path, returning 0 directly from the base case.",
        answer: "0",
      },
    ],
  },
  "same-tree": {
    mentalModel:
      "Walk both trees in lockstep. At every pair of nodes: if both are missing, that spot matches! If only one is missing or their values differ, they don't match. Otherwise, both their left sides AND their right sides must match too.",
    steps: [
      "If both nodes are null, return true.",
      "If one is null and the other isn't, or their values differ, return false.",
      "Recursively check left-with-left AND right-with-right.",
      "Return true only if both recursive checks pass.",
    ],
    examples: [
      {
        level: "easy",
        title: "Identical Triangles",
        inputSummary: "Tree A: [1, 2, 3] | Tree B: [1, 2, 3]",
        walkthrough:
          "Roots match (1 == 1), left leaves match (2 == 2), right leaves match (3 == 3).",
        answer: "True",
      },
      {
        level: "medium",
        title: "Same Values, Mirrored Structure",
        inputSummary: "Tree A: 1 -> left 2 | Tree B: 1 -> right 2",
        walkthrough:
          "Roots match (1 == 1), but checking left children compares 2 against null — mismatch!",
        answer: "False",
      },
      {
        level: "hard",
        title: "Deep Difference in One Leaf",
        inputSummary: "Tree A: [1, 2, 1] | Tree B: [1, 1, 2]",
        walkthrough:
          "Roots match, then left check immediately catches 2 != 1 and short-circuits without needing extra work.",
        answer: "False",
      },
    ],
  },
  "subtree-of-another-tree": {
    mentalModel:
      "Visit every node in the main tree and ask: does the subtree rooted right here look identical to the target pattern? Checking 'is identical' uses our exact Same Tree helper.",
    steps: [
      "If the target subtree is null, return true; if the main tree runs out (null), return false.",
      "Check if the current main-tree node and the target root form an identical tree.",
      "If not, check whether the target matches anywhere inside the left child OR right child.",
      "Return true as soon as any match succeeds.",
    ],
    examples: [
      {
        level: "easy",
        title: "Exact Match Inside Left Branch",
        inputSummary: "Main: [3, 4, 5, 1, 2] | Target: [4, 1, 2]",
        walkthrough:
          "Root 3 fails Same Tree with 4. Moving to left child 4, Same Tree matches [4, 1, 2] completely!",
        answer: "True",
      },
      {
        level: "medium",
        title: "Extra Descendant Breaks Match",
        inputSummary: "Main: [3, 4, 5, 1, 2, null, null, null, null, 0] | Target: [4, 1, 2]",
        walkthrough:
          "At node 4, child 2 still has a child 0, whereas target's 2 is a leaf. Same Tree properly rejects partial matches that leave extra trailing nodes.",
        answer: "False",
      },
      {
        level: "hard",
        title: "Repeated Root Values",
        inputSummary: "Main: 1 -> left 1 | Target: [1]",
        walkthrough:
          "Root 1 fails because it has a left child, so recursion continues down to the leaf 1, which matches [1]!",
        answer: "True",
      },
    ],
  },
  "lowest-common-ancestor-of-a-binary-search-tree": {
    mentalModel:
      "In a Binary Search Tree, smaller values live left and larger values live right. Start at the root: if BOTH target values are smaller than current, go left; if BOTH are larger, go right. The moment they split onto different sides (or one equals current), you are standing right on their Lowest Common Ancestor!",
    steps: [
      "Start a pointer at the BST root.",
      "If both P and Q are smaller than the current node's value, move to the left child.",
      "If both P and Q are larger than the current node's value, move to the right child.",
      "Otherwise, the paths diverge (or one matches current) — return the current node.",
    ],
    examples: [
      {
        level: "easy",
        title: "Targets on Opposite Sides of Root",
        inputSummary: "BST root 6, left 2, right 8 | P: 2, Q: 8",
        walkthrough:
          "2 is smaller than 6 and 8 is larger than 6. They split right at 6 immediately.",
        answer: "6",
      },
      {
        level: "medium",
        title: "One Target Is Ancestor of the Other",
        inputSummary: "BST root 6, left 2 (right 4) | P: 2, Q: 4",
        walkthrough:
          "Both 2 and 4 are less than 6 -> step left to 2. Now P equals 2, so they cannot both go strictly left or right — stop at 2!",
        answer: "2",
      },
      {
        level: "hard",
        title: "Deep Split Far Down the Tree",
        inputSummary: "BST root 6, left 2 (right 4 -> 3, 5) | P: 3, Q: 5",
        walkthrough:
          "Both < 6 (go to 2), both > 2 (go to 4). At 4, 3 < 4 < 5, so they diverge at 4.",
        answer: "4",
      },
    ],
  },
  "binary-tree-level-order-traversal": {
    mentalModel:
      "Read the tree layer by layer like lines on a page using a waiting queue. At the start of each layer, snapshot how many nodes are currently waiting in line—that exact count tells you how many nodes belong to THIS level before their children start the next level.",
    steps: [
      "If root is null, return an empty list; otherwise put root in a queue.",
      "While the queue is not empty, record its current size N as this level's count.",
      "Pop exactly N nodes, saving their values and pushing their non-null children into the back of the queue.",
      "Append this level's values to the final result.",
    ],
    examples: [
      {
        level: "easy",
        title: "Three Levels",
        inputSummary: "Tree: [3, 9, 20, null, null, 15, 7]",
        walkthrough:
          "Queue starts with [3] (size 1) -> level [3], pushes 9, 20. Next size 2 -> level [9, 20], pushes 15, 7. Next size 2 -> level [15, 7].",
        answer: "[[3], [9, 20], [15, 7]]",
      },
      {
        level: "medium",
        title: "Single-Child Chain",
        inputSummary: "Tree: 1 -> left 2 -> right 3",
        walkthrough: "Each level snapshots size 1, producing one-element arrays per depth.",
        answer: "[[1], [2], [3]]",
      },
      {
        level: "hard",
        title: "Empty Tree",
        inputSummary: "Tree: empty",
        walkthrough: "Guard against null root upfront so we never push null into the queue.",
        answer: "[]",
      },
    ],
  },
  "validate-binary-search-tree": {
    mentalModel:
      "It is NOT enough to check just your immediate children—every node in the entire left subtree must be strictly smaller than you, and every node in the right subtree strictly larger. Pass an allowed (min, max) range down as you descend: going left tightens the max ceiling; going right raises the min floor.",
    steps: [
      "Start at root with range (-Infinity, +Infinity).",
      "At each node, verify min < node.val < max; if violated, return false.",
      "Check left child with range (min, node.val).",
      "Check right child with range (node.val, max); return true only if both pass.",
    ],
    examples: [
      {
        level: "easy",
        title: "Valid Simple BST",
        inputSummary: "Tree: [2, 1, 3]",
        walkthrough: "2 fits (-Inf, +Inf). 1 fits (-Inf, 2). 3 fits (2, +Inf).",
        answer: "True",
      },
      {
        level: "medium",
        title: "Grandchild Violates Root Ceiling",
        inputSummary: "Root 5, left 1, right 4 (with 3, 6)",
        walkthrough:
          "4 is right of 5 and fails immediately (4 is not > 5). Even trickier: if right were 6 with left child 3, 3 < 6 looks fine locally, but 3 violates root 5's floor (3 < 5)!",
        answer: "False",
      },
      {
        level: "hard",
        title: "Duplicate Value Trap",
        inputSummary: "Tree: [2, 2, 2]",
        walkthrough:
          "BST requires STRICT inequality. Checking min < val < max rejects equal values immediately.",
        answer: "False",
      },
    ],
  },
  "kth-smallest-element-in-a-bst": {
    mentalModel:
      "Visiting a Binary Search Tree in Left -> Node -> Right (in-order) order ALWAYS visits its values from smallest to largest! Simply perform an in-order traversal and count down K steps—the K-th node you visit is your answer.",
    steps: [
      "Traverse using an iterative stack (or recursion): push all left children down the spine.",
      "Pop a node and decrement K by 1.",
      "When K hits 0, return that node's value immediately.",
      "Otherwise move to its right child and repeat.",
    ],
    examples: [
      {
        level: "easy",
        title: "First Smallest",
        inputSummary: "BST: [3, 1, 4, null, 2] | K: 1",
        walkthrough:
          "Walk left from 3 to 1 (no left child). Pop 1 -> K becomes 0 -> return 1 right away!",
        answer: "1",
      },
      {
        level: "medium",
        title: "Mid-Tree Rank",
        inputSummary: "BST: [5, 3, 6, 2, 4, null, null, 1] | K: 3",
        walkthrough: "In-order visits 1, then 2, then 3! On the third pop, K reaches 0.",
        answer: "3",
      },
      {
        level: "hard",
        title: "Largest Element (Right Spine)",
        inputSummary: "BST: [2, 1, 3] | K: 3",
        walkthrough: "Visits 1, pops 2, then steps right to 3 as the 3rd element.",
        answer: "3",
      },
    ],
  },
  "construct-binary-tree-from-preorder-and-inorder-traversal": {
    mentalModel:
      "Preorder always hands you the next root first (Root, Left, Right). Once you take that root value, look up where it sits in the Inorder list (Left, Root, Right): everything to its left in Inorder belongs to the left subtree, and everything to its right belongs to the right subtree!",
    steps: [
      "Build a quick lookup map from value to its index in the inorder array.",
      "Keep a pointer advancing through preorder to pick the current root.",
      "Find that root's split position in inorder.",
      "Recursively build the left subtree from indices before the split, then the right subtree from indices after the split.",
    ],
    examples: [
      {
        level: "easy",
        title: "Five-Node Tree",
        inputSummary: "Pre: [3, 9, 20, 15, 7] | In: [9, 3, 15, 20, 7]",
        walkthrough:
          "Pre[0] = 3 is root. In Inorder, [9] is left of 3 and [15, 20, 7] is right of 3. Next in Pre is 9 (fills left), then 20 (splits [15] and [7]).",
        answer: "[3, 9, 20, null, null, 15, 7]",
      },
      {
        level: "medium",
        title: "Left-Only Skewed Tree",
        inputSummary: "Pre: [1, 2, 3] | In: [3, 2, 1]",
        walkthrough:
          "Root 1 sits at the very end of Inorder, meaning its right slice is empty and all remaining nodes belong left.",
        answer: "[1, 2, null, 3]",
      },
      {
        level: "hard",
        title: "Single-Node Tree",
        inputSummary: "Pre: [-1] | In: [-1]",
        walkthrough: "Root -1 has empty slices on both sides, producing a single leaf node.",
        answer: "[-1]",
      },
    ],
  },
  "binary-tree-maximum-path-sum": {
    mentalModel:
      "Any path has one highest turning-point node. At each node, compute two things: (1) the best 'arch' path passing through me using BOTH my left and right branches (to update our global record), and (2) the single best straight branch I can hand upward to my parent (ignoring negative branches by clamping to 0).",
    steps: [
      "Track a global maximum path sum initialized to -Infinity.",
      "Recursively ask left and right children for their best downward gain (clamped to at least 0).",
      "Update the global max with (node.val + leftGain + rightGain) — the full arch through this node.",
      "Return (node.val + max(leftGain, rightGain)) upward to the parent.",
    ],
    examples: [
      {
        level: "easy",
        title: "Positive Triangle",
        inputSummary: "Tree: [1, 2, 3]",
        walkthrough: "Left gives 2, right gives 3. Arch at root = 2 + 1 + 3 = 6.",
        answer: "6",
      },
      {
        level: "medium",
        title: "Negative Root Skipped by Subtree",
        inputSummary: "Tree: [-10, 9, 20, null, null, 15, 7]",
        walkthrough:
          "Arch at 20 gives 15 + 20 + 7 = 42. Root -10 gives 9 + (-10) + 35 = 34, so 42 remains the best!",
        answer: "42",
      },
      {
        level: "hard",
        title: "All-Negative Tree",
        inputSummary: "Tree: [-3, -5, -1]",
        walkthrough:
          "Every node clamps negative child gains to 0, so each node evaluates itself alone: -3, -5, and -1. The least-negative single node (-1) wins!",
        answer: "-1",
      },
    ],
  },
  "number-of-islands": {
    mentalModel:
      "Scan the grid cell by cell like reading a map. Whenever your finger touches unvisited land ('1'), increment your island counter by 1, then immediately flood-fill (sink) every connected land cell in that island to water ('0') so you never count the same island twice.",
    steps: [
      "Loop through every row and column in the grid.",
      "When you find a '1', add 1 to your island count.",
      "Run a flood fill (DFS or BFS) from that cell to mark all 4-directionally connected '1's as visited ('0').",
      "Continue scanning until the grid is finished.",
    ],
    examples: [
      {
        level: "easy",
        title: "Single Giant Island",
        inputSummary: "4x5 grid with connected top-left '1' block",
        walkthrough:
          "First '1' at (0,0) adds 1 and sinks the whole connected landmass, leaving only '0's behind.",
        answer: "1",
      },
      {
        level: "medium",
        title: "Diagonal Lands Are Separate",
        inputSummary: "Grid with '1's at top-left, center, and bottom-right separated by '0's",
        walkthrough:
          "Because islands only connect horizontally and vertically (not diagonally), three separate flood fills trigger.",
        answer: "3",
      },
      {
        level: "hard",
        title: "All Water Grid",
        inputSummary: "Grid filled entirely with '0'",
        walkthrough: "No '1' is ever encountered, so flood fill never triggers and count stays 0.",
        answer: "0",
      },
    ],
  },
  "clone-graph": {
    mentalModel:
      "If you clone nodes blindly in a graph with cycles, you will loop forever! Keep a dictionary mapping every original node to its brand-new twin. Before creating a clone, check the dictionary: if a twin already exists, reuse it; otherwise create it, save it in the dictionary FIRST, then clone all its neighbors.",
    steps: [
      "If the start node is null, return null.",
      "Keep a map from OriginalNode to ClonedNode.",
      "In a recursive/BFS helper: if the node is already in the map, return its stored clone.",
      "Otherwise create the new node, store it in the map immediately, and recursively populate its neighbors list.",
    ],
    examples: [
      {
        level: "easy",
        title: "Four-Node Square Cycle",
        inputSummary: "1-2-3-4-1",
        walkthrough:
          "Clone 1 (stored) -> clone 2 -> clone 3 -> clone 4 -> neighbor 1 is already in map, so link directly back to cloned 1 without infinite recursion!",
        answer: "Deep copy of 1-2-3-4-1",
      },
      {
        level: "medium",
        title: "Single Isolated Node",
        inputSummary: "Node 1 with no neighbors",
        walkthrough: "Creates new Node(1) with empty neighbors list and stores it.",
        answer: "New Node(1)",
      },
      {
        level: "hard",
        title: "Empty Graph",
        inputSummary: "Null input",
        walkthrough: "Base check returns null immediately without trying to read node properties.",
        answer: "Null",
      },
    ],
  },
  "course-schedule": {
    mentalModel:
      "Think of prerequisites as arrows: Course A -> Course B means you must finish A before B. Count how many prerequisites each course is waiting on (in-degree). Start with every course that has 0 prerequisites; each time you finish one, cross it off its dependent courses—if all N courses eventually unlock, there is no cycle!",
    steps: [
      "Build an adjacency list of dependencies and an in-degree count array for all courses.",
      "Put every course with in-degree 0 into a queue (ready to take now).",
      "Pop a ready course, increment finished count, and subtract 1 from each dependent course's in-degree; enqueue any that hit 0.",
      "Return true if finished count equals numCourses.",
    ],
    examples: [
      {
        level: "easy",
        title: "Simple Linear Chain",
        inputSummary: "2 courses | Prereq: [1, 0] (0 before 1)",
        walkthrough:
          "Course 0 has 0 prereqs -> taken! Unlocks Course 1 -> taken! 2 of 2 completed.",
        answer: "True",
      },
      {
        level: "medium",
        title: "Deadlock Cycle",
        inputSummary: "2 courses | Prereqs: [1, 0] and [0, 1]",
        walkthrough:
          "Both courses have in-degree 1, so the queue starts empty. Zero courses finish (< 2).",
        answer: "False",
      },
      {
        level: "hard",
        title: "Disconnected Graph With One Cycle",
        inputSummary: "4 courses | [1, 0] plus cycle [2, 3], [3, 2]",
        walkthrough:
          "Courses 0 and 1 complete cleanly (finished = 2), but 2 and 3 remain stuck at in-degree 1, so total finished is 2 != 4.",
        answer: "False",
      },
    ],
  },
  "climbing-stairs": {
    mentalModel:
      "To stand on step N, your very last move had to come either from step (N-1) with a 1-step hop OR from step (N-2) with a 2-step hop. So the total ways to reach step N is simply Ways(N-1) + Ways(N-2)—just keep the last two totals as you walk upward!",
    steps: [
      "Handle small cases: 1 way for step 1, 2 ways for step 2.",
      "Keep two variables representing the ways to reach the previous two steps.",
      "Loop from step 3 up to N: each new step equals the sum of the previous two.",
      "Return the final step total.",
    ],
    examples: [
      {
        level: "easy",
        title: "Three Steps",
        inputSummary: "N: 3",
        walkthrough: "Step 1 = 1 way, Step 2 = 2 ways. Step 3 = 1 + 2 = 3 ways (1+1+1, 1+2, 2+1).",
        answer: "3",
      },
      {
        level: "medium",
        title: "Five Steps",
        inputSummary: "N: 5",
        walkthrough: "Sequence builds cleanly: 1, 2, 3, 5, 8.",
        answer: "8",
      },
      {
        level: "hard",
        title: "Single Step Boundary",
        inputSummary: "N: 1",
        walkthrough: "Returning N directly for N <= 2 avoids reading out of range or overcounting.",
        answer: "1",
      },
    ],
  },
  "coin-change": {
    mentalModel:
      "Imagine building a table of the minimum coins needed to make every amount from 0 up to Target. Amount 0 takes 0 coins. For each amount A, test every coin C: if you use coin C last, you need 1 + BestCoins(A - C). Take the smallest across all coins!",
    steps: [
      "Create an array dp of size (amount + 1) filled with Infinity, except dp[0] = 0.",
      "For each amount from 1 to target amount, try every coin <= current amount.",
      "Update dp[a] = min(dp[a], 1 + dp[a - coin]).",
      "If dp[amount] is still Infinity, return -1; otherwise return dp[amount].",
    ],
    examples: [
      {
        level: "easy",
        title: "Greedy Works Here",
        inputSummary: "Coins: 1, 2, 5 | Amount: 11",
        walkthrough: "5 + 5 + 1 uses 3 coins, which beats 5+2+2+2 (4 coins).",
        answer: "3",
      },
      {
        level: "medium",
        title: "Where Greedy Fails!",
        inputSummary: "Coins: 1, 3, 4 | Amount: 6",
        walkthrough:
          "Greedy would grab 4 + 1 + 1 (3 coins). Dynamic programming checks dp[6-3] + 1 = dp[3] + 1 = 2 coins (3 + 3)!",
        answer: "2",
      },
      {
        level: "hard",
        title: "Impossible Amount",
        inputSummary: "Coins: 2, 5 | Amount: 3",
        walkthrough: "No combination reaches 3: dp[3] stays Infinity, so we cleanly return -1.",
        answer: "-1",
      },
    ],
  },
  "longest-increasing-subsequence": {
    mentalModel:
      "Keep a small 'tails' list where tails[k] is the smallest ending number of any increasing subsequence of length (k + 1) found so far. For each new number: if it's bigger than the last tail, extend your longest streak! Otherwise binary-search to replace the first tail >= it, keeping future endings as small as possible.",
    steps: [
      "Maintain an initially empty tails array.",
      "For each number in the input, binary-search tails for the first element >= number.",
      "If none exists (it's larger than all tails), append it to grow the LIS.",
      "Otherwise overwrite that position with the smaller number; the final length of tails is the answer.",
    ],
    examples: [
      {
        level: "easy",
        title: "Classic Mixed Sequence",
        inputSummary: "Numbers: 10, 9, 2, 5, 3, 7, 101, 18",
        walkthrough:
          "Tails evolves: [10] -> [9] -> [2] -> [2, 5] -> [2, 3] -> [2, 3, 7] -> [2, 3, 7, 101] -> [2, 3, 7, 18]. Length is 4!",
        answer: "4",
      },
      {
        level: "medium",
        title: "Strictly Increasing Requirement (Duplicates)",
        inputSummary: "Numbers: 7, 7, 7, 7",
        walkthrough:
          "Each 7 replaces the existing 7 (using >=, not >) rather than appending, keeping length at 1.",
        answer: "1",
      },
      {
        level: "hard",
        title: "Strictly Decreasing Sequence",
        inputSummary: "Numbers: 9, 6, 4, 1",
        walkthrough: "Every smaller number overwrites index 0, giving length 1.",
        answer: "1",
      },
    ],
  },
  "word-break": {
    mentalModel:
      "Think of stepping stones across a river of letters. Position 0 (before the string) is reachable. A later position i is reachable if there exists an earlier reachable stepping stone j such that the slice from j to i is a valid dictionary word!",
    steps: [
      "Put dictionary words into a Set for fast lookup.",
      "Create a boolean array canReach of size (length + 1) with canReach[0] = true.",
      "For each end index i from 1 to length, check earlier indices j where canReach[j] is true.",
      "If substring(j, i) is in the dictionary, mark canReach[i] = true and move to the next i.",
    ],
    examples: [
      {
        level: "easy",
        title: "Two Clean Words",
        inputSummary: "Text: 'leetcode' | Dict: ['leet', 'code']",
        walkthrough:
          "Position 0 is true -> 'leet' marks position 4 true -> from 4, 'code' marks position 8 true.",
        answer: "True",
      },
      {
        level: "medium",
        title: "Greedy Trap Requiring Backtracking",
        inputSummary: "Text: 'cars' | Dict: ['car', 'ca', 'rs']",
        walkthrough:
          "Greedy picking 'car' gets stuck at 's'. Tracking all reachable stones marks BOTH position 2 ('ca') and 3 ('car') true, letting 'rs' jump from 2 to 4!",
        answer: "True",
      },
      {
        level: "hard",
        title: "Overlapping Unreachable Tail",
        inputSummary: "Text: 'catsandog' | Dict: ['cats', 'dog', 'sand', 'and', 'cat']",
        walkthrough:
          "Both 'cat'+'sand' and 'cats'+'and' land at position 7 ('og'), which isn't 'dog', leaving the final stone unreachable.",
        answer: "False",
      },
    ],
  },
  "longest-common-subsequence": {
    mentalModel:
      "Compare the two strings on a 2D grid. When the current letter of A matches the current letter of B, they extend the best diagonal answer by +1! When they don't match, you get the better score between skipping A's letter (top) or skipping B's letter (left).",
    steps: [
      "Create a DP table (or 1D rolling row) of size (lenA + 1) x (lenB + 1) initialized to 0.",
      "For each pair of positions (i, j): if A[i-1] == B[j-1], set dp[i][j] = 1 + dp[i-1][j-1].",
      "Else set dp[i][j] = max(dp[i-1][j], dp[i][j-1]).",
      "The bottom-right cell holds the longest common subsequence length.",
    ],
    examples: [
      {
        level: "easy",
        title: "Subsequence Spread Out",
        inputSummary: "A: 'abcde' | B: 'ace'",
        walkthrough:
          "'a', 'c', 'e' all match in order even with skipped letters between them, building 1 -> 2 -> 3.",
        answer: "3",
      },
      {
        level: "medium",
        title: "Interleaved Common Letters",
        inputSummary: "A: 'oxcpqrsvwf' | B: 'shmtulqrypy'",
        walkthrough: "Only 'q' and 'r' align in relative order across both strings.",
        answer: "2",
      },
      {
        level: "hard",
        title: "Zero Common Letters",
        inputSummary: "A: 'abc' | B: 'def'",
        walkthrough: "No diagonal match ever fires, so all cells stay 0.",
        answer: "0",
      },
    ],
  },
  "merge-intervals": {
    mentalModel:
      "Sort all meetings by their start time first so overlapping meetings sit side-by-side. Walk through them keeping the latest merged meeting: if the next meeting starts before or right when the current one ends, stretch the end time to cover both; otherwise start a brand-new interval.",
    steps: [
      "Sort intervals by start time ascending.",
      "Start the result list with the first interval.",
      "For each next interval, compare its start against the last merged interval's end.",
      "If next.start <= last.end, update last.end = max(last.end, next.end); else push next as a new entry.",
    ],
    examples: [
      {
        level: "easy",
        title: "Two Overlapping + Two Separate",
        inputSummary: "[1,3], [2,6], [8,10], [15,18]",
        walkthrough:
          "[1,3] and [2,6] overlap (2 <= 3) -> merge to [1,6]. [8,10] and [15,18] stay separate.",
        answer: "[[1,6], [8,10], [15,18]]",
      },
      {
        level: "medium",
        title: "Unsorted Touching Endpoints",
        inputSummary: "[4,5], [1,4]",
        walkthrough: "Sorting puts [1,4] first. Since 4 <= 4, touching endpoints merge into [1,5].",
        answer: "[[1,5]]",
      },
      {
        level: "hard",
        title: "One Interval Completely Swallows Next",
        inputSummary: "[1,10], [2,4], [5,7]",
        walkthrough:
          "Taking max(10, 4) keeps end at 10 instead of shrinking it to 4! Both inner intervals absorb cleanly into [1,10].",
        answer: "[[1,10]]",
      },
    ],
  },
  "insert-interval": {
    mentalModel:
      "Since existing intervals are already sorted and non-overlapping, split them into three clean phases: (1) intervals ending strictly BEFORE the new one starts (copy as-is), (2) intervals overlapping the new one (expand the new interval's min start & max end), and (3) intervals starting strictly AFTER (copy as-is).",
    steps: [
      "Append all intervals whose end < newInterval.start.",
      "While intervals overlap (start <= newInterval.end), merge them into newInterval using min start and max end.",
      "Append the merged newInterval.",
      "Append all remaining intervals after it.",
    ],
    examples: [
      {
        level: "easy",
        title: "Merge With First Interval",
        inputSummary: "Intervals: [1,3], [6,9] | New: [2,5]",
        walkthrough:
          "[1,3] overlaps [2,5] -> stretches to [1,5]. [6,9] starts after 5 -> copied after.",
        answer: "[[1,5], [6,9]]",
      },
      {
        level: "medium",
        title: "Bridge Across Multiple Intervals",
        inputSummary: "Intervals: [1,2], [3,5], [6,7], [8,10], [12,16] | New: [4,8]",
        walkthrough:
          "[1,2] comes before. [3,5], [6,7], and [8,10] all overlap [4,8], merging into [3,10]. [12,16] follows.",
        answer: "[[1,2], [3,10], [12,16]]",
      },
      {
        level: "hard",
        title: "Insert Into Empty List or Before All",
        inputSummary: "Intervals: [5,7] | New: [1,3]",
        walkthrough:
          "Phase 1 skips, phase 2 skips (5 > 3), pushes [1,3], then phase 3 copies [5,7].",
        answer: "[[1,3], [5,7]]",
      },
    ],
  },
  "non-overlapping-intervals": {
    mentalModel:
      "Sort intervals by their END time! Always keep the meeting that finishes earliest—that frees up your calendar as soon as possible for future meetings. Whenever the next meeting starts before your kept meeting finishes, drop the next one and add 1 removal.",
    steps: [
      "Sort intervals by end time ascending.",
      "Track prevEnd = first interval's end and removals = 0.",
      "For each subsequent interval: if its start < prevEnd, increment removals (drop it).",
      "Otherwise update prevEnd to this interval's end.",
    ],
    examples: [
      {
        level: "easy",
        title: "Remove One Overlapping Long Span",
        inputSummary: "[1,2], [2,3], [3,4], [1,3]",
        walkthrough:
          "Sorted by end: [1,2], [2,3], [1,3], [3,4]. Keep [1,2] and [2,3]. [1,3] overlaps (1 < 3) -> drop! Keep [3,4].",
        answer: "1 removal",
      },
      {
        level: "medium",
        title: "Identical Intervals",
        inputSummary: "[1,2], [1,2], [1,2]",
        walkthrough:
          "Keep the first [1,2]; both remaining copies have start 1 < prevEnd 2, so 2 are removed.",
        answer: "2 removals",
      },
      {
        level: "hard",
        title: "Why Sort by End Time, Not Start Time",
        inputSummary: "[1,100], [11,22], [1,11], [2,12]",
        walkthrough:
          "Sorting by end picks [1,11] (ends earliest!) over [1,100], then keeps [11,22], removing only 2 instead of 3.",
        answer: "2 removals",
      },
    ],
  },
  "rotate-image": {
    mentalModel:
      "Rotating a square matrix 90 degrees clockwise in-place takes just two simple flips: first transpose it (swap row and column indices across the diagonal), then reverse every row left-to-right!",
    steps: [
      "Transpose the matrix by swapping matrix[i][j] with matrix[j][i] for j > i.",
      "Reverse each row horizontally.",
      "Both operations happen completely in-place with zero extra matrix allocation.",
    ],
    examples: [
      {
        level: "easy",
        title: "3x3 Matrix",
        inputSummary: "[[1,2,3],[4,5,6],[7,8,9]]",
        walkthrough:
          "Transpose gives [[1,4,7],[2,5,8],[3,6,9]]. Reversing each row gives [[7,4,1],[8,5,2],[9,6,3]].",
        answer: "[[7,4,1],[8,5,2],[9,6,3]]",
      },
      {
        level: "medium",
        title: "2x2 Matrix",
        inputSummary: "[[1,2],[3,4]]",
        walkthrough: "Transpose -> [[1,3],[2,4]], reverse rows -> [[3,1],[4,2]].",
        answer: "[[3,1],[4,2]]",
      },
      {
        level: "hard",
        title: "1x1 Matrix",
        inputSummary: "[[42]]",
        walkthrough: "Zero swaps occur and reversing a 1-element row leaves [[42]] untouched.",
        answer: "[[42]]",
      },
    ],
  },
  "set-matrix-zeroes": {
    mentalModel:
      "If you zero out rows and columns as soon as you see a 0, you won't know which zeroes were original and which you created! Instead, use the matrix's own top row and leftmost column as sticky notes to mark which rows/columns need zeroing—keeping one extra flag for column 0 so the top-left corner doesn't collide.",
    steps: [
      "Check if row 0 or column 0 itself contains any original zero using flags (or firstColZero flag + matrix[0][0]).",
      "Scan the inner cells: whenever matrix[r][c] == 0, mark matrix[r][0] = 0 and matrix[0][c] = 0.",
      "Zero out inner cells whose row marker OR column marker is 0.",
      "Finally zero out row 0 and/or column 0 if their flags were set.",
    ],
    examples: [
      {
        level: "easy",
        title: "Single Center Zero",
        inputSummary: "[[1,1,1],[1,0,1],[1,1,1]]",
        walkthrough:
          "The 0 at (1,1) marks row 1 header and col 1 header as 0. Second pass zeroes row 1 and col 1 cleanly.",
        answer: "[[1,0,1],[0,0,0],[1,0,1]]",
      },
      {
        level: "medium",
        title: "Corner Zeroes",
        inputSummary: "[[0,1,2,0],[3,4,5,2],[1,3,1,5]]",
        walkthrough:
          "Row 0 has zeroes at cols 0 and 3. Both row 0, col 0, and col 3 become 0 while inner non-zero rows keep their remaining values.",
        answer: "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]",
      },
      {
        level: "hard",
        title: "Zero Only in First Column (Not Row 0)",
        inputSummary: "[[1,2],[0,4]]",
        walkthrough:
          "Keeping a separate firstColZero flag avoids falsely marking row 0 via matrix[0][0], preserving value 2 in (0,1)!",
        answer: "[[0,2],[0,0]]",
      },
    ],
  },
  "spiral-matrix": {
    mentalModel:
      "Shrink four boundary walls inward like peeling an onion: top, right, bottom, left. Walk along the top wall (then push top down), walk down the right wall (push right in), and—if walls haven't crossed yet—walk bottom (push bottom up) and walk up left (push left in).",
    steps: [
      "Initialize top = 0, bottom = rows - 1, left = 0, right = cols - 1.",
      "Loop while top <= bottom and left <= right.",
      "Sweep top row left->right and increment top; sweep right col top->bottom and decrement right.",
      "If top <= bottom, sweep bottom row right->left and decrement bottom; if left <= right, sweep left col bottom->top and increment left.",
    ],
    examples: [
      {
        level: "easy",
        title: "3x3 Square Spiral",
        inputSummary: "[[1,2,3],[4,5,6],[7,8,9]]",
        walkthrough:
          "Outer ring collects 1,2,3 -> 6,9 -> 8,7 -> 4. Walls shrink to center 5 and finish.",
        answer: "[1,2,3,6,9,8,7,4,5]",
      },
      {
        level: "medium",
        title: "Rectangular 3x4 Matrix",
        inputSummary: "[[1,2,3,4],[5,6,7,8],[9,10,11,12]]",
        walkthrough:
          "Outer ring leaves a single middle row [6,7]. Checking top <= bottom before sweeping backward prevents duplicating [6,7]!",
        answer: "[1,2,3,4,8,12,11,10,9,5,6,7]",
      },
      {
        level: "hard",
        title: "Single Column Matrix",
        inputSummary: "[[1],[2],[3]]",
        walkthrough:
          "Top sweep grabs 1, right sweep grabs 2, 3, and checking left <= right stops the upward sweep from re-reading 2.",
        answer: "[1,2,3]",
      },
    ],
  },
};
