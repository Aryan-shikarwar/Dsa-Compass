-- ==============================================================================
-- DSA COMPASS: IDEMPOTENT SEED CATALOG MIGRATION
-- Migration: 20261025000004_seed_canonical_catalog.sql
-- Description: Seeds verified canonical problems, sheets, and sheet_problems mappings.
-- ==============================================================================

-- 1. Insert Curated Sheets
INSERT INTO public.sheets (id, slug, title, author, description, is_official, source_url)
VALUES 
    (
        'a1111111-1111-1111-1111-111111111111',
        'blind-75',
        'Blind 75 Essentials',
        'Yangshun Tay',
        'The definitive collection of 75 high-yield coding questions covering essential algorithmic patterns for technical interview preparation.',
        TRUE,
        'https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-Your-Time-OVOisMSecure'
    ),
    (
        'b2222222-2222-2222-2222-222222222222',
        'neetcode-150',
        'NeetCode 150',
        'NeetCode (Navdeep Singh)',
        'A structured progression across 18 algorithmic pattern tiers, systematically extending the Blind 75 with comprehensive edge-case coverage.',
        TRUE,
        'https://neetcode.io/practice'
    ),
    (
        'c3333333-3333-3333-3333-333333333333',
        'striver-sde',
        'Striver SDE Sheet',
        'Raj Vikramaditya (takeUforward)',
        'Curated roadmap of interview problems frequently targeted by top product-based software engineering hiring teams.',
        TRUE,
        'https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/'
    ),
    (
        'd4444444-4444-4444-4444-444444444444',
        'love-babbar-450',
        'Love Babbar 450 DSA Sheet',
        'Love Babbar',
        'Comprehensive DSA practice sheet spanning 450 topic-wise problems designed for building comprehensive problem-solving endurance.',
        TRUE,
        'https://450dsa.com/'
    )
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    author = EXCLUDED.author,
    description = EXCLUDED.description,
    source_url = EXCLUDED.source_url,
    updated_at = NOW();

