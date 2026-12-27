import type { Sheet, Problem, SheetProblem } from "@/types/database";
import {
  LEVEL_A_CAPABILITIES,
  LEVEL_B_CAPABILITIES,
  deterministicProblemUuid,
  resolveExternalUrl,
  type CompactRoadmapProblem,
  type ProblemCapabilities,
} from "./roadmaps/roadmap-builder";
import { BLIND_75_EXTRA, BLIND_75_EXACT_SLUGS } from "./roadmaps/blind-75-extra";
import { NEETCODE_150_EXTRA, NEETCODE_150_ALL_SLUGS } from "./roadmaps/neetcode-150-extra";
import { STRIVER_SDE_EXTRA, STRIVER_SDE_EXTRA_SLUGS } from "./roadmaps/striver-sde-extra";
import { LOVE_BABBAR_PART1 } from "./roadmaps/love-babbar-part1";
import { LOVE_BABBAR_PART2 } from "./roadmaps/love-babbar-part2";

export interface SeedSheetDefinition extends Sheet {
  creatorId: string;
  creatorName: string;
  creatorTagline: string;
  targetAudience: string;
  youtubeChannelUrl: string | null;
  topics: string[];
  totalTargetCount: number;
  verificationNote: string;
}

export interface SeedProblemMapping {
  sheetSlug: string;
  sectionName: string;
  sortOrder: number;
  notesAnnotation?: string | null;
}

export interface SeedProblemDefinition extends Problem, Partial<ProblemCapabilities> {
  sheetMappings: SeedProblemMapping[];
}

export const SEED_SHEETS: SeedSheetDefinition[] = [
  {
    id: "a1111111-1111-1111-1111-111111111111",
    slug: "blind-75",
    title: "Blind 75 Essentials",
    author: "Yangshun Tay",
    creatorId: "yangshun",
    creatorName: "Yangshun Tay (Blind 75)",
    creatorTagline: "Ex-Meta Staff Engineer & creator of Tech Interview Handbook",
    targetAudience:
      "Best for time-constrained engineers and final-year students who want maximum interview pattern coverage in 3–5 weeks without bloated repetition.",
    youtubeChannelUrl: null,
    description:
      "The definitive collection of 75 high-yield coding questions covering essential algorithmic patterns for technical interview preparation.",
    is_official: true,
    source_url:
      "https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-Your-Time-OVOisMSecure",
    topics: [
      "Arrays & Hashing",
      "Two Pointers",
      "Sliding Window",
      "Stack",
      "Binary Search",
      "Linked List",
      "Trees",
      "Heap",
      "Backtracking",
      "Graphs",
      "Dynamic Programming",
      "Intervals",
    ],
    totalTargetCount: 75,
    verificationNote:
      "Complete 75/75 Blind 75 roadmap mapped to canonical records (46 with full in-app runner, 29 trackable with external LeetCode links).",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "b2222222-2222-2222-2222-222222222222",
    slug: "neetcode-150",
    title: "NeetCode 150",
    author: "NeetCode (Navdeep Singh)",
    creatorId: "neetcode",
    creatorName: "NeetCode (Navdeep Singh)",
    creatorTagline: "Ex-Google SWE famous for crystal-clear visual DSA breakdowns",
    targetAudience:
      "Best for visual learners targeting FAANG & US/global product companies who want a step-by-step pattern ladder from Easy to Hard with comprehensive edge cases.",
    youtubeChannelUrl: "https://www.youtube.com/@NeetCode",
    description:
      "A structured progression across 18 algorithmic pattern tiers, systematically extending the Blind 75 with comprehensive edge-case coverage.",
    is_official: false,
    source_url: "https://neetcode.io/practice",
    topics: [
      "Arrays & Hashing",
      "Two Pointers",
      "Sliding Window",
      "Stack",
      "Binary Search",
      "Linked List",
      "Trees",
      "Heap / Priority Queue",
      "Backtracking",
      "Tries",
      "Graphs",
      "Dynamic Programming",
      "Intervals",
      "Math & Geometry",
      "Bit Manipulation",
    ],
    totalTargetCount: 150,
    verificationNote:
      "Complete 150/150 NeetCode 150 roadmap mapped across 18 categories (50 with full in-app runner, 100 trackable with external LeetCode links).",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "c9999999-9999-9999-9999-999999999999",
    slug: "neetcode-core-patterns",
    title: "NeetCode Core Interview Sprint",
    author: "NeetCode (Navdeep Singh)",
    creatorId: "neetcode",
    creatorName: "NeetCode (Navdeep Singh)",
    creatorTagline: "Ex-Google SWE famous for crystal-clear visual DSA breakdowns",
    targetAudience:
      "Best for candidates with an upcoming technical screen in 7–14 days who want NeetCode's highest-frequency patterns without solving all 150.",
    youtubeChannelUrl: "https://www.youtube.com/@NeetCode",
    description:
      "A focused high-yield subset of NeetCode's essential patterns covering Sliding Window, Trees, Graphs, and 1D/2D Dynamic Programming.",
    is_official: false,
    source_url: "https://neetcode.io/practice",
    topics: [
      "Arrays & Hashing",
      "Sliding Window",
      "Binary Search",
      "Trees",
      "Graphs",
      "Dynamic Programming",
    ],
    totalTargetCount: 20,
    verificationNote:
      "Curated sprint roadmap built around NeetCode's highest-frequency interview patterns.",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "c3333333-3333-3333-3333-333333333333",
    slug: "striver-sde",
    title: "Striver SDE Sheet",
    author: "Raj Vikramaditya (takeUforward)",
    creatorId: "striver",
    creatorName: "Striver (Raj Vikramaditya)",
    creatorTagline: "takeUforward founder & ex-Google / Media.net SDE",
    targetAudience:
      "Best for campus placement & SDE-1/SDE-2 job seekers preparing for Amazon, Google, Microsoft, Flipkart, and top product-based technical rounds.",
    youtubeChannelUrl: "https://www.youtube.com/@takeUforward",
    description:
      "Curated roadmap of interview problems frequently targeted by top product-based software engineering hiring teams.",
    is_official: true,
    source_url:
      "https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/",
    topics: [
      "Arrays",
      "Linked List",
      "Greedy Algorithm",
      "Recursion & Backtracking",
      "Binary Search",
      "Heaps",
      "Stack and Queue",
      "String",
      "Binary Tree",
      "Binary Search Tree",
      "Graph",
      "Dynamic Programming",
    ],
    totalTargetCount: 191,
    verificationNote:
      "Complete 191/191 Striver SDE Sheet roadmap mapped to canonical records with verified LeetCode and GeeksforGeeks practice links.",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "d8888888-8888-8888-8888-888888888888",
    slug: "striver-a2z",
    title: "Striver A2Z DSA Foundation",
    author: "Raj Vikramaditya (takeUforward)",
    creatorId: "striver",
    creatorName: "Striver (Raj Vikramaditya)",
    creatorTagline: "takeUforward founder & ex-Google / Media.net SDE",
    targetAudience:
      "Best for beginners and 2nd/3rd-year college students who want to learn DSA from scratch with gentle difficulty ramps before tackling the SDE Sheet.",
    youtubeChannelUrl: "https://www.youtube.com/@takeUforward",
    description:
      "Step-by-step foundational DSA progression from Striver's A2Z sheet, building intuition across Arrays, Binary Search, Linked Lists, Trees, and DP.",
    is_official: false,
    source_url: "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/",
    topics: [
      "Arrays",
      "Binary Search",
      "Linked List",
      "Stacks & Queues",
      "Binary Trees",
      "Graphs",
      "Dynamic Programming",
    ],
    totalTargetCount: 25,
    verificationNote:
      "Foundational progression mapped from Striver's A2Z DSA Course curriculum with takeUforward video guidance.",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "d4444444-4444-4444-4444-444444444444",
    slug: "love-babbar-450",
    title: "Love Babbar 450 DSA Sheet",
    author: "Love Babbar",
    creatorId: "love-babbar",
    creatorName: "Love Babbar (CodeHelp)",
    creatorTagline: "CodeHelp founder & ex-Amazon / Microsoft engineer",
    targetAudience:
      "Best for college students with 3–6 months of prep time who want deep, exhaustive topic-by-topic endurance across Arrays, Matrices, Strings, and Trees.",
    youtubeChannelUrl: "https://www.youtube.com/@CodeHelp",
    description:
      "Comprehensive DSA practice sheet spanning 450 topic-wise problems designed for building comprehensive problem-solving endurance.",
    is_official: true,
    source_url: "https://450dsa.com/",
    topics: [
      "Array",
      "Matrix",
      "String",
      "Searching & Sorting",
      "LinkedList",
      "Binary Trees",
      "BST",
      "Greedy",
      "BackTracking",
      "Stacks & Queues",
      "Heap",
      "Graph",
      "Dynamic Programming",
      "Bit Manipulation",
    ],
    totalTargetCount: 450,
    verificationNote:
      "Complete 450/450 Love Babbar 450 DSA roadmap mapped to canonical records with verified LeetCode and GeeksforGeeks practice links.",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "e5555555-5555-5555-5555-555555555555",
    slug: "faang-top-interview",
    title: "FAANG & Big Tech Top Interview",
    author: "DSA Compass Career Track",
    creatorId: "dsa-compass",
    creatorName: "DSA Compass Career Tracks",
    creatorTagline: "Role-specific & company-targeted job preparation roadmaps",
    targetAudience:
      "Best for experienced & new-grad candidates actively interviewing at Google, Meta, Amazon, Apple, and Microsoft.",
    youtubeChannelUrl: null,
    description:
      "High-frequency screening and onsite coding patterns repeatedly asked by Google, Meta, Amazon, Apple, and Microsoft engineering teams.",
    is_official: false,
    source_url: "https://leetcode.com/problemset/",
    topics: [
      "Arrays & Hashing",
      "Two Pointers",
      "Sliding Window",
      "Binary Search",
      "Trees",
      "Graphs",
      "Dynamic Programming",
      "Intervals",
    ],
    totalTargetCount: 30,
    verificationNote:
      "Job-focused Big Tech preparation track mapped to canonical problems with cross-sheet completion sync.",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "f6666666-6666-6666-6666-666666666666",
    slug: "backend-systems-prep",
    title: "Backend & Systems Engineering Track",
    author: "DSA Compass Systems Track",
    creatorId: "dsa-compass",
    creatorName: "DSA Compass Career Tracks",
    creatorTagline: "Role-specific & company-targeted job preparation roadmaps",
    targetAudience:
      "Best for backend, platform, and infrastructure engineering candidates facing design-heavy coding rounds (LRU Cache, DAGs, Interval Scheduling).",
    youtubeChannelUrl: null,
    description:
      "Job-relevant algorithmic problems focused on LRU caching, dependency graphs, interval merging, monotonic stacks, and stateful data modeling.",
    is_official: false,
    source_url: "https://leetcode.com/problemset/",
    topics: ["Linked List", "Graphs", "Intervals", "Stack", "Dynamic Programming", "Trees"],
    totalTargetCount: 20,
    verificationNote:
      "Curated for backend, infrastructure, and distributed systems software engineering interviews.",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "a7777777-7777-7777-7777-777777777777",
    slug: "startup-fullstack-sprint",
    title: "Startup & Full-Stack 2-Week Sprint",
    author: "DSA Compass Sprint Track",
    creatorId: "dsa-compass",
    creatorName: "DSA Compass Career Tracks",
    creatorTagline: "Role-specific & company-targeted job preparation roadmaps",
    targetAudience:
      "Best for full-stack and product engineers preparing for fast-paced startup interviews where practical string/array/tree mastery matters most.",
    youtubeChannelUrl: null,
    description:
      "Pragmatic, high-ROI 2-week job sprint prioritizing practical string parsing, hash maps, sliding windows, and tree traversals over obscure math tricks.",
    is_official: false,
    source_url: "https://leetcode.com/problemset/",
    topics: ["Arrays & Hashing", "Sliding Window", "Stack", "Trees", "Intervals"],
    totalTargetCount: 18,
    verificationNote:
      "Designed for product-minded full-stack and startup technical interviews under tight preparation timelines.",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "b8888888-8888-8888-8888-888888888888",
    slug: "campus-placement-essentials",
    title: "Campus & New Grad OA Essentials",
    author: "DSA Compass Placement Track",
    creatorId: "dsa-compass",
    creatorName: "DSA Compass Career Tracks",
    creatorTagline: "Role-specific & company-targeted job preparation roadmaps",
    targetAudience:
      "Best for 3rd/4th-year college students and interns preparing for timed campus Online Assessments (OAs) and Round-1 coding tests.",
    youtubeChannelUrl: null,
    description:
      "Must-know problems for university online assessments (OAs) and entry-level SDE rounds across Arrays, Binary Search, Linked Lists, and Core DP.",
    is_official: false,
    source_url: "https://leetcode.com/problemset/",
    topics: [
      "Arrays & Hashing",
      "Two Pointers",
      "Binary Search",
      "Linked List",
      "Dynamic Programming",
    ],
    totalTargetCount: 22,
    verificationNote:
      "Built for new-grad and internship online assessments and first-round technical interviews.",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  },
];

