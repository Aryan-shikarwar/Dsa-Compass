import {
  SEED_SHEETS,
  SEED_CANONICAL_PROBLEMS,
  getSeedSheetProblemMappings,
  type SeedSheetDefinition,
  type SeedProblemDefinition,
} from "@/lib/data/seed-catalog";

export type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export type GoalPreference =
  | "balanced"
  | "striver"
  | "neetcode"
  | "fast-sprint"
  | "campus-oa"
  | "faang"
  | "backend"
  | "comprehensive";

export interface RecommendationRequest {
  level: ExperienceLevel;
  goal?: GoalPreference;
  topic?: string;
  freeText?: string;
}

export interface RecommendedProblem {
  slug: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  whyThisProblem: string;
}

export interface RecommendationResult {
  primarySheet: {
    slug: string;
    title: string;
    author: string;
    targetAudience: string;
    reason: string;
  };
  secondarySheet: {
    slug: string;
    title: string;
    author: string;
  };
  starterProblems: RecommendedProblem[];
  coachingNote: string;
}

function inferGoalFromText(
  text: string,
  fallback: GoalPreference
): { goal: GoalPreference; topicHint?: string } {
  const q = text.toLowerCase();
  let goal = fallback;

  if (q.includes("striver") || q.includes("takeuforward")) goal = "striver";
  else if (q.includes("neetcode")) goal = "neetcode";
  else if (q.includes("babbar") || q.includes("450")) goal = "comprehensive";
  else if (q.includes("backend") || q.includes("system") || q.includes("lru")) goal = "backend";
  else if (
    q.includes("faang") ||
    q.includes("google") ||
    q.includes("meta") ||
    q.includes("amazon")
  )
    goal = "faang";
  else if (
    q.includes("startup") ||
    q.includes("sprint") ||
    q.includes("2 week") ||
    q.includes("fast")
  )
    goal = "fast-sprint";
  else if (
    q.includes("campus") ||
    q.includes("oa") ||
    q.includes("placement") ||
    q.includes("intern")
  )
    goal = "campus-oa";

  let topicHint: string | undefined;
  if (q.includes("array") || q.includes("hash")) topicHint = "Arrays & Hashing";
  else if (q.includes("tree") || q.includes("bst")) topicHint = "Trees";
  else if (q.includes("graph") || q.includes("island") || q.includes("course"))
    topicHint = "Graphs";
  else if (q.includes("dp") || q.includes("dynamic")) topicHint = "Dynamic Programming";
  else if (q.includes("linked")) topicHint = "Linked List";
  else if (q.includes("sliding") || q.includes("window")) topicHint = "Sliding Window";
  else if (q.includes("binary search")) topicHint = "Binary Search";
  else if (q.includes("stack")) topicHint = "Stack";
  else if (q.includes("interval")) topicHint = "Intervals";
  else if (q.includes("pointer")) topicHint = "Two Pointers";

  return { goal, topicHint };
}

function pickSheets(
  level: ExperienceLevel,
  goal: GoalPreference
): { primary: SeedSheetDefinition; secondary: SeedSheetDefinition; reason: string } {
  const bySlug = new Map(SEED_SHEETS.map((s) => [s.slug, s]));
  const get = (slug: string) => bySlug.get(slug) ?? SEED_SHEETS[0]!;

  if (goal === "striver") {
    return level === "beginner"
      ? {
          primary: get("striver-a2z"),
          secondary: get("striver-sde"),
          reason:
            "As a beginner who prefers Striver's teaching style, Striver A2Z DSA Foundation ramps up gently from fundamentals with takeUforward video walkthroughs.",
        }
      : {
          primary: get("striver-sde"),
          secondary: get("striver-a2z"),
          reason:
            "Since you have DSA momentum and want Striver's roadmap, the Striver SDE Sheet targets high-yield placement and product-company interview questions.",
        };
  }

  if (goal === "neetcode") {
    if (level === "beginner") {
      return {
        primary: get("neetcode-core-patterns"),
        secondary: get("neetcode-150"),
        reason:
          "For a beginner wanting NeetCode's visual clarity, the Core Interview Sprint keeps the problem count focused before expanding into all 150.",
      };
    }
    if (level === "intermediate") {
      return {
        primary: get("neetcode-150"),
        secondary: get("blind-75"),
        reason:
          "NeetCode 150 builds systematically across core interview patterns, and every solve syncs with Blind 75.",
      };
    }
    return {
      primary: get("neetcode-150"),
      secondary: get("neetcode-core-patterns"),
      reason:
        "NeetCode 150 gives you complete pattern coverage across 18 tiers with visual explanations for tricky edge cases.",
    };
  }

  if (goal === "fast-sprint") {
    return {
      primary: get("startup-fullstack-sprint"),
      secondary: get("blind-75"),
      reason:
        "Built for tight timelines—16 high-ROI problems focusing on practical hashing, sliding windows, trees, and intervals.",
    };
  }

  if (goal === "backend") {
    return {
      primary: get("backend-systems-prep"),
      secondary: get("faang-top-interview"),
      reason:
        "Focuses on backend-relevant patterns like LRU Cache, dependency DAGs, interval scheduling, and monotonic stacks.",
    };
  }

  if (goal === "faang") {
    return level === "beginner"
      ? {
          primary: get("blind-75"),
          secondary: get("faang-top-interview"),
          reason:
            "Starting with Blind 75 builds your pattern base cleanly, and every solve automatically syncs into the FAANG Top Interview sheet.",
        }
      : {
          primary: get("faang-top-interview"),
          secondary: get("neetcode-150"),
          reason:
            "Targets the highest-frequency Big Tech screening and onsite problems across trees, graphs, DP, and intervals.",
        };
  }

  if (goal === "campus-oa") {
    return {
      primary: get("campus-placement-essentials"),
      secondary: get("striver-sde"),
      reason:
        "Tailored specifically for campus Online Assessments (OAs) and entry-level SDE rounds.",
    };
  }

  if (goal === "comprehensive") {
    return {
      primary: get("love-babbar-450"),
      secondary: get("striver-sde"),
      reason:
        "Ideal when you want deep topic-by-topic endurance across Arrays, Matrices, Trees, and DP.",
    };
  }

  // Balanced default by experience level
  if (level === "beginner") {
    return {
      primary: get("striver-a2z"),
      secondary: get("campus-placement-essentials"),
      reason:
        "You are starting out, so Striver A2Z DSA Foundation gives you a structured step-by-step ramp with beginner-friendly video explanations.",
    };
  }
  if (level === "intermediate") {
    return {
      primary: get("blind-75"),
      secondary: get("neetcode-150"),
      reason:
        "At an intermediate level, Blind 75 gives you the highest pattern-to-effort ratio, and every solved question syncs directly into NeetCode 150.",
    };
  }
  return {
    primary: get("faang-top-interview"),
    secondary: get("backend-systems-prep"),
    reason:
      "As an advanced solver, FAANG & Big Tech Top Interview challenges you directly on high-bar trees, graphs, DP, and hard edge cases.",
  };
}