-- 2. Insert Canonical Problems (Sample Foundation Inventory)
INSERT INTO public.problems (id, slug, title, difficulty, topic, subtopic, platform, external_url)
VALUES
    ('9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d', 'two-sum', 'Two Sum', 'easy', 'Arrays & Hashing', 'Hash Map Complement', 'leetcode', 'https://leetcode.com/problems/two-sum/'),
    ('3e527b14-8f4b-449e-b873-10e82eb00d02', 'best-time-to-buy-and-sell-stock', 'Best Time to Buy and Sell Stock', 'easy', 'Sliding Window', 'Single Pass Minimum Tracker', 'leetcode', 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/'),
    ('6e269438-e6bf-4e20-9426-38ce5ba040a3', 'contains-duplicate', 'Contains Duplicate', 'easy', 'Arrays & Hashing', 'Hash Set', 'leetcode', 'https://leetcode.com/problems/contains-duplicate/'),
    ('f83a0058-202d-458f-b98a-7c981a8c6eb4', 'valid-anagram', 'Valid Anagram', 'easy', 'Arrays & Hashing', 'Frequency Counter', 'leetcode', 'https://leetcode.com/problems/valid-anagram/'),
    ('a7629b53-488b-49ef-9a57-12c8ff469125', 'group-anagrams', 'Group Anagrams', 'medium', 'Arrays & Hashing', 'Categorize by Sorted Key', 'leetcode', 'https://leetcode.com/problems/group-anagrams/'),
    ('bb8b15d2-0cb7-4a0b-8d07-28562725e2e6', 'top-k-frequent-elements', 'Top K Frequent Elements', 'medium', 'Arrays & Hashing', 'Bucket Sort / Min-Heap', 'leetcode', 'https://leetcode.com/problems/top-k-frequent-elements/'),
    ('8c9d09e3-2e0f-48bb-b8a4-0ef6beaa1347', 'product-of-array-except-self', 'Product of Array Except Self', 'medium', 'Arrays & Hashing', 'Prefix & Suffix Products', 'leetcode', 'https://leetcode.com/problems/product-of-array-except-self/'),
    ('f9984920-d3ba-4cf5-9988-cb5fbb59d338', 'longest-consecutive-sequence', 'Longest Consecutive Sequence', 'medium', 'Arrays & Hashing', 'Set Intelligent Sequence Start', 'leetcode', 'https://leetcode.com/problems/longest-consecutive-sequence/'),
    ('e6a2bb23-90d5-45cf-89eb-2e86a0b73c49', 'valid-palindrome', 'Valid Palindrome', 'easy', 'Two Pointers', 'Inward Converging Pointers', 'leetcode', 'https://leetcode.com/problems/valid-palindrome/'),
    ('44445555-6666-7777-8888-99990000aaaa', '3sum', '3Sum', 'medium', 'Two Pointers', 'Sort + Two Pointers', 'leetcode', 'https://leetcode.com/problems/3sum/'),
    ('77778888-9999-0000-aaaa-bbbbccccdddd', 'container-with-most-water', 'Container With Most Water', 'medium', 'Two Pointers', 'Greedy Shrinking Range', 'leetcode', 'https://leetcode.com/problems/container-with-most-water/'),
    ('55556666-7777-8888-9999-aaaabbbbcccc', 'trapping-rain-water', 'Trapping Rain Water', 'hard', 'Two Pointers', 'Two Pointers with Left/Right Max', 'leetcode', 'https://leetcode.com/problems/trapping-rain-water/'),
    ('22223333-4444-5555-6666-777788889999', 'longest-substring-without-repeating-characters', 'Longest Substring Without Repeating Characters', 'medium', 'Sliding Window', 'Dynamic Window with Last Seen Index', 'leetcode', 'https://leetcode.com/problems/longest-substring-without-repeating-characters/'),
    ('33334444-5555-6666-7777-88889999aaaa', 'longest-repeating-character-replacement', 'Longest Repeating Character Replacement', 'medium', 'Sliding Window', 'Frequency Map + Max Frequency', 'leetcode', 'https://leetcode.com/problems/longest-repeating-character-replacement/'),
    ('44445555-6666-7777-8888-99990000bbbb', 'minimum-window-substring', 'Minimum Window Substring', 'hard', 'Sliding Window', 'Two Frequency Maps + Formed Counter', 'leetcode', 'https://leetcode.com/problems/minimum-window-substring/'),
    ('11112222-3333-4444-5555-666677778888', 'valid-parentheses', 'Valid Parentheses', 'easy', 'Stack', 'Bracket Matching', 'leetcode', 'https://leetcode.com/problems/valid-parentheses/'),
    ('55556666-7777-8888-9999-000011112222', 'min-stack', 'Min Stack', 'medium', 'Stack', 'Dual Stack / Offset Value Tracking', 'leetcode', 'https://leetcode.com/problems/min-stack/'),
    ('66667777-8888-9999-0000-111122223333', 'largest-rectangle-in-histogram', 'Largest Rectangle in Histogram', 'hard', 'Stack', 'Monotonic Increasing Stack', 'leetcode', 'https://leetcode.com/problems/largest-rectangle-in-histogram/'),
    ('77778888-9999-0000-1111-222233334444', 'binary-search', 'Binary Search', 'easy', 'Binary Search', 'Standard Iterative Bisection', 'leetcode', 'https://leetcode.com/problems/binary-search/'),
    ('88889999-0000-1111-2222-333344445555', 'search-in-rotated-sorted-array', 'Search in Rotated Sorted Array', 'medium', 'Binary Search', 'Sorted Half Detection', 'leetcode', 'https://leetcode.com/problems/search-in-rotated-sorted-array/'),
    ('99990000-1111-2222-3333-444455556666', 'find-minimum-in-rotated-sorted-array', 'Find Minimum in Rotated Sorted Array', 'medium', 'Binary Search', 'Inflection Point Detection', 'leetcode', 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/'),
    ('aaaa1111-2222-3333-4444-555566667777', 'reverse-linked-list', 'Reverse Linked List', 'easy', 'Linked List', '3-Pointer Iterative Reversal', 'leetcode', 'https://leetcode.com/problems/reverse-linked-list/'),
    ('bbbb2222-3333-4444-5555-666677778888', 'merge-two-sorted-lists', 'Merge Two Sorted Lists', 'easy', 'Linked List', 'Dummy Node Merge', 'leetcode', 'https://leetcode.com/problems/merge-two-sorted-lists/'),
    ('cccc3333-4444-5555-6666-777788889999', 'linked-list-cycle', 'Linked List Cycle', 'easy', 'Linked List', 'Floyds Tortoise and Hare', 'leetcode', 'https://leetcode.com/problems/linked-list-cycle/'),
    ('dddd4444-5555-6666-7777-888899990000', 'remove-nth-node-from-end-of-list', 'Remove Nth Node From End of List', 'medium', 'Linked List', 'Two Pointers Fast Lead by N', 'leetcode', 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/'),
    ('eeee5555-6666-7777-8888-999900001111', 'lru-cache', 'LRU Cache', 'medium', 'Linked List', 'Hash Map + Doubly Linked List', 'leetcode', 'https://leetcode.com/problems/lru-cache/'),
    ('ffff6666-7777-8888-9999-000011112222', 'invert-binary-tree', 'Invert Binary Tree', 'easy', 'Trees', 'Recursive Postorder Swap', 'leetcode', 'https://leetcode.com/problems/invert-binary-tree/'),
    ('00001111-2222-3333-4444-555566667777', 'maximum-depth-of-binary-tree', 'Maximum Depth of Binary Tree', 'easy', 'Trees', 'DFS Height Computation', 'leetcode', 'https://leetcode.com/problems/maximum-depth-of-binary-tree/'),
    ('11110000-2222-3333-4444-555566667777', 'same-tree', 'Same Tree', 'easy', 'Trees', 'Simultaneous Structural DFS', 'leetcode', 'https://leetcode.com/problems/same-tree/'),
    ('22221111-3333-4444-5555-666677778888', 'subtree-of-another-tree', 'Subtree of Another Tree', 'easy', 'Trees', 'Tree Serialization / Subtree Match', 'leetcode', 'https://leetcode.com/problems/subtree-of-another-tree/'),
    ('33332222-4444-5555-6666-777788889999', 'lowest-common-ancestor-of-a-binary-search-tree', 'Lowest Common Ancestor of a Binary Search Tree', 'medium', 'Trees', 'BST Property Bisection', 'leetcode', 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/'),
    ('44443333-5555-6666-7777-88889999aaaa', 'binary-tree-level-order-traversal', 'Binary Tree Level Order Traversal', 'medium', 'Trees', 'Queue-based BFS by Layer Size', 'leetcode', 'https://leetcode.com/problems/binary-tree-level-order-traversal/'),
    ('55554444-6666-7777-8888-9999aaaabbbb', 'validate-binary-search-tree', 'Validate Binary Search Tree', 'medium', 'Trees', 'Valid Range Invariants (min, max)', 'leetcode', 'https://leetcode.com/problems/validate-binary-search-tree/'),
    ('66665555-7777-8888-9999-aaaabbbbcccc', 'kth-smallest-element-in-a-bst', 'Kth Smallest Element in a BST', 'medium', 'Trees', 'Inorder Traversal Early Stop', 'leetcode', 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/'),
    ('77776666-8888-9999-aaaa-bbbbccccdddd', 'construct-binary-tree-from-preorder-and-inorder-traversal', 'Construct Binary Tree from Preorder and Inorder Traversal', 'medium', 'Trees', 'Root Lookup in Inorder Hash Map', 'leetcode', 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/'),
    ('88887777-9999-aaaa-bbbb-ccccddddeeee', 'binary-tree-maximum-path-sum', 'Binary Tree Maximum Path Sum', 'hard', 'Trees', 'Postorder Gain Propagation', 'leetcode', 'https://leetcode.com/problems/binary-tree-maximum-path-sum/'),
    ('99998888-aaaa-bbbb-cccc-ddddeeeeffff', 'number-of-islands', 'Number of Islands', 'medium', 'Graphs', 'Grid DFS/BFS Connected Components', 'leetcode', 'https://leetcode.com/problems/number-of-islands/'),
    ('aaaa9999-bbbb-cccc-dddd-eeeeffff0000', 'clone-graph', 'Clone Graph', 'medium', 'Graphs', 'DFS with Visited Hash Map', 'leetcode', 'https://leetcode.com/problems/clone-graph/'),
    ('bbbb0000-cccc-dddd-eeee-ffff00001111', 'course-schedule', 'Course Schedule', 'medium', 'Graphs', 'Topological Sort / Kahns Algorithm', 'leetcode', 'https://leetcode.com/problems/course-schedule/'),
    ('cccc1111-dddd-eeee-ffff-000011112222', 'climbing-stairs', 'Climbing Stairs', 'easy', 'Dynamic Programming', '1D Fibonacci Recurrence', 'leetcode', 'https://leetcode.com/problems/climbing-stairs/'),
    ('dddd2222-eeee-ffff-0000-111122223333', 'coin-change', 'Coin Change', 'medium', 'Dynamic Programming', 'Unbounded Knapsack / Bottom-Up DP', 'leetcode', 'https://leetcode.com/problems/coin-change/'),
    ('eeee3333-ffff-0000-1111-222233334444', 'longest-increasing-subsequence', 'Longest Increasing Subsequence', 'medium', 'Dynamic Programming', 'O(N log N) Patience Sort / Binary Search', 'leetcode', 'https://leetcode.com/problems/longest-increasing-subsequence/'),
    ('ffff4444-0000-1111-2222-333344445555', 'word-break', 'Word Break', 'medium', 'Dynamic Programming', 'Trie / Boolean DP Prefix Search', 'leetcode', 'https://leetcode.com/problems/word-break/'),
    ('00005555-1111-2222-3333-444455556666', 'longest-common-subsequence', 'Longest Common Subsequence', 'medium', 'Dynamic Programming', '2D Grid DP Match vs Skip', 'leetcode', 'https://leetcode.com/problems/longest-common-subsequence/'),
    ('11116666-2222-3333-4444-555566667777', 'merge-intervals', 'Merge Intervals', 'medium', 'Intervals', 'Sort by Start Time + Linear Merge', 'leetcode', 'https://leetcode.com/problems/merge-intervals/'),
    ('22227777-3333-4444-5555-666677778888', 'insert-interval', 'Insert Interval', 'medium', 'Intervals', '3-Phase Interval Partitioning', 'leetcode', 'https://leetcode.com/problems/insert-interval/'),
    ('33338888-4444-5555-6666-777788889999', 'non-overlapping-intervals', 'Non-overlapping Intervals', 'medium', 'Intervals', 'Greedy Earliest Finish Time', 'leetcode', 'https://leetcode.com/problems/non-overlapping-intervals/'),
    ('44449999-5555-6666-7777-88889999aaaa', 'rotate-image', 'Rotate Image', 'medium', 'Arrays & Hashing', 'Transpose and Reverse Rows', 'leetcode', 'https://leetcode.com/problems/rotate-image/'),
    ('5555aaaa-6666-7777-8888-9999aaaabbbb', 'set-matrix-zeroes', 'Set Matrix Zeroes', 'medium', 'Arrays & Hashing', 'In-Place First Row & Column Markers', 'leetcode', 'https://leetcode.com/problems/set-matrix-zeroes/'),
    ('6666bbbb-7777-8888-9999-aaaabbbbcccc', 'spiral-matrix', 'Spiral Matrix', 'medium', 'Arrays & Hashing', 'Boundary Wall Shrinking Simulation', 'leetcode', 'https://leetcode.com/problems/spiral-matrix/')
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    difficulty = EXCLUDED.difficulty,
    topic = EXCLUDED.topic,
    subtopic = EXCLUDED.subtopic,
    platform = EXCLUDED.platform,
    external_url = EXCLUDED.external_url,
    updated_at = NOW();

-- 3. Insert Cross-Sheet Problem Mappings
INSERT INTO public.sheet_problems (sheet_id, problem_id, section_name, sort_order)
VALUES
    -- Blind 75
    ('a1111111-1111-1111-1111-111111111111', '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d', 'Arrays & Hashing', 1),
    ('a1111111-1111-1111-1111-111111111111', '3e527b14-8f4b-449e-b873-10e82eb00d02', 'Sliding Window', 2),
    ('a1111111-1111-1111-1111-111111111111', '6e269438-e6bf-4e20-9426-38ce5ba040a3', 'Arrays & Hashing', 3),
    ('a1111111-1111-1111-1111-111111111111', 'f83a0058-202d-458f-b98a-7c981a8c6eb4', 'Arrays & Hashing', 4),
    ('a1111111-1111-1111-1111-111111111111', 'a7629b53-488b-49ef-9a57-12c8ff469125', 'Arrays & Hashing', 5),
    ('a1111111-1111-1111-1111-111111111111', 'bb8b15d2-0cb7-4a0b-8d07-28562725e2e6', 'Arrays & Hashing', 6),
    ('a1111111-1111-1111-1111-111111111111', '8c9d09e3-2e0f-48bb-b8a4-0ef6beaa1347', 'Arrays & Hashing', 7),
    ('a1111111-1111-1111-1111-111111111111', 'f9984920-d3ba-4cf5-9988-cb5fbb59d338', 'Arrays & Hashing', 8),
    ('a1111111-1111-1111-1111-111111111111', 'e6a2bb23-90d5-45cf-89eb-2e86a0b73c49', 'Two Pointers', 9),
    ('a1111111-1111-1111-1111-111111111111', '44445555-6666-7777-8888-99990000aaaa', 'Two Pointers', 10),
    ('a1111111-1111-1111-1111-111111111111', '77778888-9999-0000-aaaa-bbbbccccdddd', 'Two Pointers', 11),
    ('a1111111-1111-1111-1111-111111111111', '55556666-7777-8888-9999-aaaabbbbcccc', 'Two Pointers', 12),
    ('a1111111-1111-1111-1111-111111111111', '22223333-4444-5555-6666-777788889999', 'Sliding Window', 13),
    ('a1111111-1111-1111-1111-111111111111', '33334444-5555-6666-7777-88889999aaaa', 'Sliding Window', 14),
    ('a1111111-1111-1111-1111-111111111111', '44445555-6666-7777-8888-99990000bbbb', 'Sliding Window', 15),
    ('a1111111-1111-1111-1111-111111111111', '11112222-3333-4444-5555-666677778888', 'Stack', 16),
    ('a1111111-1111-1111-1111-111111111111', '88889999-0000-1111-2222-333344445555', 'Binary Search', 17),
    ('a1111111-1111-1111-1111-111111111111', '99990000-1111-2222-3333-444455556666', 'Binary Search', 18),
    ('a1111111-1111-1111-1111-111111111111', 'aaaa1111-2222-3333-4444-555566667777', 'Linked List', 19),
    ('a1111111-1111-1111-1111-111111111111', 'bbbb2222-3333-4444-5555-666677778888', 'Linked List', 20),
    ('a1111111-1111-1111-1111-111111111111', 'cccc3333-4444-5555-6666-777788889999', 'Linked List', 21),
    ('a1111111-1111-1111-1111-111111111111', 'dddd4444-5555-6666-7777-888899990000', 'Linked List', 22),
    ('a1111111-1111-1111-1111-111111111111', 'ffff6666-7777-8888-9999-000011112222', 'Trees', 23),
    ('a1111111-1111-1111-1111-111111111111', '00001111-2222-3333-4444-555566667777', 'Trees', 24),
    ('a1111111-1111-1111-1111-111111111111', '11110000-2222-3333-4444-555566667777', 'Trees', 25),
    ('a1111111-1111-1111-1111-111111111111', '22221111-3333-4444-5555-666677778888', 'Trees', 26),
    ('a1111111-1111-1111-1111-111111111111', '33332222-4444-5555-6666-777788889999', 'Trees', 27),
    ('a1111111-1111-1111-1111-111111111111', '44443333-5555-6666-7777-88889999aaaa', 'Trees', 28),
    ('a1111111-1111-1111-1111-111111111111', '55554444-6666-7777-8888-9999aaaabbbb', 'Trees', 29),
    ('a1111111-1111-1111-1111-111111111111', '66665555-7777-8888-9999-aaaabbbbcccc', 'Trees', 30),
    ('a1111111-1111-1111-1111-111111111111', '77776666-8888-9999-aaaa-bbbbccccdddd', 'Trees', 31),
    ('a1111111-1111-1111-1111-111111111111', '88887777-9999-aaaa-bbbb-ccccddddeeee', 'Trees', 32),
    ('a1111111-1111-1111-1111-111111111111', '99998888-aaaa-bbbb-cccc-ddddeeeeffff', 'Graphs', 33),
    ('a1111111-1111-1111-1111-111111111111', 'aaaa9999-bbbb-cccc-dddd-eeeeffff0000', 'Graphs', 34),
    ('a1111111-1111-1111-1111-111111111111', 'bbbb0000-cccc-dddd-eeee-ffff00001111', 'Graphs', 35),
    ('a1111111-1111-1111-1111-111111111111', 'cccc1111-dddd-eeee-ffff-000011112222', 'Dynamic Programming', 36),
    ('a1111111-1111-1111-1111-111111111111', 'dddd2222-eeee-ffff-0000-111122223333', 'Dynamic Programming', 37),
    ('a1111111-1111-1111-1111-111111111111', 'eeee3333-ffff-0000-1111-222233334444', 'Dynamic Programming', 38),
    ('a1111111-1111-1111-1111-111111111111', 'ffff4444-0000-1111-2222-333344445555', 'Dynamic Programming', 39),
    ('a1111111-1111-1111-1111-111111111111', '00005555-1111-2222-3333-444455556666', 'Dynamic Programming', 40),
    ('a1111111-1111-1111-1111-111111111111', '11116666-2222-3333-4444-555566667777', 'Intervals', 41),
    ('a1111111-1111-1111-1111-111111111111', '22227777-3333-4444-5555-666677778888', 'Intervals', 42),
    ('a1111111-1111-1111-1111-111111111111', '33338888-4444-5555-6666-777788889999', 'Intervals', 43),
    ('a1111111-1111-1111-1111-111111111111', '44449999-5555-6666-7777-88889999aaaa', 'Arrays & Hashing', 44),
    ('a1111111-1111-1111-1111-111111111111', '5555aaaa-6666-7777-8888-9999aaaabbbb', 'Arrays & Hashing', 45),
    ('a1111111-1111-1111-1111-111111111111', '6666bbbb-7777-8888-9999-aaaabbbbcccc', 'Arrays & Hashing', 46)
ON CONFLICT (sheet_id, problem_id) DO UPDATE SET
    section_name = EXCLUDED.section_name,
    sort_order = EXCLUDED.sort_order;