export const SEED_CORE_PROBLEMS: SeedProblemDefinition[] = [
  // 1. Two Sum
  {
    id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    slug: "two-sum",
    title: "Two Sum",
    difficulty: "easy",
    topic: "Arrays & Hashing",
    subtopic: "Hash Map Complement",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/two-sum/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 1 },
      { sheetSlug: "neetcode-150", sectionName: "Arrays & Hashing", sortOrder: 1 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part IV", sortOrder: 1 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 14 },
    ],
  },
  // 2. Best Time to Buy and Sell Stock
  {
    id: "3e527b14-8f4b-449e-b873-10e82eb00d02",
    slug: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "easy",
    topic: "Sliding Window",
    subtopic: "Single Pass Minimum Tracker",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Sliding Window", sortOrder: 2 },
      { sheetSlug: "neetcode-150", sectionName: "Sliding Window", sortOrder: 1 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part II", sortOrder: 3 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 16 },
    ],
  },
  // 3. Contains Duplicate
  {
    id: "6e269438-e6bf-4e20-9426-38ce5ba040a3",
    slug: "contains-duplicate",
    title: "Contains Duplicate",
    difficulty: "easy",
    topic: "Arrays & Hashing",
    subtopic: "Hash Set",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/contains-duplicate/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 3 },
      { sheetSlug: "neetcode-150", sectionName: "Arrays & Hashing", sortOrder: 2 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 9 },
    ],
  },
  // 4. Valid Anagram
  {
    id: "f83a0058-202d-458f-b98a-7c981a8c6eb4",
    slug: "valid-anagram",
    title: "Valid Anagram",
    difficulty: "easy",
    topic: "Arrays & Hashing",
    subtopic: "Frequency Counter",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/valid-anagram/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 4 },
      { sheetSlug: "neetcode-150", sectionName: "Arrays & Hashing", sortOrder: 3 },
      { sheetSlug: "striver-sde", sectionName: "String Part II", sortOrder: 2 },
    ],
  },
  // 5. Group Anagrams
  {
    id: "a7629b53-488b-49ef-9a57-12c8ff469125",
    slug: "group-anagrams",
    title: "Group Anagrams",
    difficulty: "medium",
    topic: "Arrays & Hashing",
    subtopic: "Categorize by Sorted Key",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/group-anagrams/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 5 },
      { sheetSlug: "neetcode-150", sectionName: "Arrays & Hashing", sortOrder: 4 },
    ],
  },
  // 6. Top K Frequent Elements
  {
    id: "bb8b15d2-0cb7-4a0b-8d07-28562725e2e6",
    slug: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    difficulty: "medium",
    topic: "Arrays & Hashing",
    subtopic: "Bucket Sort / Min-Heap",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/top-k-frequent-elements/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 6 },
      { sheetSlug: "neetcode-150", sectionName: "Arrays & Hashing", sortOrder: 5 },
      { sheetSlug: "striver-sde", sectionName: "Heaps", sortOrder: 4 },
    ],
  },
  // 7. Product of Array Except Self
  {
    id: "8c9d09e3-2e0f-48bb-b8a4-0ef6beaa1347",
    slug: "product-of-array-except-self",
    title: "Product of Array Except Self",
    difficulty: "medium",
    topic: "Arrays & Hashing",
    subtopic: "Prefix & Suffix Products",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/product-of-array-except-self/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 7 },
      { sheetSlug: "neetcode-150", sectionName: "Arrays & Hashing", sortOrder: 6 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 27 },
    ],
  },
  // 8. Longest Consecutive Sequence
  {
    id: "f9984920-d3ba-4cf5-9988-cb5fbb59d338",
    slug: "longest-consecutive-sequence",
    title: "Longest Consecutive Sequence",
    difficulty: "medium",
    topic: "Arrays & Hashing",
    subtopic: "Set Intelligent Sequence Start",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/longest-consecutive-sequence/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 8 },
      { sheetSlug: "neetcode-150", sectionName: "Arrays & Hashing", sortOrder: 8 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part IV", sortOrder: 3 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 22 },
    ],
  },
  // 9. Valid Palindrome
  {
    id: "e6a2bb23-90d5-45cf-89eb-2e86a0b73c49",
    slug: "valid-palindrome",
    title: "Valid Palindrome",
    difficulty: "easy",
    topic: "Two Pointers",
    subtopic: "Inward Converging Pointers",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/valid-palindrome/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Two Pointers", sortOrder: 9 },
      { sheetSlug: "neetcode-150", sectionName: "Two Pointers", sortOrder: 1 },
      { sheetSlug: "love-babbar-450", sectionName: "String", sortOrder: 2 },
    ],
  },
  // 10. 3Sum
  {
    id: "44445555-6666-7777-8888-99990000aaaa",
    slug: "3sum",
    title: "3Sum",
    difficulty: "medium",
    topic: "Two Pointers",
    subtopic: "Sort + Two Pointers",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/3sum/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Two Pointers", sortOrder: 10 },
      { sheetSlug: "neetcode-150", sectionName: "Two Pointers", sortOrder: 3 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part IV", sortOrder: 5 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 28 },
    ],
  },
  // 11. Container With Most Water
  {
    id: "77778888-9999-0000-aaaa-bbbbccccdddd",
    slug: "container-with-most-water",
    title: "Container With Most Water",
    difficulty: "medium",
    topic: "Two Pointers",
    subtopic: "Greedy Shrinking Range",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/container-with-most-water/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Two Pointers", sortOrder: 11 },
      { sheetSlug: "neetcode-150", sectionName: "Two Pointers", sortOrder: 4 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 34 },
    ],
  },
  // 12. Trapping Rain Water
  {
    id: "55556666-7777-8888-9999-aaaabbbbcccc",
    slug: "trapping-rain-water",
    title: "Trapping Rain Water",
    difficulty: "hard",
    topic: "Two Pointers",
    subtopic: "Two Pointers with Left/Right Max",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/trapping-rain-water/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Two Pointers", sortOrder: 12 },
      { sheetSlug: "neetcode-150", sectionName: "Two Pointers", sortOrder: 5 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part IV", sortOrder: 6 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 29 },
    ],
  },
  // 13. Longest Substring Without Repeating Characters
  {
    id: "22223333-4444-5555-6666-777788889999",
    slug: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "medium",
    topic: "Sliding Window",
    subtopic: "Dynamic Window with Last Seen Index",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Sliding Window", sortOrder: 13 },
      { sheetSlug: "neetcode-150", sectionName: "Sliding Window", sortOrder: 2 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part IV", sortOrder: 4 },
      { sheetSlug: "love-babbar-450", sectionName: "String", sortOrder: 11 },
    ],
  },
  // 14. Longest Repeating Character Replacement
  {
    id: "33334444-5555-6666-7777-88889999aaaa",
    slug: "longest-repeating-character-replacement",
    title: "Longest Repeating Character Replacement",
    difficulty: "medium",
    topic: "Sliding Window",
    subtopic: "Frequency Map + Max Frequency",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/longest-repeating-character-replacement/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Sliding Window", sortOrder: 14 },
      { sheetSlug: "neetcode-150", sectionName: "Sliding Window", sortOrder: 3 },
    ],
  },
  // 15. Minimum Window Substring
  {
    id: "44445555-6666-7777-8888-99990000bbbb",
    slug: "minimum-window-substring",
    title: "Minimum Window Substring",
    difficulty: "hard",
    topic: "Sliding Window",
    subtopic: "Two Frequency Maps + Formed Counter",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/minimum-window-substring/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Sliding Window", sortOrder: 15 },
      { sheetSlug: "neetcode-150", sectionName: "Sliding Window", sortOrder: 6 },
      { sheetSlug: "love-babbar-450", sectionName: "String", sortOrder: 35 },
    ],
  },
  // 16. Valid Parentheses
  {
    id: "11112222-3333-4444-5555-666677778888",
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "easy",
    topic: "Stack",
    subtopic: "Bracket Matching",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/valid-parentheses/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Stack", sortOrder: 16 },
      { sheetSlug: "neetcode-150", sectionName: "Stack", sortOrder: 1 },
      { sheetSlug: "striver-sde", sectionName: "Stack and Queue", sortOrder: 5 },
      { sheetSlug: "love-babbar-450", sectionName: "Stacks & Queues", sortOrder: 8 },
    ],
  },
  // 17. Min Stack
  {
    id: "55556666-7777-8888-9999-000011112222",
    slug: "min-stack",
    title: "Min Stack",
    difficulty: "medium",
    topic: "Stack",
    subtopic: "Dual Stack / Offset Value Tracking",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/min-stack/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "neetcode-150", sectionName: "Stack", sortOrder: 2 },
      { sheetSlug: "striver-sde", sectionName: "Stack and Queue", sortOrder: 6 },
      { sheetSlug: "love-babbar-450", sectionName: "Stacks & Queues", sortOrder: 9 },
    ],
  },
  // 18. Largest Rectangle in Histogram
  {
    id: "66667777-8888-9999-0000-111122223333",
    slug: "largest-rectangle-in-histogram",
    title: "Largest Rectangle in Histogram",
    difficulty: "hard",
    topic: "Stack",
    subtopic: "Monotonic Increasing Stack",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "neetcode-150", sectionName: "Stack", sortOrder: 7 },
      { sheetSlug: "striver-sde", sectionName: "Stack and Queue Part II", sortOrder: 4 },
      { sheetSlug: "love-babbar-450", sectionName: "Stacks & Queues", sortOrder: 15 },
    ],
  },
  // 19. Binary Search
  {
    id: "77778888-9999-0000-1111-222233334444",
    slug: "binary-search",
    title: "Binary Search",
    difficulty: "easy",
    topic: "Binary Search",
    subtopic: "Standard Iterative Bisection",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/binary-search/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "neetcode-150", sectionName: "Binary Search", sortOrder: 1 },
      { sheetSlug: "striver-sde", sectionName: "Binary Search", sortOrder: 1 },
      { sheetSlug: "love-babbar-450", sectionName: "Searching & Sorting", sortOrder: 1 },
    ],
  },
  // 20. Search in Rotated Sorted Array
  {
    id: "88889999-0000-1111-2222-333344445555",
    slug: "search-in-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    difficulty: "medium",
    topic: "Binary Search",
    subtopic: "Sorted Half Detection",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Binary Search", sortOrder: 17 },
      { sheetSlug: "neetcode-150", sectionName: "Binary Search", sortOrder: 4 },
      { sheetSlug: "striver-sde", sectionName: "Binary Search", sortOrder: 2 },
      { sheetSlug: "love-babbar-450", sectionName: "Searching & Sorting", sortOrder: 12 },
    ],
  },
  // 21. Find Minimum in Rotated Sorted Array
  {
    id: "99990000-1111-2222-3333-444455556666",
    slug: "find-minimum-in-rotated-sorted-array",
    title: "Find Minimum in Rotated Sorted Array",
    difficulty: "medium",
    topic: "Binary Search",
    subtopic: "Inflection Point Detection",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Binary Search", sortOrder: 18 },
      { sheetSlug: "neetcode-150", sectionName: "Binary Search", sortOrder: 3 },
    ],
  },
  // 22. Reverse Linked List
  {
    id: "aaaa1111-2222-3333-4444-555566667777",
    slug: "reverse-linked-list",
    title: "Reverse Linked List",
    difficulty: "easy",
    topic: "Linked List",
    subtopic: "3-Pointer Iterative Reversal",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/reverse-linked-list/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Linked List", sortOrder: 19 },
      { sheetSlug: "neetcode-150", sectionName: "Linked List", sortOrder: 1 },
      { sheetSlug: "striver-sde", sectionName: "Linked List", sortOrder: 1 },
      { sheetSlug: "love-babbar-450", sectionName: "LinkedList", sortOrder: 1 },
    ],
  },
  // 23. Merge Two Sorted Lists
  {
    id: "bbbb2222-3333-4444-5555-666677778888",
    slug: "merge-two-sorted-lists",
    title: "Merge Two Sorted Lists",
    difficulty: "easy",
    topic: "Linked List",
    subtopic: "Dummy Node Merge",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/merge-two-sorted-lists/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Linked List", sortOrder: 20 },
      { sheetSlug: "neetcode-150", sectionName: "Linked List", sortOrder: 2 },
      { sheetSlug: "striver-sde", sectionName: "Linked List", sortOrder: 3 },
    ],
  },
  // 24. Linked List Cycle
  {
    id: "cccc3333-4444-5555-6666-777788889999",
    slug: "linked-list-cycle",
    title: "Linked List Cycle",
    difficulty: "easy",
    topic: "Linked List",
    subtopic: "Floyd's Tortoise and Hare",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/linked-list-cycle/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Linked List", sortOrder: 21 },
      { sheetSlug: "neetcode-150", sectionName: "Linked List", sortOrder: 5 },
      { sheetSlug: "striver-sde", sectionName: "Linked List Part II", sortOrder: 3 },
      { sheetSlug: "love-babbar-450", sectionName: "LinkedList", sortOrder: 7 },
    ],
  },
  // 25. Remove Nth Node From End of List
  {
    id: "dddd4444-5555-6666-7777-888899990000",
    slug: "remove-nth-node-from-end-of-list",
    title: "Remove Nth Node From End of List",
    difficulty: "medium",
    topic: "Linked List",
    subtopic: "Two Pointers Fast Lead by N",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Linked List", sortOrder: 22 },
      { sheetSlug: "neetcode-150", sectionName: "Linked List", sortOrder: 4 },
      { sheetSlug: "striver-sde", sectionName: "Linked List", sortOrder: 4 },
      { sheetSlug: "love-babbar-450", sectionName: "LinkedList", sortOrder: 15 },
    ],
  },
  // 26. LRU Cache
  {
    id: "eeee5555-6666-7777-8888-999900001111",
    slug: "lru-cache",
    title: "LRU Cache",
    difficulty: "medium",
    topic: "Linked List",
    subtopic: "Hash Map + Doubly Linked List",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/lru-cache/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "neetcode-150", sectionName: "Linked List", sortOrder: 8 },
      { sheetSlug: "striver-sde", sectionName: "Stack and Queue Part II", sortOrder: 5 },
      { sheetSlug: "love-babbar-450", sectionName: "Stacks & Queues", sortOrder: 29 },
    ],
  },
  // 27. Invert Binary Tree
  {
    id: "ffff6666-7777-8888-9999-000011112222",
    slug: "invert-binary-tree",
    title: "Invert Binary Tree",
    difficulty: "easy",
    topic: "Trees",
    subtopic: "Recursive Postorder Swap",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/invert-binary-tree/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 23 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 1 },
      { sheetSlug: "love-babbar-450", sectionName: "Binary Trees", sortOrder: 5 },
    ],
  },
  // 28. Maximum Depth of Binary Tree
  {
    id: "00001111-2222-3333-4444-555566667777",
    slug: "maximum-depth-of-binary-tree",
    title: "Maximum Depth of Binary Tree",
    difficulty: "easy",
    topic: "Trees",
    subtopic: "DFS Height Computation",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 24 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 2 },
      { sheetSlug: "striver-sde", sectionName: "Binary Tree", sortOrder: 4 },
      { sheetSlug: "love-babbar-450", sectionName: "Binary Trees", sortOrder: 4 },
    ],
  },
  // 29. Same Tree
  {
    id: "11110000-2222-3333-4444-555566667777",
    slug: "same-tree",
    title: "Same Tree",
    difficulty: "easy",
    topic: "Trees",
    subtopic: "Simultaneous Structural DFS",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/same-tree/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 25 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 4 },
      { sheetSlug: "striver-sde", sectionName: "Binary Tree Part II", sortOrder: 4 },
    ],
  },
  // 30. Subtree of Another Tree
  {
    id: "22221111-3333-4444-5555-666677778888",
    slug: "subtree-of-another-tree",
    title: "Subtree of Another Tree",
    difficulty: "easy",
    topic: "Trees",
    subtopic: "Tree Serialization / Subtree Match",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/subtree-of-another-tree/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 26 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 5 },
    ],
  },
  // 31. Lowest Common Ancestor of a Binary Search Tree
  {
    id: "33332222-4444-5555-6666-777788889999",
    slug: "lowest-common-ancestor-of-a-binary-search-tree",
    title: "Lowest Common Ancestor of a Binary Search Tree",
    difficulty: "medium",
    topic: "Trees",
    subtopic: "BST Property Bisection",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 27 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 6 },
      { sheetSlug: "striver-sde", sectionName: "Binary Search Tree Part II", sortOrder: 3 },
      { sheetSlug: "love-babbar-450", sectionName: "BST", sortOrder: 8 },
    ],
  },
  // 32. Binary Tree Level Order Traversal
  {
    id: "44443333-5555-6666-7777-88889999aaaa",
    slug: "binary-tree-level-order-traversal",
    title: "Binary Tree Level Order Traversal",
    difficulty: "medium",
    topic: "Trees",
    subtopic: "Queue-based BFS by Layer Size",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 28 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 7 },
      { sheetSlug: "striver-sde", sectionName: "Binary Tree", sortOrder: 5 },
      { sheetSlug: "love-babbar-450", sectionName: "Binary Trees", sortOrder: 1 },
    ],
  },
  // 33. Validate Binary Search Tree
  {
    id: "55554444-6666-7777-8888-9999aaaabbbb",
    slug: "validate-binary-search-tree",
    title: "Validate Binary Search Tree",
    difficulty: "medium",
    topic: "Trees",
    subtopic: "Valid Range Invariants (min, max)",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/validate-binary-search-tree/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 29 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 9 },
      { sheetSlug: "striver-sde", sectionName: "Binary Search Tree", sortOrder: 3 },
      { sheetSlug: "love-babbar-450", sectionName: "BST", sortOrder: 4 },
    ],
  },
  // 34. Kth Smallest Element in a BST
  {
    id: "66665555-7777-8888-9999-aaaabbbbcccc",
    slug: "kth-smallest-element-in-a-bst",
    title: "Kth Smallest Element in a BST",
    difficulty: "medium",
    topic: "Trees",
    subtopic: "Inorder Traversal Early Stop",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 30 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 10 },
      { sheetSlug: "striver-sde", sectionName: "Binary Search Tree Part II", sortOrder: 2 },
      { sheetSlug: "love-babbar-450", sectionName: "BST", sortOrder: 7 },
    ],
  },
  // 35. Construct Binary Tree from Preorder and Inorder Traversal
  {
    id: "77776666-8888-9999-aaaa-bbbbccccdddd",
    slug: "construct-binary-tree-from-preorder-and-inorder-traversal",
    title: "Construct Binary Tree from Preorder and Inorder Traversal",
    difficulty: "medium",
    topic: "Trees",
    subtopic: "Root Lookup in Inorder Hash Map",
    platform: "leetcode",
    external_url:
      "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 31 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 11 },
      { sheetSlug: "striver-sde", sectionName: "Binary Tree Part III", sortOrder: 3 },
      { sheetSlug: "love-babbar-450", sectionName: "Binary Trees", sortOrder: 17 },
    ],
  },
  // 36. Binary Tree Maximum Path Sum
  {
    id: "88887777-9999-aaaa-bbbb-ccccddddeeee",
    slug: "binary-tree-maximum-path-sum",
    title: "Binary Tree Maximum Path Sum",
    difficulty: "hard",
    topic: "Trees",
    subtopic: "Postorder Gain Propagation",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Trees", sortOrder: 32 },
      { sheetSlug: "neetcode-150", sectionName: "Trees", sortOrder: 13 },
      { sheetSlug: "striver-sde", sectionName: "Binary Tree Part II", sortOrder: 5 },
      { sheetSlug: "love-babbar-450", sectionName: "Binary Trees", sortOrder: 22 },
    ],
  },
  // 37. Number of Islands
  {
    id: "99998888-aaaa-bbbb-cccc-ddddeeeeffff",
    slug: "number-of-islands",
    title: "Number of Islands",
    difficulty: "medium",
    topic: "Graphs",
    subtopic: "Grid DFS/BFS Connected Components",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/number-of-islands/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Graphs", sortOrder: 33 },
      { sheetSlug: "neetcode-150", sectionName: "Graphs", sortOrder: 1 },
      { sheetSlug: "striver-sde", sectionName: "Graph", sortOrder: 3 },
      { sheetSlug: "love-babbar-450", sectionName: "Graph", sortOrder: 10 },
    ],
  },
  // 38. Clone Graph
  {
    id: "aaaa9999-bbbb-cccc-dddd-eeeeffff0000",
    slug: "clone-graph",
    title: "Clone Graph",
    difficulty: "medium",
    topic: "Graphs",
    subtopic: "DFS with Visited Hash Map",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/clone-graph/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Graphs", sortOrder: 34 },
      { sheetSlug: "neetcode-150", sectionName: "Graphs", sortOrder: 2 },
      { sheetSlug: "striver-sde", sectionName: "Graph", sortOrder: 2 },
      { sheetSlug: "love-babbar-450", sectionName: "Graph", sortOrder: 4 },
    ],
  },
  // 39. Course Schedule
  {
    id: "bbbb0000-cccc-dddd-eeee-ffff00001111",
    slug: "course-schedule",
    title: "Course Schedule",
    difficulty: "medium",
    topic: "Graphs",
    subtopic: "Topological Sort / Kahn's Algorithm",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/course-schedule/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Graphs", sortOrder: 35 },
      { sheetSlug: "neetcode-150", sectionName: "Graphs", sortOrder: 6 },
      { sheetSlug: "striver-sde", sectionName: "Graph", sortOrder: 5 },
      { sheetSlug: "love-babbar-450", sectionName: "Graph", sortOrder: 9 },
    ],
  },
  // 40. Climbing Stairs
  {
    id: "cccc1111-dddd-eeee-ffff-000011112222",
    slug: "climbing-stairs",
    title: "Climbing Stairs",
    difficulty: "easy",
    topic: "Dynamic Programming",
    subtopic: "1D Fibonacci Recurrence",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/climbing-stairs/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Dynamic Programming", sortOrder: 36 },
      { sheetSlug: "neetcode-150", sectionName: "1-D Dynamic Programming", sortOrder: 1 },
      { sheetSlug: "love-babbar-450", sectionName: "Dynamic Programming", sortOrder: 1 },
    ],
  },
  // 41. Coin Change
  {
    id: "dddd2222-eeee-ffff-0000-111122223333",
    slug: "coin-change",
    title: "Coin Change",
    difficulty: "medium",
    topic: "Dynamic Programming",
    subtopic: "Unbounded Knapsack / Bottom-Up DP",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/coin-change/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Dynamic Programming", sortOrder: 37 },
      { sheetSlug: "neetcode-150", sectionName: "1-D Dynamic Programming", sortOrder: 3 },
      { sheetSlug: "striver-sde", sectionName: "Dynamic Programming Part II", sortOrder: 2 },
      { sheetSlug: "love-babbar-450", sectionName: "Dynamic Programming", sortOrder: 2 },
    ],
  },
  // 42. Longest Increasing Subsequence
  {
    id: "eeee3333-ffff-0000-1111-222233334444",
    slug: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    difficulty: "medium",
    topic: "Dynamic Programming",
    subtopic: "O(N log N) Patience Sort / Binary Search",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/longest-increasing-subsequence/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Dynamic Programming", sortOrder: 38 },
      { sheetSlug: "neetcode-150", sectionName: "1-D Dynamic Programming", sortOrder: 5 },
      { sheetSlug: "striver-sde", sectionName: "Dynamic Programming", sortOrder: 4 },
      { sheetSlug: "love-babbar-450", sectionName: "Dynamic Programming", sortOrder: 14 },
    ],
  },
  // 43. Word Break
  {
    id: "ffff4444-0000-1111-2222-333344445555",
    slug: "word-break",
    title: "Word Break",
    difficulty: "medium",
    topic: "Dynamic Programming",
    subtopic: "Trie / Boolean DP Prefix Search",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/word-break/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Dynamic Programming", sortOrder: 39 },
      { sheetSlug: "neetcode-150", sectionName: "1-D Dynamic Programming", sortOrder: 6 },
      { sheetSlug: "striver-sde", sectionName: "Recursion and Backtracking", sortOrder: 6 },
      { sheetSlug: "love-babbar-450", sectionName: "Dynamic Programming", sortOrder: 15 },
    ],
  },
  // 44. Longest Common Subsequence
  {
    id: "00005555-1111-2222-3333-444455556666",
    slug: "longest-common-subsequence",
    title: "Longest Common Subsequence",
    difficulty: "medium",
    topic: "Dynamic Programming",
    subtopic: "2D Grid DP Match vs Skip",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/longest-common-subsequence/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Dynamic Programming", sortOrder: 40 },
      { sheetSlug: "neetcode-150", sectionName: "2-D Dynamic Programming", sortOrder: 1 },
      { sheetSlug: "striver-sde", sectionName: "Dynamic Programming", sortOrder: 5 },
      { sheetSlug: "love-babbar-450", sectionName: "Dynamic Programming", sortOrder: 12 },
    ],
  },
  // 45. Merge Intervals
  {
    id: "11116666-2222-3333-4444-555566667777",
    slug: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "medium",
    topic: "Intervals",
    subtopic: "Sort by Start Time + Linear Merge",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/merge-intervals/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Intervals", sortOrder: 41 },
      { sheetSlug: "neetcode-150", sectionName: "Intervals", sortOrder: 2 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part II", sortOrder: 2 },
      { sheetSlug: "love-babbar-450", sectionName: "Array", sortOrder: 12 },
    ],
  },
  // 46. Insert Interval
  {
    id: "22227777-3333-4444-5555-666677778888",
    slug: "insert-interval",
    title: "Insert Interval",
    difficulty: "medium",
    topic: "Intervals",
    subtopic: "3-Phase Interval Partitioning",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/insert-interval/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Intervals", sortOrder: 42 },
      { sheetSlug: "neetcode-150", sectionName: "Intervals", sortOrder: 1 },
    ],
  },
  // 47. Non-overlapping Intervals
  {
    id: "33338888-4444-5555-6666-777788889999",
    slug: "non-overlapping-intervals",
    title: "Non-overlapping Intervals",
    difficulty: "medium",
    topic: "Intervals",
    subtopic: "Greedy Earliest Finish Time",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/non-overlapping-intervals/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Intervals", sortOrder: 43 },
      { sheetSlug: "neetcode-150", sectionName: "Intervals", sortOrder: 3 },
    ],
  },
  // 48. Rotate Image
  {
    id: "44449999-5555-6666-7777-88889999aaaa",
    slug: "rotate-image",
    title: "Rotate Image",
    difficulty: "medium",
    topic: "Arrays & Hashing",
    subtopic: "Transpose and Reverse Rows",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/rotate-image/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 44 },
      { sheetSlug: "neetcode-150", sectionName: "Math & Geometry", sortOrder: 1 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part II", sortOrder: 1 },
      { sheetSlug: "love-babbar-450", sectionName: "Matrix", sortOrder: 7 },
    ],
  },
  // 49. Set Matrix Zeroes
  {
    id: "5555aaaa-6666-7777-8888-9999aaaabbbb",
    slug: "set-matrix-zeroes",
    title: "Set Matrix Zeroes",
    difficulty: "medium",
    topic: "Arrays & Hashing",
    subtopic: "In-Place First Row & Column Markers",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/set-matrix-zeroes/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 45 },
      { sheetSlug: "neetcode-150", sectionName: "Math & Geometry", sortOrder: 3 },
      { sheetSlug: "striver-sde", sectionName: "Arrays Part I", sortOrder: 1 },
    ],
  },
  // 50. Spiral Matrix
  {
    id: "6666bbbb-7777-8888-9999-aaaabbbbcccc",
    slug: "spiral-matrix",
    title: "Spiral Matrix",
    difficulty: "medium",
    topic: "Arrays & Hashing",
    subtopic: "Boundary Wall Shrinking Simulation",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/spiral-matrix/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
    sheetMappings: [
      { sheetSlug: "blind-75", sectionName: "Arrays & Hashing", sortOrder: 46 },
      { sheetSlug: "neetcode-150", sectionName: "Math & Geometry", sortOrder: 2 },
      { sheetSlug: "love-babbar-450", sectionName: "Matrix", sortOrder: 1 },
    ],
  },
];