function pickStarterProblems(
  sheetSlug: string,
  level: ExperienceLevel,
  topicFilter?: string
): RecommendedProblem[] {
  const sheet = SEED_SHEETS.find((s) => s.slug === sheetSlug);
  const mappings = sheet
    ? getSeedSheetProblemMappings()
        .filter((m) => m.sheet_id === sheet.id)
        .sort((a, b) => a.sort_order - b.sort_order)
    : [];

  const probById = new Map(SEED_CANONICAL_PROBLEMS.map((p) => [p.id, p]));
  const sheetProblems: SeedProblemDefinition[] = mappings
    .map((m) => probById.get(m.problem_id))
    .filter((p): p is SeedProblemDefinition => Boolean(p));

  const pool = sheetProblems.length > 0 ? sheetProblems : SEED_CANONICAL_PROBLEMS;
  const topicLower = topicFilter && topicFilter !== "balanced" ? topicFilter.toLowerCase() : null;

  const topicPool = topicLower
    ? SEED_CANONICAL_PROBLEMS.filter((p) => p.topic.toLowerCase() === topicLower)
    : pool;
  const activePool = topicPool.length > 0 ? topicPool : pool;

  const desiredSequence: Array<Array<"easy" | "medium" | "hard">> =
    level === "beginner"
      ? [["easy"], ["easy", "medium"], ["easy", "medium"]]
      : level === "intermediate"
        ? [["easy", "medium"], ["medium"], ["medium", "hard"]]
        : [["medium"], ["hard", "medium"], ["hard", "medium"]];

  const picked: SeedProblemDefinition[] = [];
  const usedIds = new Set<string>();

  for (const allowedDiffs of desiredSequence) {
    const match =
      activePool.find((p) => !usedIds.has(p.id) && allowedDiffs.includes(p.difficulty)) ??
      SEED_CANONICAL_PROBLEMS.find(
        (p) => !usedIds.has(p.id) && allowedDiffs.includes(p.difficulty)
      ) ??
      activePool.find((p) => !usedIds.has(p.id));
    if (match) {
      usedIds.add(match.id);
      picked.push(match);
    }
  }

  return picked.map((p, idx) => ({
    slug: p.slug,
    title: p.title,
    difficulty: p.difficulty,
    topic: p.topic,
    whyThisProblem:
      idx === 0
        ? `Great first warmup in ${p.topic} (${p.subtopic ?? "core pattern"}).`
        : idx === 1
          ? `Builds directly on ${p.topic} intuition and strengthens edge-case thinking.`
          : `Solidifies ${p.topic} mastery (${p.subtopic ?? "interview pattern"}) for real interviews.`,
  }));
}

export function generateAiRecommendation(req: RecommendationRequest): RecommendationResult {
  const inferred = inferGoalFromText(req.freeText ?? "", req.goal ?? "balanced");
  const effectiveTopic = req.topic && req.topic !== "balanced" ? req.topic : inferred.topicHint;

  const { primary, secondary, reason } = pickSheets(req.level, inferred.goal);
  const starterProblems = pickStarterProblems(primary.slug, req.level, effectiveTopic);

  const coachingNote =
    req.level === "beginner"
      ? "Tip: Read the Hint (zero-code walkthrough) first if you feel stuck, then write your solution in the Code Runner and check Edge Cases before submitting."
      : req.level === "intermediate"
        ? "Tip: Try solving without the Hint first, run your code against the hidden test suite, and watch the sheet creator's YouTube video afterward to compare time/space complexity."
        : "Tip: Focus on optimal O(N) / O(log N) solutions and test negative/empty boundary cases right inside the terminal.";

  return {
    primarySheet: {
      slug: primary.slug,
      title: primary.title,
      author: primary.author,
      targetAudience: primary.targetAudience,
      reason,
    },
    secondarySheet: {
      slug: secondary.slug,
      title: secondary.title,
      author: secondary.author,
    },
    starterProblems,
    coachingNote,
  };
}
