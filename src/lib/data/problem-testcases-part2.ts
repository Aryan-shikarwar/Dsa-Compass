import type { ProblemRunnerConfig } from "./problem-guides-types";

export const PROBLEM_TESTCASES_PART_2: Record<string, ProblemRunnerConfig> = {
  "lru-cache": {
    functionName: "LRUCache",
    kind: "classOps",
    comparator: "exact",
    starterCode: `class LRUCache {\n  constructor(capacity) {\n    \n  }\n  get(key) {\n    \n  }\n  put(key, value) {\n    \n  }\n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay:
          "cap=2: put(1,1), put(2,2), get(1), put(3,3), get(2), put(4,4), get(1), get(3), get(4)",
        expectedDisplay: "[null,null,null,1,null,-1,null,-1,3,4]",
        args: [
          ["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"],
          [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]],
        ],
        expected: [null, null, null, 1, null, -1, null, -1, 3, 4],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "cap=2: put(1,1), put(2,2), put(1,10), put(3,3), get(1), get(2)",
        expectedDisplay: "[null,null,null,null,null,10,-1]",
        args: [
          ["LRUCache", "put", "put", "put", "put", "get", "get"],
          [[2], [1, 1], [2, 2], [1, 10], [3, 3], [1], [2]],
        ],
        expected: [null, null, null, null, null, 10, -1],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "cap=1: put(2,1), get(2), put(3,2), get(2), get(3)",
        expectedDisplay: "[null,null,1,null,-1,2]",
        args: [
          ["LRUCache", "put", "get", "put", "get", "get"],
          [[1], [2, 1], [2], [3, 2], [2], [3]],
        ],
        expected: [null, null, 1, null, -1, 2],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [
          ["LRUCache", "get", "put", "get"],
          [[2], [99], [99, 5], [99]],
        ],
        expected: [null, -1, null, 5],
        failureClue: "Return -1 when getting a missing key before inserting.",
      },
      {
        id: "hid-2",
        args: [
          ["LRUCache", "put", "put", "get", "put", "get"],
          [[2], [1, 0], [2, 0], [1], [3, 0], [2]],
        ],
        expected: [null, null, null, 0, null, -1],
        failureClue: "Distinguish stored value 0 from missing key (-1).",
      },
    ],
  },
  "invert-binary-tree": {
    functionName: "invertTree",
    kind: "treeReturnArray",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction invertTree(root) {\n  // Invert the binary tree and return root\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "root = [4,2,7,1,3,6,9]",
        expectedDisplay: "[4,7,2,9,6,3,1]",
        args: [[4, 2, 7, 1, 3, 6, 9]],
        expected: [4, 7, 2, 9, 6, 3, 1],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "root = [2,1,3]",
        expectedDisplay: "[2,3,1]",
        args: [[2, 1, 3]],
        expected: [2, 3, 1],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "root = []",
        expectedDisplay: "[]",
        args: [[]],
        expected: [],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[1, 2]],
        expected: [1, null, 2],
        failureClue: "Handle asymmetric tree with missing right child.",
      },
      {
        id: "hid-2",
        args: [[42]],
        expected: [42],
        failureClue: "Single-node tree stays unchanged.",
      },
    ],
  },
  "maximum-depth-of-binary-tree": {
    functionName: "maxDepth",
    kind: "tree",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction maxDepth(root) {\n  // Return the maximum depth of the binary tree\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "root = [3,9,20,null,null,15,7]",
        expectedDisplay: "3",
        args: [[3, 9, 20, null, null, 15, 7]],
        expected: 3,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "root = [1,null,2]",
        expectedDisplay: "2",
        args: [[1, null, 2]],
        expected: 2,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "root = []",
        expectedDisplay: "0",
        args: [[]],
        expected: 0,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[1, null, 2, null, 3, null, 4]],
        expected: 4,
        failureClue: "Handle skewed tree of depth 4.",
      },
      {
        id: "hid-2",
        args: [[5]],
        expected: 1,
        failureClue: "Single-node tree has depth 1.",
      },
    ],
  },
  "same-tree": {
    functionName: "isSameTree",
    kind: "treeTwo",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction isSameTree(p, q) {\n  // Return true if trees p and q are structurally identical with same values\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "p = [1,2,3], q = [1,2,3]",
        expectedDisplay: "true",
        args: [
          [1, 2, 3],
          [1, 2, 3],
        ],
        expected: true,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "p = [1,2], q = [1,null,2]",
        expectedDisplay: "false",
        args: [
          [1, 2],
          [1, null, 2],
        ],
        expected: false,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "p = [1,2,1], q = [1,1,2]",
        expectedDisplay: "false",
        args: [
          [1, 2, 1],
          [1, 1, 2],
        ],
        expected: false,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[], []],
        expected: true,
        failureClue: "Two empty trees are considered the same.",
      },
      {
        id: "hid-2",
        args: [[0], [0]],
        expected: true,
        failureClue: "Handle node value 0 properly (do not treat 0 as falsy).",
      },
    ],
  },
  "subtree-of-another-tree": {
    functionName: "isSubtree",
    kind: "treeTwo",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction isSubtree(root, subRoot) {\n  // Return true if subRoot is a subtree of root\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "root = [3,4,5,1,2], subRoot = [4,1,2]",
        expectedDisplay: "true",
        args: [
          [3, 4, 5, 1, 2],
          [4, 1, 2],
        ],
        expected: true,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "root = [3,4,5,1,2,null,null,null,null,0], subRoot = [4,1,2]",
        expectedDisplay: "false",
        args: [
          [3, 4, 5, 1, 2, null, null, null, null, 0],
          [4, 1, 2],
        ],
        expected: false,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "root = [1,1], subRoot = [1]",
        expectedDisplay: "true",
        args: [[1, 1], [1]],
        expected: true,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [
          [1, 2, 3],
          [1, 2],
        ],
        expected: false,
        failureClue: "Subtree must include all descendants down to leaves.",
      },
      {
        id: "hid-2",
        args: [[5], [5]],
        expected: true,
        failureClue: "A tree is a subtree of itself.",
      },
    ],
  },
  "lowest-common-ancestor-of-a-binary-search-tree": {
    functionName: "lowestCommonAncestor",
    kind: "lcaBst",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction lowestCommonAncestor(root, p, q) {\n  // p and q are TreeNode objects; return the LCA TreeNode\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8",
        expectedDisplay: "6",
        args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8],
        expected: 6,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4",
        expectedDisplay: "2",
        args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4],
        expected: 2,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "root = [2,1], p = 2, q = 1",
        expectedDisplay: "2",
        args: [[2, 1], 2, 1],
        expected: 2,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 3, 5],
        expected: 4,
        failureClue: "Handle deep split inside left subtree.",
      },
      {
        id: "hid-2",
        args: [[6, 2, 8, 0, 4, 7, 9], 7, 9],
        expected: 8,
        failureClue: "Handle split inside right subtree.",
      },
    ],
  },
  "binary-tree-level-order-traversal": {
    functionName: "levelOrder",
    kind: "tree",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction levelOrder(root) {\n  // Return level-order traversal as number[][]\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "root = [3,9,20,null,null,15,7]",
        expectedDisplay: "[[3],[9,20],[15,7]]",
        args: [[3, 9, 20, null, null, 15, 7]],
        expected: [[3], [9, 20], [15, 7]],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "root = [1]",
        expectedDisplay: "[[1]]",
        args: [[1]],
        expected: [[1]],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "root = []",
        expectedDisplay: "[]",
        args: [[]],
        expected: [],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[1, 2, null, null, 3]],
        expected: [[1], [2], [3]],
        failureClue: "Handle single-child zig-zag depths.",
      },
      {
        id: "hid-2",
        args: [[0, -1, 1]],
        expected: [[0], [-1, 1]],
        failureClue: "Handle zero and negative node values.",
      },
    ],
  },
  "validate-binary-search-tree": {
    functionName: "isValidBST",
    kind: "tree",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction isValidBST(root) {\n  // Return true if root is a valid Binary Search Tree\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "root = [2,1,3]",
        expectedDisplay: "true",
        args: [[2, 1, 3]],
        expected: true,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "root = [5,1,4,null,null,3,6]",
        expectedDisplay: "false",
        args: [[5, 1, 4, null, null, 3, 6]],
        expected: false,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "root = [5,4,6,null,null,3,7]",
        expectedDisplay: "false",
        args: [[5, 4, 6, null, null, 3, 7]],
        expected: false,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[2, 2, 2]],
        expected: false,
        failureClue: "Equal values violate strict BST ordering.",
      },
      {
        id: "hid-2",
        args: [[0, -1]],
        expected: true,
        failureClue: "Handle zero and negative values (do not treat 0 as falsy).",
      },
    ],
  },
  "kth-smallest-element-in-a-bst": {
    functionName: "kthSmallest",
    kind: "tree",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction kthSmallest(root, k) {\n  // Return the k-th smallest value (1-indexed) in the BST\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "root = [3,1,4,null,2], k = 1",
        expectedDisplay: "1",
        args: [[3, 1, 4, null, 2], 1],
        expected: 1,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "root = [5,3,6,2,4,null,null,1], k = 3",
        expectedDisplay: "3",
        args: [[5, 3, 6, 2, 4, null, null, 1], 3],
        expected: 3,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "root = [2,1,3], k = 3",
        expectedDisplay: "3",
        args: [[2, 1, 3], 3],
        expected: 3,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[1], 1],
        expected: 1,
        failureClue: "Handle single-node BST.",
      },
      {
        id: "hid-2",
        args: [[3, 1, 4, null, 2], 2],
        expected: 2,
        failureClue: "Handle right child of left leaf in in-order traversal.",
      },
    ],
  },
  "construct-binary-tree-from-preorder-and-inorder-traversal": {
    functionName: "buildTree",
    kind: "treeBuild",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction buildTree(preorder, inorder) {\n  // Construct binary tree from preorder and inorder arrays\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]",
        expectedDisplay: "[3,9,20,null,null,15,7]",
        args: [
          [3, 9, 20, 15, 7],
          [9, 3, 15, 20, 7],
        ],
        expected: [3, 9, 20, null, null, 15, 7],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "preorder = [-1], inorder = [-1]",
        expectedDisplay: "[-1]",
        args: [[-1], [-1]],
        expected: [-1],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "preorder = [1,2,3], inorder = [3,2,1]",
        expectedDisplay: "[1,2,null,3]",
        args: [
          [1, 2, 3],
          [3, 2, 1],
        ],
        expected: [1, 2, null, 3],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [
          [1, 2],
          [1, 2],
        ],
        expected: [1, null, 2],
        failureClue: "Handle right-skewed 2-node tree.",
      },
      {
        id: "hid-2",
        args: [
          [1, 2, 4, 5, 3],
          [4, 2, 5, 1, 3],
        ],
        expected: [1, 2, 3, 4, 5],
        failureClue: "Verify both left and right slice boundaries.",
      },
    ],
  },
  "binary-tree-maximum-path-sum": {
    functionName: "maxPathSum",
    kind: "tree",
    comparator: "exact",
    starterCode: `// TreeNode { val, left, right } is provided by the runner\nfunction maxPathSum(root) {\n  // Return the maximum path sum of any non-empty path\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "root = [1,2,3]",
        expectedDisplay: "6",
        args: [[1, 2, 3]],
        expected: 6,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "root = [-10,9,20,null,null,15,7]",
        expectedDisplay: "42",
        args: [[-10, 9, 20, null, null, 15, 7]],
        expected: 42,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "root = [-3]",
        expectedDisplay: "-3",
        args: [[-3]],
        expected: -3,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[-3, -5, -1]],
        expected: -1,
        failureClue: "When all nodes are negative, pick the single least-negative node.",
      },
      {
        id: "hid-2",
        args: [[2, -1]],
        expected: 2,
        failureClue: "Clamp negative child gains to 0.",
      },
    ],
  },
  "number-of-islands": {
    functionName: "numIslands",
    kind: "standard",
    comparator: "exact",
    starterCode: `function numIslands(grid) {\n  // Return number of islands ('1' is land, '0' is water)\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay:
          'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]',
        expectedDisplay: "1",
        args: [
          [
            ["1", "1", "1", "1", "0"],
            ["1", "1", "0", "1", "0"],
            ["1", "1", "0", "0", "0"],
            ["0", "0", "0", "0", "0"],
          ],
        ],
        expected: 1,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay:
          'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]',
        expectedDisplay: "3",
        args: [
          [
            ["1", "1", "0", "0", "0"],
            ["1", "1", "0", "0", "0"],
            ["0", "0", "1", "0", "0"],
            ["0", "0", "0", "1", "1"],
          ],
        ],
        expected: 3,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: 'grid = [["0","0"],["0","0"]]',
        expectedDisplay: "0",
        args: [
          [
            ["0", "0"],
            ["0", "0"],
          ],
        ],
        expected: 0,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[["1"]]],
        expected: 1,
        failureClue: "Handle 1x1 land grid.",
      },
      {
        id: "hid-2",
        args: [
          [
            ["1", "0", "1"],
            ["0", "1", "0"],
            ["1", "0", "1"],
          ],
        ],
        expected: 5,
        failureClue: "Diagonal land cells do NOT connect.",
      },
    ],
  },
  "clone-graph": {
    functionName: "cloneGraph",
    kind: "cloneGraph",
    comparator: "exact",
    starterCode: `// _Node { val, neighbors } (also aliased as Node) is provided by the runner\nfunction cloneGraph(node) {\n  // Return a deep copy of the connected undirected graph\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "adjList = [[2,4],[1,3],[2,4],[1,3]]",
        expectedDisplay: "[[2,4],[1,3],[2,4],[1,3]]",
        args: [
          [
            [2, 4],
            [1, 3],
            [2, 4],
            [1, 3],
          ],
        ],
        expected: [
          [2, 4],
          [1, 3],
          [2, 4],
          [1, 3],
        ],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "adjList = [[]]",
        expectedDisplay: "[[]]",
        args: [[[]]],
        expected: [[]],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "adjList = []",
        expectedDisplay: "[]",
        args: [[]],
        expected: [],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[[2], [1]]],
        expected: [[2], [1]],
        failureClue: "Handle simple 2-node connected edge.",
      },
      {
        id: "hid-2",
        args: [
          [
            [2, 3],
            [1, 3],
            [1, 2],
          ],
        ],
        expected: [
          [2, 3],
          [1, 3],
          [1, 2],
        ],
        failureClue: "Handle triangle cycle without infinite recursion.",
      },
    ],
  },
  "course-schedule": {
    functionName: "canFinish",
    kind: "standard",
    comparator: "exact",
    starterCode: `function canFinish(numCourses, prerequisites) {\n  // Return true if all courses can be finished without a dependency cycle\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "numCourses = 2, prerequisites = [[1,0]]",
        expectedDisplay: "true",
        args: [2, [[1, 0]]],
        expected: true,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "numCourses = 2, prerequisites = [[1,0],[0,1]]",
        expectedDisplay: "false",
        args: [
          2,
          [
            [1, 0],
            [0, 1],
          ],
        ],
        expected: false,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "numCourses = 4, prerequisites = [[1,0],[2,1],[3,2]]",
        expectedDisplay: "true",
        args: [
          4,
          [
            [1, 0],
            [2, 1],
            [3, 2],
          ],
        ],
        expected: true,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [
          4,
          [
            [1, 0],
            [2, 3],
            [3, 2],
          ],
        ],
        expected: false,
        failureClue: "Detect cycles in disconnected components.",
      },
      {
        id: "hid-2",
        args: [3, []],
        expected: true,
        failureClue: "Zero prerequisites always returns true.",
      },
    ],
  },
  "climbing-stairs": {
    functionName: "climbStairs",
    kind: "standard",
    comparator: "exact",
    starterCode: `function climbStairs(n) {\n  // Return number of distinct ways to climb to the top\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "n = 2",
        expectedDisplay: "2",
        args: [2],
        expected: 2,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "n = 3",
        expectedDisplay: "3",
        args: [3],
        expected: 3,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "n = 5",
        expectedDisplay: "8",
        args: [5],
        expected: 8,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [1],
        expected: 1,
        failureClue: "Handle base case n = 1.",
      },
      {
        id: "hid-2",
        args: [10],
        expected: 89,
        failureClue: "Verify Fibonacci progression up to n = 10.",
      },
    ],
  },
  "coin-change": {
    functionName: "coinChange",
    kind: "standard",
    comparator: "exact",
    starterCode: `function coinChange(coins, amount) {\n  // Return fewest coins to make up amount, or -1 if impossible\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "coins = [1,2,5], amount = 11",
        expectedDisplay: "3",
        args: [[1, 2, 5], 11],
        expected: 3,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "coins = [2], amount = 3",
        expectedDisplay: "-1",
        args: [[2], 3],
        expected: -1,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "coins = [1], amount = 0",
        expectedDisplay: "0",
        args: [[1], 0],
        expected: 0,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[1, 3, 4], 6],
        expected: 2,
        failureClue: "Greedy fails here (4+1+1=3 coins, while 3+3=2 coins). Use DP.",
      },
      {
        id: "hid-2",
        args: [[2, 5], 3],
        expected: -1,
        failureClue: "Return -1 for unreachable amounts.",
      },
    ],
  },
  "longest-increasing-subsequence": {
    functionName: "lengthOfLIS",
    kind: "standard",
    comparator: "exact",
    starterCode: `function lengthOfLIS(nums) {\n  // Return length of the longest strictly increasing subsequence\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "nums = [10,9,2,5,3,7,101,18]",
        expectedDisplay: "4",
        args: [[10, 9, 2, 5, 3, 7, 101, 18]],
        expected: 4,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "nums = [0,1,0,3,2,3]",
        expectedDisplay: "4",
        args: [[0, 1, 0, 3, 2, 3]],
        expected: 4,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "nums = [7,7,7,7,7]",
        expectedDisplay: "1",
        args: [[7, 7, 7, 7, 7]],
        expected: 1,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[9, 6, 4, 1]],
        expected: 1,
        failureClue: "Strictly decreasing sequence has LIS length 1.",
      },
      {
        id: "hid-2",
        args: [[-5, -2, -1, 0, 4]],
        expected: 5,
        failureClue: "Handle negative integers in ascending order.",
      },
    ],
  },
  "word-break": {
    functionName: "wordBreak",
    kind: "standard",
    comparator: "exact",
    starterCode: `function wordBreak(s, wordDict) {\n  // Return true if s can be segmented into space-separated dictionary words\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: 's = "leetcode", wordDict = ["leet","code"]',
        expectedDisplay: "true",
        args: ["leetcode", ["leet", "code"]],
        expected: true,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: 's = "applepenapple", wordDict = ["apple","pen"]',
        expectedDisplay: "true",
        args: ["applepenapple", ["apple", "pen"]],
        expected: true,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: 's = "catsandog", wordDict = ["cats","dog","sand","and","cat"]',
        expectedDisplay: "false",
        args: ["catsandog", ["cats", "dog", "sand", "and", "cat"]],
        expected: false,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: ["cars", ["car", "ca", "rs"]],
        expected: true,
        failureClue: "Do not stop greedily on the first matching prefix ('car').",
      },
      {
        id: "hid-2",
        args: ["a", ["b"]],
        expected: false,
        failureClue: "Single non-matching character returns false.",
      },
    ],
  },
  "longest-common-subsequence": {
    functionName: "longestCommonSubsequence",
    kind: "standard",
    comparator: "exact",
    starterCode: `function longestCommonSubsequence(text1, text2) {\n  // Return length of longest common subsequence\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: 'text1 = "abcde", text2 = "ace"',
        expectedDisplay: "3",
        args: ["abcde", "ace"],
        expected: 3,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: 'text1 = "abc", text2 = "abc"',
        expectedDisplay: "3",
        args: ["abc", "abc"],
        expected: 3,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: 'text1 = "abc", text2 = "def"',
        expectedDisplay: "0",
        args: ["abc", "def"],
        expected: 0,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: ["oxcpqrsvwf", "shmtulqrypy"],
        expected: 2,
        failureClue: "Subsequence order must be preserved across gaps.",
      },
      {
        id: "hid-2",
        args: ["bl", "yby"],
        expected: 1,
        failureClue: "Check short unequal-length strings.",
      },
    ],
  },
  "merge-intervals": {
    functionName: "merge",
    kind: "standard",
    comparator: "exact",
    starterCode: `function merge(intervals) {\n  // Merge all overlapping intervals and return sorted result\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        expectedDisplay: "[[1,6],[8,10],[15,18]]",
        args: [
          [
            [1, 3],
            [2, 6],
            [8, 10],
            [15, 18],
          ],
        ],
        expected: [
          [1, 6],
          [8, 10],
          [15, 18],
        ],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "intervals = [[1,4],[4,5]]",
        expectedDisplay: "[[1,5]]",
        args: [
          [
            [1, 4],
            [4, 5],
          ],
        ],
        expected: [[1, 5]],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "intervals = [[4,5],[1,4]]",
        expectedDisplay: "[[1,5]]",
        args: [
          [
            [4, 5],
            [1, 4],
          ],
        ],
        expected: [[1, 5]],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [
          [
            [1, 10],
            [2, 4],
            [5, 7],
          ],
        ],
        expected: [[1, 10]],
        failureClue: "Use max end time when one interval completely covers another.",
      },
      {
        id: "hid-2",
        args: [[[0, 0]]],
        expected: [[0, 0]],
        failureClue: "Handle single zero-length interval.",
      },
    ],
  },
  "insert-interval": {
    functionName: "insert",
    kind: "standard",
    comparator: "exact",
    starterCode: `function insert(intervals, newInterval) {\n  // Insert newInterval into sorted non-overlapping intervals and merge if needed\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "intervals = [[1,3],[6,9]], newInterval = [2,5]",
        expectedDisplay: "[[1,5],[6,9]]",
        args: [
          [
            [1, 3],
            [6, 9],
          ],
          [2, 5],
        ],
        expected: [
          [1, 5],
          [6, 9],
        ],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]",
        expectedDisplay: "[[1,2],[3,10],[12,16]]",
        args: [
          [
            [1, 2],
            [3, 5],
            [6, 7],
            [8, 10],
            [12, 16],
          ],
          [4, 8],
        ],
        expected: [
          [1, 2],
          [3, 10],
          [12, 16],
        ],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "intervals = [], newInterval = [5,7]",
        expectedDisplay: "[[5,7]]",
        args: [[], [5, 7]],
        expected: [[5, 7]],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[[5, 7]], [1, 3]],
        expected: [
          [1, 3],
          [5, 7],
        ],
        failureClue: "Handle inserting strictly before all existing intervals.",
      },
      {
        id: "hid-2",
        args: [[[1, 5]], [2, 3]],
        expected: [[1, 5]],
        failureClue: "Handle newInterval completely contained inside an existing interval.",
      },
    ],
  },
  "non-overlapping-intervals": {
    functionName: "eraseOverlapIntervals",
    kind: "standard",
    comparator: "exact",
    starterCode: `function eraseOverlapIntervals(intervals) {\n  // Return minimum number of intervals to remove to make the rest non-overlapping\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "intervals = [[1,2],[2,3],[3,4],[1,3]]",
        expectedDisplay: "1",
        args: [
          [
            [1, 2],
            [2, 3],
            [3, 4],
            [1, 3],
          ],
        ],
        expected: 1,
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "intervals = [[1,2],[1,2],[1,2]]",
        expectedDisplay: "2",
        args: [
          [
            [1, 2],
            [1, 2],
            [1, 2],
          ],
        ],
        expected: 2,
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "intervals = [[1,2],[2,3]]",
        expectedDisplay: "0",
        args: [
          [
            [1, 2],
            [2, 3],
          ],
        ],
        expected: 0,
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [
          [
            [1, 100],
            [11, 22],
            [1, 11],
            [2, 12],
          ],
        ],
        expected: 2,
        failureClue: "Sort greedily by end time rather than start time.",
      },
      {
        id: "hid-2",
        args: [
          [
            [-52, 31],
            [-73, -26],
            [82, 97],
            [-65, -11],
          ],
        ],
        expected: 2,
        failureClue: "Handle negative interval coordinates.",
      },
    ],
  },
  "rotate-image": {
    functionName: "rotate",
    kind: "inPlaceMatrix",
    comparator: "exact",
    starterCode: `function rotate(matrix) {\n  // Rotate the n x n matrix 90 degrees clockwise IN-PLACE\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "matrix = [[1,2,3],[4,5,6],[7,8,9]]",
        expectedDisplay: "[[7,4,1],[8,5,2],[9,6,3]]",
        args: [
          [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9],
          ],
        ],
        expected: [
          [7, 4, 1],
          [8, 5, 2],
          [9, 6, 3],
        ],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "matrix = [[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]",
        expectedDisplay: "[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]",
        args: [
          [
            [5, 1, 9, 11],
            [2, 4, 8, 10],
            [13, 3, 6, 7],
            [15, 14, 12, 16],
          ],
        ],
        expected: [
          [15, 13, 2, 5],
          [14, 3, 4, 1],
          [12, 6, 8, 9],
          [16, 7, 10, 11],
        ],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "matrix = [[1,2],[3,4]]",
        expectedDisplay: "[[3,1],[4,2]]",
        args: [
          [
            [1, 2],
            [3, 4],
          ],
        ],
        expected: [
          [3, 1],
          [4, 2],
        ],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[[42]]],
        expected: [[42]],
        failureClue: "Handle 1x1 matrix.",
      },
    ],
  },
  "set-matrix-zeroes": {
    functionName: "setZeroes",
    kind: "inPlaceMatrix",
    comparator: "exact",
    starterCode: `function setZeroes(matrix) {\n  // If an element is 0, set its entire row and column to 0 IN-PLACE\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "matrix = [[1,1,1],[1,0,1],[1,1,1]]",
        expectedDisplay: "[[1,0,1],[0,0,0],[1,0,1]]",
        args: [
          [
            [1, 1, 1],
            [1, 0, 1],
            [1, 1, 1],
          ],
        ],
        expected: [
          [1, 0, 1],
          [0, 0, 0],
          [1, 0, 1],
        ],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "matrix = [[0,1,2,0],[3,4,5,2],[1,3,1,5]]",
        expectedDisplay: "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]",
        args: [
          [
            [0, 1, 2, 0],
            [3, 4, 5, 2],
            [1, 3, 1, 5],
          ],
        ],
        expected: [
          [0, 0, 0, 0],
          [0, 4, 5, 0],
          [0, 3, 1, 0],
        ],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "matrix = [[1,2],[0,4]]",
        expectedDisplay: "[[0,2],[0,0]]",
        args: [
          [
            [1, 2],
            [0, 4],
          ],
        ],
        expected: [
          [0, 2],
          [0, 0],
        ],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [
          [
            [1, 2, 3],
            [4, 5, 6],
          ],
        ],
        expected: [
          [1, 2, 3],
          [4, 5, 6],
        ],
        failureClue: "Matrix with no zeroes must stay unchanged.",
      },
      {
        id: "hid-2",
        args: [[[1, 0, 3]]],
        expected: [[[0, 0, 0]]][0],
        failureClue: "Handle single-row matrix.",
      },
    ],
  },
  "spiral-matrix": {
    functionName: "spiralOrder",
    kind: "standard",
    comparator: "exact",
    starterCode: `function spiralOrder(matrix) {\n  // Return all elements of the matrix in spiral order\n  \n}`,
    visibleTestCases: [
      {
        id: "vis-1",
        label: "Case 1",
        inputDisplay: "matrix = [[1,2,3],[4,5,6],[7,8,9]]",
        expectedDisplay: "[1,2,3,6,9,8,7,4,5]",
        args: [
          [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9],
          ],
        ],
        expected: [1, 2, 3, 6, 9, 8, 7, 4, 5],
      },
      {
        id: "vis-2",
        label: "Case 2",
        inputDisplay: "matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]",
        expectedDisplay: "[1,2,3,4,8,12,11,10,9,5,6,7]",
        args: [
          [
            [1, 2, 3, 4],
            [5, 6, 7, 8],
            [9, 10, 11, 12],
          ],
        ],
        expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7],
      },
      {
        id: "vis-3",
        label: "Case 3",
        inputDisplay: "matrix = [[1],[2],[3]]",
        expectedDisplay: "[1,2,3]",
        args: [[[1], [2], [3]]],
        expected: [1, 2, 3],
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        args: [[[1, 2, 3, 4]]],
        expected: [1, 2, 3, 4],
        failureClue: "Handle single-row rectangular matrix without duplicate backward sweep.",
      },
      {
        id: "hid-2",
        args: [[[7]]],
        expected: [7],
        failureClue: "Handle 1x1 matrix.",
      },
    ],
  },
};