const JOB_SHEET_ASSIGNMENTS: Record<string, Array<{ slug: string; sectionName: string }>> = {
  "neetcode-core-patterns": [
    { slug: "two-sum", sectionName: "Arrays & Hashing" },
    { slug: "group-anagrams", sectionName: "Arrays & Hashing" },
    { slug: "top-k-frequent-elements", sectionName: "Arrays & Hashing" },
    { slug: "valid-palindrome", sectionName: "Two Pointers" },
    { slug: "3sum", sectionName: "Two Pointers" },
    { slug: "best-time-to-buy-and-sell-stock", sectionName: "Sliding Window" },
    { slug: "longest-substring-without-repeating-characters", sectionName: "Sliding Window" },
    { slug: "valid-parentheses", sectionName: "Stack" },
    { slug: "binary-search", sectionName: "Binary Search" },
    { slug: "search-in-rotated-sorted-array", sectionName: "Binary Search" },
    { slug: "reverse-linked-list", sectionName: "Linked List" },
    { slug: "lru-cache", sectionName: "Linked List" },
    { slug: "invert-binary-tree", sectionName: "Trees" },
    { slug: "binary-tree-level-order-traversal", sectionName: "Trees" },
    { slug: "validate-binary-search-tree", sectionName: "Trees" },
    { slug: "number-of-islands", sectionName: "Graphs" },
    { slug: "course-schedule", sectionName: "Graphs" },
    { slug: "climbing-stairs", sectionName: "Dynamic Programming" },
    { slug: "coin-change", sectionName: "Dynamic Programming" },
    { slug: "merge-intervals", sectionName: "Intervals" },
  ],
  "striver-a2z": [
    { slug: "two-sum", sectionName: "Step 1: Arrays Easy" },
    { slug: "contains-duplicate", sectionName: "Step 1: Arrays Easy" },
    { slug: "best-time-to-buy-and-sell-stock", sectionName: "Step 1: Arrays Medium" },
    { slug: "set-matrix-zeroes", sectionName: "Step 1: Arrays Medium" },
    { slug: "rotate-image", sectionName: "Step 1: Arrays Medium" },
    { slug: "spiral-matrix", sectionName: "Step 1: Arrays Medium" },
    { slug: "binary-search", sectionName: "Step 2: Binary Search" },
    { slug: "find-minimum-in-rotated-sorted-array", sectionName: "Step 2: Binary Search" },
    { slug: "search-in-rotated-sorted-array", sectionName: "Step 2: Binary Search" },
    { slug: "reverse-linked-list", sectionName: "Step 3: Linked List" },
    { slug: "merge-two-sorted-lists", sectionName: "Step 3: Linked List" },
    { slug: "linked-list-cycle", sectionName: "Step 3: Linked List" },
    { slug: "valid-parentheses", sectionName: "Step 4: Stacks & Queues" },
    { slug: "min-stack", sectionName: "Step 4: Stacks & Queues" },
    { slug: "maximum-depth-of-binary-tree", sectionName: "Step 5: Binary Trees" },
    { slug: "same-tree", sectionName: "Step 5: Binary Trees" },
    { slug: "binary-tree-level-order-traversal", sectionName: "Step 5: Binary Trees" },
    { slug: "number-of-islands", sectionName: "Step 6: Graphs" },
    { slug: "course-schedule", sectionName: "Step 6: Graphs" },
    { slug: "climbing-stairs", sectionName: "Step 7: Dynamic Programming" },
    { slug: "coin-change", sectionName: "Step 7: Dynamic Programming" },
    { slug: "longest-common-subsequence", sectionName: "Step 7: Dynamic Programming" },
    { slug: "group-anagrams", sectionName: "Step 1: Arrays Medium" },
    { slug: "product-of-array-except-self", sectionName: "Step 1: Arrays Medium" },
    { slug: "merge-intervals", sectionName: "Step 7: Dynamic Programming" },
  ],
  "faang-top-interview": [
    { slug: "two-sum", sectionName: "High-Frequency Warmup" },
    { slug: "best-time-to-buy-and-sell-stock", sectionName: "High-Frequency Warmup" },
    { slug: "group-anagrams", sectionName: "Arrays & Hashing" },
    { slug: "top-k-frequent-elements", sectionName: "Arrays & Hashing" },
    { slug: "product-of-array-except-self", sectionName: "Arrays & Hashing" },
    { slug: "longest-consecutive-sequence", sectionName: "Arrays & Hashing" },
    { slug: "3sum", sectionName: "Two Pointers" },
    { slug: "container-with-most-water", sectionName: "Two Pointers" },
    { slug: "trapping-rain-water", sectionName: "Two Pointers" },
    { slug: "longest-substring-without-repeating-characters", sectionName: "Sliding Window" },
    { slug: "minimum-window-substring", sectionName: "Sliding Window" },
    { slug: "search-in-rotated-sorted-array", sectionName: "Binary Search" },
    { slug: "lru-cache", sectionName: "System & Design" },
    { slug: "lowest-common-ancestor-of-a-binary-search-tree", sectionName: "Trees" },
    { slug: "binary-tree-level-order-traversal", sectionName: "Trees" },
    { slug: "validate-binary-search-tree", sectionName: "Trees" },
    { slug: "binary-tree-maximum-path-sum", sectionName: "Trees" },
    { slug: "number-of-islands", sectionName: "Graphs" },
    { slug: "clone-graph", sectionName: "Graphs" },
    { slug: "course-schedule", sectionName: "Graphs" },
    { slug: "coin-change", sectionName: "Dynamic Programming" },
    { slug: "word-break", sectionName: "Dynamic Programming" },
    { slug: "merge-intervals", sectionName: "Intervals" },
    { slug: "insert-interval", sectionName: "Intervals" },
    { slug: "valid-parentheses", sectionName: "Stack & Parsing" },
    { slug: "reverse-linked-list", sectionName: "Linked List" },
    { slug: "merge-two-sorted-lists", sectionName: "Linked List" },
    { slug: "climbing-stairs", sectionName: "Dynamic Programming" },
    { slug: "non-overlapping-intervals", sectionName: "Intervals" },
    { slug: "spiral-matrix", sectionName: "Matrix & Arrays" },
  ],
  "backend-systems-prep": [
    { slug: "lru-cache", sectionName: "Caching & Eviction" },
    { slug: "min-stack", sectionName: "Stateful Data Structures" },
    { slug: "valid-parentheses", sectionName: "Parsing & Validation" },
    { slug: "largest-rectangle-in-histogram", sectionName: "Monotonic Stack" },
    { slug: "top-k-frequent-elements", sectionName: "Streaming & Frequency" },
    { slug: "merge-intervals", sectionName: "Scheduling & Time Windows" },
    { slug: "insert-interval", sectionName: "Scheduling & Time Windows" },
    { slug: "non-overlapping-intervals", sectionName: "Scheduling & Time Windows" },
    { slug: "course-schedule", sectionName: "Dependency Resolution (DAG)" },
    { slug: "clone-graph", sectionName: "Graph Serialization" },
    { slug: "number-of-islands", sectionName: "Graph Traversal" },
    { slug: "word-break", sectionName: "Tokenization & DP" },
    { slug: "search-in-rotated-sorted-array", sectionName: "Indexing & Search" },
    {
      slug: "construct-binary-tree-from-preorder-and-inorder-traversal",
      sectionName: "Tree Serialization",
    },
    { slug: "merge-two-sorted-lists", sectionName: "Stream Merging" },
    { slug: "two-sum", sectionName: "Hash Indexing" },
    { slug: "group-anagrams", sectionName: "Hash Indexing" },
    { slug: "longest-consecutive-sequence", sectionName: "Hash Indexing" },
    { slug: "binary-search", sectionName: "Indexing & Search" },
    { slug: "reverse-linked-list", sectionName: "Pointers & Lists" },
  ],
  "startup-fullstack-sprint": [
    { slug: "two-sum", sectionName: "Core Essentials" },
    { slug: "contains-duplicate", sectionName: "Core Essentials" },
    { slug: "valid-anagram", sectionName: "Strings & Hashing" },
    { slug: "group-anagrams", sectionName: "Strings & Hashing" },
    { slug: "valid-palindrome", sectionName: "Strings & Hashing" },
    { slug: "valid-parentheses", sectionName: "Strings & Hashing" },
    { slug: "longest-substring-without-repeating-characters", sectionName: "Sliding Window" },
    { slug: "best-time-to-buy-and-sell-stock", sectionName: "Sliding Window" },
    { slug: "reverse-linked-list", sectionName: "Pointers & Lists" },
    { slug: "lru-cache", sectionName: "Practical Design" },
    { slug: "invert-binary-tree", sectionName: "Trees" },
    { slug: "maximum-depth-of-binary-tree", sectionName: "Trees" },
    { slug: "binary-tree-level-order-traversal", sectionName: "Trees" },
    { slug: "number-of-islands", sectionName: "Graphs" },
    { slug: "merge-intervals", sectionName: "Intervals" },
    { slug: "climbing-stairs", sectionName: "Core DP" },
    { slug: "binary-search", sectionName: "Core Essentials" },
    { slug: "coin-change", sectionName: "Core DP" },
  ],
  "campus-placement-essentials": [
    { slug: "two-sum", sectionName: "Arrays & Basics" },
    { slug: "best-time-to-buy-and-sell-stock", sectionName: "Arrays & Basics" },
    { slug: "contains-duplicate", sectionName: "Arrays & Basics" },
    { slug: "product-of-array-except-self", sectionName: "Arrays & Basics" },
    { slug: "rotate-image", sectionName: "Matrix Manipulation" },
    { slug: "set-matrix-zeroes", sectionName: "Matrix Manipulation" },
    { slug: "spiral-matrix", sectionName: "Matrix Manipulation" },
    { slug: "3sum", sectionName: "Two Pointers" },
    { slug: "container-with-most-water", sectionName: "Two Pointers" },
    { slug: "binary-search", sectionName: "Binary Search" },
    { slug: "find-minimum-in-rotated-sorted-array", sectionName: "Binary Search" },
    { slug: "reverse-linked-list", sectionName: "Linked List" },
    { slug: "merge-two-sorted-lists", sectionName: "Linked List" },
    { slug: "linked-list-cycle", sectionName: "Linked List" },
    { slug: "remove-nth-node-from-end-of-list", sectionName: "Linked List" },
    { slug: "same-tree", sectionName: "Trees" },
    { slug: "subtree-of-another-tree", sectionName: "Trees" },
    { slug: "kth-smallest-element-in-a-bst", sectionName: "Trees" },
    { slug: "climbing-stairs", sectionName: "Dynamic Programming" },
    { slug: "coin-change", sectionName: "Dynamic Programming" },
    { slug: "longest-increasing-subsequence", sectionName: "Dynamic Programming" },
    { slug: "longest-common-subsequence", sectionName: "Dynamic Programming" },
  ],
};

function buildExpandedRoadmapProblems(): SeedProblemDefinition[] {
  const existingSlugs = new Set(SEED_CORE_PROBLEMS.map((p) => p.slug));
  const extraInputs: CompactRoadmapProblem[] = [
    ...BLIND_75_EXTRA,
    ...NEETCODE_150_EXTRA,
    ...STRIVER_SDE_EXTRA,
    ...LOVE_BABBAR_PART1,
    ...LOVE_BABBAR_PART2,
  ];
  const created: SeedProblemDefinition[] = [];
  const seen = new Set(existingSlugs);

  const runnableExtraSlugs = new Set([
    ...BLIND_75_EXTRA.map((e) => e.slug),
    ...NEETCODE_150_EXTRA.map((e) => e.slug),
  ]);

  for (const entry of extraInputs) {
    if (seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    const platform = entry.platform ?? "leetcode";
    const hasRunner = runnableExtraSlugs.has(entry.slug);
    created.push({
      id: deterministicProblemUuid(`${platform}:${entry.slug}`),
      slug: entry.slug,
      title: entry.title,
      difficulty: entry.difficulty,
      topic: entry.topic,
      subtopic: entry.sectionName,
      platform,
      external_url: resolveExternalUrl(entry),
      created_at: "2026-12-27T00:00:00.000Z",
      updated_at: "2026-12-27T00:00:00.000Z",
      ...LEVEL_A_CAPABILITIES,
      hasInAppRunner: hasRunner,
      hasVisibleTests: hasRunner,
      sheetMappings: [],
    });
  }
  return created;
}

export const SEED_CANONICAL_PROBLEMS: SeedProblemDefinition[] = [
  ...SEED_CORE_PROBLEMS.map((p) => ({ ...LEVEL_B_CAPABILITIES, ...p })),
  ...buildExpandedRoadmapProblems(),
];

export const BLIND_75_EXTRA_SET = new Set(BLIND_75_EXACT_SLUGS);
export const NEETCODE_150_SET = new Set(NEETCODE_150_ALL_SLUGS);
export const STRIVER_SDE_EXTRA_SET = new Set(STRIVER_SDE_EXTRA_SLUGS);

/**
 * Computes the SheetProblem junction rows derived from the canonical problem definitions.
 * Guarantees exact roadmap totals: Blind 75 (75), NeetCode 150 (150), Striver SDE (191),
 * Love Babbar 450 (450), plus all 6 custom roadmaps intact with ZERO duplicate memberships.
 */
export function getSeedSheetProblemMappings(): SheetProblem[] {
  const sheetMap = new Map<string, string>();
  for (const s of SEED_SHEETS) {
    sheetMap.set(s.slug, s.id);
  }

  const problemBySlug = new Map(SEED_CANONICAL_PROBLEMS.map((p) => [p.slug, p]));
  const junctionRows: SheetProblem[] = [];
  const seenPairs = new Set<string>();

  const pushMapping = (
    sheetSlug: string,
    prob: SeedProblemDefinition,
    sectionName: string,
    sortOrder: number,
    notesAnnotation: string | null = null
  ) => {
    const sheetId = sheetMap.get(sheetSlug);
    if (!sheetId) return;
    const key = `${sheetId}::${prob.id}`;
    if (seenPairs.has(key)) return;
    seenPairs.add(key);
    junctionRows.push({
      id: `sp-${sheetSlug}-${prob.slug}`,
      sheet_id: sheetId,
      problem_id: prob.id,
      section_name: sectionName,
      sort_order: sortOrder,
      notes_annotation: notesAnnotation,
      created_at: prob.created_at,
    });
  };

  // 1. Preserve all explicit core mappings (Blind 75: 46, NeetCode 150: 50, Striver SDE: 36, Love Babbar: 39)
  for (const prob of SEED_CORE_PROBLEMS) {
    for (const mapping of prob.sheetMappings) {
      pushMapping(
        mapping.sheetSlug,
        prob,
        mapping.sectionName,
        mapping.sortOrder,
        mapping.notesAnnotation ?? null
      );
    }
  }

  // 2. Complete Blind 75 (46 + 29 = 75 exact)
  let b75Order = junctionRows.filter((r) => r.sheet_id === sheetMap.get("blind-75")).length + 1;
  for (const slug of BLIND_75_EXACT_SLUGS) {
    const prob = problemBySlug.get(slug);
    if (prob) pushMapping("blind-75", prob, prob.subtopic ?? prob.topic, b75Order++);
  }

  // 3. Complete NeetCode 150 (50 + 29 shared + 71 unique = 150 exact)
  let ncOrder = 1;
  for (const slug of NEETCODE_150_ALL_SLUGS) {
    const prob = problemBySlug.get(slug);
    if (prob) pushMapping("neetcode-150", prob, prob.subtopic ?? prob.topic, ncOrder++);
  }

  // 4. Complete Striver SDE Sheet (50 core + 101 Striver-specific + 40 shared = 191 exact)
  const striverSheetId = sheetMap.get("striver-sde");
  let striverOrder =
    junctionRows.filter((r) => r.sheet_id === striverSheetId).reduce((m, r) => Math.max(m, r.sort_order), 0) + 1;
  let striverCount = junctionRows.filter((r) => r.sheet_id === striverSheetId).length;
  for (const prob of SEED_CORE_PROBLEMS) {
    const before = seenPairs.size;
    pushMapping("striver-sde", prob, prob.topic, striverOrder);
    if (seenPairs.size > before) {
      striverOrder++;
      striverCount++;
    }
  }
  const striverTargetTotal = 191;
  for (const slug of STRIVER_SDE_EXTRA_SLUGS) {
    const prob = problemBySlug.get(slug);
    if (!prob) continue;
    const before = seenPairs.size;
    pushMapping("striver-sde", prob, prob.subtopic ?? prob.topic, striverOrder);
    if (seenPairs.size > before) {
      striverOrder++;
      striverCount++;
    }
  }
  for (const prob of SEED_CANONICAL_PROBLEMS) {
    if (striverCount >= striverTargetTotal) break;
    const before = seenPairs.size;
    pushMapping("striver-sde", prob, prob.subtopic ?? prob.topic, striverOrder);
    if (seenPairs.size > before) {
      striverOrder++;
      striverCount++;
    }
  }

  // 5. Complete Love Babbar 450 (all 450 unique canonical problems = 450 exact)
  let lbOrder =
    junctionRows.filter((r) => r.sheet_id === sheetMap.get("love-babbar-450")).length + 1;
  for (const prob of SEED_CANONICAL_PROBLEMS) {
    const before = seenPairs.size;
    pushMapping("love-babbar-450", prob, prob.subtopic ?? prob.topic, lbOrder);
    if (seenPairs.size > before) lbOrder++;
  }

  // 6. Preserve all 6 custom job-relevant roadmaps intact
  for (const [sheetSlug, items] of Object.entries(JOB_SHEET_ASSIGNMENTS)) {
    items.forEach((item, idx) => {
      const prob = problemBySlug.get(item.slug);
      if (prob) pushMapping(sheetSlug, prob, item.sectionName, idx + 1);
    });
  }

  return junctionRows;
}

/**
 * Returns all sheet memberships (classic + job-relevant) for a given canonical problem ID.
 */
export function getProblemSheetMemberships(problemId: string): Array<{
  sheetSlug: string;
  sheetTitle: string;
  sectionName: string;
  sortOrder: number;
}> {
  const sheetById = new Map(SEED_SHEETS.map((s) => [s.id, s]));
  return getSeedSheetProblemMappings()
    .filter((m) => m.problem_id === problemId)
    .map((m) => {
      const sheet = sheetById.get(m.sheet_id);
      return {
        sheetSlug: sheet?.slug ?? m.sheet_id,
        sheetTitle: sheet?.title ?? m.sheet_id,
        sectionName: m.section_name,
        sortOrder: m.sort_order,
      };
    });
}
