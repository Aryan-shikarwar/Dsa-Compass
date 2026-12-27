import { and, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { getServerSession } from "@/lib/auth";
import { getDb, userProblemProgress } from "@/lib/db";
import { toUserProblemProgress } from "@/lib/db/mappers";
import {
  SEED_SHEETS,
  SEED_CANONICAL_PROBLEMS,
  getSeedSheetProblemMappings,
  getProblemSheetMemberships,
} from "@/lib/data/seed-catalog";
import {
  getRoadmapManifestById,
  type RoadmapCoverageStatus,
} from "@/lib/data/roadmap-manifest";
import type {
  ProblemDifficulty,
  PlatformType,
  SolveStatus,
  UserProblemProgress,
} from "@/types/database";

export interface SheetSummary {
  id: string;
  slug: string;
  title: string;
  author: string;
  creatorId: string;
  creatorName: string;
  creatorTagline: string;
  targetAudience: string;
  youtubeChannelUrl: string | null;
  description: string | null;
  source_url: string | null;
  is_official: boolean;
  topics: string[];
  totalProblems: number;
  includedProblemCount: number;
  expectedSourceCount: number;
  coverageStatus: RoadmapCoverageStatus;
  sourceVersion: string;
  sourceCheckedAt: string;
  solvedCount: number;
  completionPercentage: number;
  verificationNote: string;
  isDatabaseConnected: boolean;
}

export interface SheetProblemItem {
  problemId: string;
  slug: string;
  title: string;
  difficulty: ProblemDifficulty;
  topic: string;
  subtopic: string | null;
  platform: PlatformType;
  externalUrl: string;
  sectionName: string;
  sortOrder: number;
  notesAnnotation: string | null;
  solveStatus: SolveStatus | null;
  isBookmarked: boolean;
  confidence: number | null;
  nextRevisionAt: string | null;
  hasInAppRunner: boolean;
  hasVerifiedHints: boolean;
  hasEdgeCaseGuide: boolean;
  hasVideoLink: boolean;
}

export interface SheetDetail extends SheetSummary {
  problems: SheetProblemItem[];
  sections: string[];
  remainingCount: number;
}

export interface ProblemSummary {
  id: string;
  slug: string;
  title: string;
  difficulty: ProblemDifficulty;
  topic: string;
  subtopic: string | null;
  platform: PlatformType;
  externalUrl: string;
  sheetsCount: number;
  sheets: Array<{ slug: string; title: string; sectionName: string }>;
  solveStatus: SolveStatus | null;
  isBookmarked: boolean;
  confidence: number | null;
  nextRevisionAt: string | null;
  hasInAppRunner: boolean;
  hasVerifiedHints: boolean;
  hasEdgeCaseGuide: boolean;
  hasVideoLink: boolean;
}

export interface ProblemDetail {
  id: string;
  slug: string;
  title: string;
  difficulty: ProblemDifficulty;
  topic: string;
  subtopic: string | null;
  platform: PlatformType;
  externalUrl: string;
  sheets: Array<{ slug: string; title: string; sectionName: string; sortOrder: number }>;
  solveStatus: SolveStatus | null;
  isBookmarked: boolean;
  confidence: number | null;
  notes: string | null;
  nextRevisionAt: string | null;
  revisionCount: number;
  lastReviewedAt: string | null;
  lastAttemptedAt: string | null;
  lastSolvedAt: string | null;
  solveCount: number;
  previousProblem: { slug: string; title: string } | null;
  nextProblem: { slug: string; title: string } | null;
  activeSheetContext?: { slug: string; title: string; creatorId: string } | null;
  hasInAppRunner: boolean;
  hasVisibleTests: boolean;
  hasHiddenJudgeTests: boolean;
  hasVerifiedHints: boolean;
  hasEdgeCaseGuide: boolean;
  hasVideoLink: boolean;
  isDatabaseConnected: boolean;
}

/**
 * Helper to fetch progress map for current user.
 */
async function getUserProgressMap(
  problemIds: string[]
): Promise<Record<string, UserProblemProgress>> {
  if (problemIds.length === 0) return {};
  const db = getDb();
  if (!db) return {};

  const session = await getServerSession();
  const user = session?.user;
  if (!user) return {};

  try {
    const rows = await db
      .select()
      .from(userProblemProgress)
      .where(
        and(
          eq(userProblemProgress.userId, user.id),
          inArray(userProblemProgress.problemId, problemIds)
        )
      );

    const map: Record<string, UserProblemProgress> = {};
    for (const row of rows) {
      map[row.problemId] = toUserProblemProgress(row);
    }
    return map;
  } catch {
    return {};
  }
}

/**
 * Retrieves all curated DSA sheets with real user-specific completion calculations.
 */
export async function getSheets(): Promise<SheetSummary[]> {
  const db = getDb();
  const isDbAvailable = db !== null;

  // Collect all problem IDs to batch progress check
  const allProblemIds = SEED_CANONICAL_PROBLEMS.map((p) => p.id);
  const progressMap = await getUserProgressMap(allProblemIds);

  const mappings = getSeedSheetProblemMappings();

  return SEED_SHEETS.map((sheet) => {
    const manifest = getRoadmapManifestById(sheet.slug);
    const sheetMappings = mappings.filter((m) => m.sheet_id === sheet.id);
    const problemIdsInSheet = manifest ? manifest.problem_ids : sheetMappings.map((m) => m.problem_id);
    const totalProblems = problemIdsInSheet.length;
    const expectedSourceCount = manifest?.expected_source_count ?? sheet.totalTargetCount;
    const coverageStatus: RoadmapCoverageStatus = manifest?.coverage_status ?? "UNVERIFIED";

    let solvedCount = 0;
    for (const pid of problemIdsInSheet) {
      const prog = progressMap[pid];
      if (
        prog &&
        (prog.solve_status === "solved_independent" || prog.solve_status === "solved_with_hints")
      ) {
        solvedCount++;
      }
    }

    const completionPercentage =
      totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0;

    return {
      id: sheet.id,
      slug: sheet.slug,
      title: sheet.title,
      author: sheet.author,
      creatorId: sheet.creatorId,
      creatorName: sheet.creatorName,
      creatorTagline: sheet.creatorTagline,
      targetAudience: sheet.targetAudience,
      youtubeChannelUrl: sheet.youtubeChannelUrl,
      description: sheet.description,
      source_url: sheet.source_url,
      is_official: manifest?.is_official_list ?? sheet.is_official,
      topics: sheet.topics,
      totalProblems,
      includedProblemCount: totalProblems,
      expectedSourceCount,
      coverageStatus,
      sourceVersion: manifest?.source_version ?? "unversioned",
      sourceCheckedAt: manifest?.source_checked_at ?? "",
      solvedCount,
      completionPercentage,
      verificationNote: manifest?.notes ?? sheet.verificationNote,
      isDatabaseConnected: isDbAvailable,
    };
  });
}

/**
 * Retrieves a single sheet by slug with its ordered problem list, sections, and progress.
 */
export async function getSheetBySlug(slug: string): Promise<SheetDetail | null> {
  const db = getDb();
  const isDbAvailable = db !== null;

  const sheet = SEED_SHEETS.find((s) => s.slug === slug);
  if (!sheet) return null;

  const mappings = getSeedSheetProblemMappings().filter((m) => m.sheet_id === sheet.id);
  // Sort ordered by sort_order
  mappings.sort((a, b) => a.sort_order - b.sort_order);

  const problemIds = mappings.map((m) => m.problem_id);
  const progressMap = await getUserProgressMap(problemIds);

  const problemLookup = new Map(SEED_CANONICAL_PROBLEMS.map((p) => [p.id, p]));

  let solvedCount = 0;
  const sectionsSet = new Set<string>();

  const problems: SheetProblemItem[] = [];

  for (const m of mappings) {
    sectionsSet.add(m.section_name);
    const prob = problemLookup.get(m.problem_id);
    if (!prob) continue;

    const prog = progressMap[prob.id];
    const isSolved =
      prog?.solve_status === "solved_independent" || prog?.solve_status === "solved_with_hints";
    if (isSolved) {
      solvedCount++;
    }

    problems.push({
      problemId: prob.id,
      slug: prob.slug,
      title: prob.title,
      difficulty: prob.difficulty,
      topic: prob.topic,
      subtopic: prob.subtopic,
      platform: prob.platform,
      externalUrl: prob.external_url,
      sectionName: m.section_name,
      sortOrder: m.sort_order,
      notesAnnotation: m.notes_annotation,
      solveStatus: prog?.solve_status ?? null,
      isBookmarked: prog?.is_bookmarked ?? false,
      confidence: prog?.confidence ?? null,
      nextRevisionAt: prog?.next_revision_at ?? null,
      hasInAppRunner: Boolean(prob.hasInAppRunner),
      hasVerifiedHints: Boolean(prob.hasVerifiedHints),
      hasEdgeCaseGuide: Boolean(prob.hasEdgeCaseGuide),
      hasVideoLink: Boolean(prob.hasVideoLink),
    });
  }

  const manifest = getRoadmapManifestById(sheet.slug);
  const totalProblems = problems.length;
  const expectedSourceCount = manifest?.expected_source_count ?? sheet.totalTargetCount;
  const coverageStatus: RoadmapCoverageStatus = manifest?.coverage_status ?? "UNVERIFIED";
  const remainingCount = Math.max(0, totalProblems - solvedCount);
  const completionPercentage =
    totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0;

  return {
    id: sheet.id,
    slug: sheet.slug,
    title: sheet.title,
    author: sheet.author,
    creatorId: sheet.creatorId,
    creatorName: sheet.creatorName,
    creatorTagline: sheet.creatorTagline,
    targetAudience: sheet.targetAudience,
    youtubeChannelUrl: sheet.youtubeChannelUrl,
    description: sheet.description,
    source_url: sheet.source_url,
    is_official: manifest?.is_official_list ?? sheet.is_official,
    topics: sheet.topics,
    totalProblems,
    includedProblemCount: totalProblems,
    expectedSourceCount,
    coverageStatus,
    sourceVersion: manifest?.source_version ?? "unversioned",
    sourceCheckedAt: manifest?.source_checked_at ?? "",
    solvedCount,
    remainingCount,
    completionPercentage,
    verificationNote: manifest?.notes ?? sheet.verificationNote,
    isDatabaseConnected: isDbAvailable,
    sections: Array.from(sectionsSet),
    problems,
  };
}

/**
 * Retrieves canonical problems matching optional search, difficulty, and topic filters.
 */
export async function getProblems(params?: {
  search?: string;
  difficulty?: string;
  topic?: string;
}): Promise<ProblemSummary[]> {
  const allProblemIds = SEED_CANONICAL_PROBLEMS.map((p) => p.id);
  const progressMap = await getUserProgressMap(allProblemIds);

  const searchLower = params?.search?.trim().toLowerCase() ?? "";
  const difficultyFilter = params?.difficulty?.trim().toLowerCase() ?? "";
  const topicFilter = params?.topic?.trim().toLowerCase() ?? "";

  const results: ProblemSummary[] = [];

  for (const prob of SEED_CANONICAL_PROBLEMS) {
    // Filter by difficulty
    if (difficultyFilter && difficultyFilter !== "all" && prob.difficulty !== difficultyFilter) {
      continue;
    }

    // Filter by topic
    if (topicFilter && topicFilter !== "all" && prob.topic.toLowerCase() !== topicFilter) {
      continue;
    }

    // Filter by search text (title, topic, subtopic)
    if (searchLower) {
      const matchTitle = prob.title.toLowerCase().includes(searchLower);
      const matchTopic = prob.topic.toLowerCase().includes(searchLower);
      const matchSubtopic = prob.subtopic?.toLowerCase().includes(searchLower);
      if (!matchTitle && !matchTopic && !matchSubtopic) {
        continue;
      }
    }

    const prog = progressMap[prob.id];
    const sheets = getProblemSheetMemberships(prob.id).map((m) => ({
      slug: m.sheetSlug,
      title: m.sheetTitle,
      sectionName: m.sectionName,
    }));

    results.push({
      id: prob.id,
      slug: prob.slug,
      title: prob.title,
      difficulty: prob.difficulty,
      topic: prob.topic,
      subtopic: prob.subtopic,
      platform: prob.platform,
      externalUrl: prob.external_url,
      sheetsCount: sheets.length,
      sheets,
      solveStatus: prog?.solve_status ?? null,
      isBookmarked: prog?.is_bookmarked ?? false,
      confidence: prog?.confidence ?? null,
      nextRevisionAt: prog?.next_revision_at ?? null,
      hasInAppRunner: Boolean(prob.hasInAppRunner),
      hasVerifiedHints: Boolean(prob.hasVerifiedHints),
      hasEdgeCaseGuide: Boolean(prob.hasEdgeCaseGuide),
      hasVideoLink: Boolean(prob.hasVideoLink),
    });
  }

  return results;
}

/**
 * Retrieves a canonical problem by slug with its multi-sheet memberships and sequential navigation.
 */
export async function getProblemBySlug(
  slug: string,
  sheetContextSlug?: string
): Promise<ProblemDetail | null> {
  const db = getDb();
  const isDbAvailable = db !== null;

  const probIndex = SEED_CANONICAL_PROBLEMS.findIndex((p) => p.slug === slug);
  if (probIndex === -1) return null;

  const prob = SEED_CANONICAL_PROBLEMS[probIndex]!;
  const progressMap = await getUserProgressMap([prob.id]);
  const prog = progressMap[prob.id];

  const sheets = getProblemSheetMemberships(prob.id).map((m) => ({
    slug: m.sheetSlug,
    title: m.sheetTitle,
    sectionName: m.sectionName,
    sortOrder: m.sortOrder,
  }));

  // Determine previous and next problem navigation
  let previousProblem: { slug: string; title: string } | null = null;
  let nextProblem: { slug: string; title: string } | null = null;
  let activeSheetContext: { slug: string; title: string; creatorId: string } | null = null;

  if (sheetContextSlug) {
    const sheet = SEED_SHEETS.find((s) => s.slug === sheetContextSlug);
    if (sheet) {
      activeSheetContext = { slug: sheet.slug, title: sheet.title, creatorId: sheet.creatorId };
      const mappings = getSeedSheetProblemMappings()
        .filter((m) => m.sheet_id === sheet.id)
        .sort((a, b) => a.sort_order - b.sort_order);

      const currentIndexInSheet = mappings.findIndex((m) => m.problem_id === prob.id);
      if (currentIndexInSheet > 0) {
        const prevMapping = mappings[currentIndexInSheet - 1]!;
        const prevProb = SEED_CANONICAL_PROBLEMS.find((p) => p.id === prevMapping.problem_id);
        if (prevProb) previousProblem = { slug: prevProb.slug, title: prevProb.title };
      }
      if (currentIndexInSheet >= 0 && currentIndexInSheet < mappings.length - 1) {
        const nextMapping = mappings[currentIndexInSheet + 1]!;
        const nextProb = SEED_CANONICAL_PROBLEMS.find((p) => p.id === nextMapping.problem_id);
        if (nextProb) nextProblem = { slug: nextProb.slug, title: nextProb.title };
      }
    }
  }

  // Fallback to canonical order if no sheet context
  if (!activeSheetContext) {
    if (probIndex > 0) {
      const prev = SEED_CANONICAL_PROBLEMS[probIndex - 1]!;
      previousProblem = { slug: prev.slug, title: prev.title };
    }
    if (probIndex < SEED_CANONICAL_PROBLEMS.length - 1) {
      const next = SEED_CANONICAL_PROBLEMS[probIndex + 1]!;
      nextProblem = { slug: next.slug, title: next.title };
    }
  }

  return {
    id: prob.id,
    slug: prob.slug,
    title: prob.title,
    difficulty: prob.difficulty,
    topic: prob.topic,
    subtopic: prob.subtopic,
    platform: prob.platform,
    externalUrl: prob.external_url,
    sheets,
    solveStatus: prog?.solve_status ?? null,
    isBookmarked: prog?.is_bookmarked ?? false,
    confidence: prog?.confidence ?? null,
    notes: prog?.notes ?? null,
    nextRevisionAt: prog?.next_revision_at ?? null,
    revisionCount: prog?.revision_count ?? 0,
    lastReviewedAt: prog?.last_reviewed_at ?? null,
    lastAttemptedAt: prog?.last_attempted_at ?? null,
    lastSolvedAt: prog?.last_solved_at ?? null,
    solveCount: prog?.solve_count ?? 0,
    previousProblem,
    nextProblem,
    activeSheetContext,
    hasInAppRunner: Boolean(prob.hasInAppRunner),
    hasVisibleTests: Boolean(prob.hasVisibleTests),
    hasHiddenJudgeTests: Boolean(prob.hasHiddenJudgeTests),
    hasVerifiedHints: Boolean(prob.hasVerifiedHints),
    hasEdgeCaseGuide: Boolean(prob.hasEdgeCaseGuide),
    hasVideoLink: Boolean(prob.hasVideoLink),
    isDatabaseConnected: isDbAvailable,
  };
}

/**
 * Fetches the student's most recently attempted or solved problem to support "Resume Preparation".
 */
export async function getRecentProgressProblem(): Promise<{
  problem: ProblemSummary;
  progress: UserProblemProgress;
} | null> {
  const db = getDb();
  if (!db) return null;

  const session = await getServerSession();
  const user = session?.user;
  if (!user) return null;

  let rowData: UserProblemProgress | null = null;
  try {
    const [row] = await db
      .select()
      .from(userProblemProgress)
      .where(eq(userProblemProgress.userId, user.id))
      .orderBy(desc(userProblemProgress.updatedAt))
      .limit(1);

    if (row) {
      rowData = toUserProblemProgress(row);
    }
  } catch {
    return null;
  }

  if (!rowData) return null;

  const prob = SEED_CANONICAL_PROBLEMS.find((p) => p.id === rowData.problem_id);
  if (!prob) return null;

  const sheets = getProblemSheetMemberships(prob.id).map((m) => ({
    slug: m.sheetSlug,
    title: m.sheetTitle,
    sectionName: m.sectionName,
  }));

  return {
    problem: {
      id: prob.id,
      slug: prob.slug,
      title: prob.title,
      difficulty: prob.difficulty,
      topic: prob.topic,
      subtopic: prob.subtopic,
      platform: prob.platform,
      externalUrl: prob.external_url,
      sheetsCount: sheets.length,
      sheets,
      solveStatus: rowData.solve_status,
      isBookmarked: rowData.is_bookmarked,
      confidence: rowData.confidence,
      nextRevisionAt: rowData.next_revision_at,
      hasInAppRunner: Boolean(prob.hasInAppRunner),
      hasVerifiedHints: Boolean(prob.hasVerifiedHints),
      hasEdgeCaseGuide: Boolean(prob.hasEdgeCaseGuide),
      hasVideoLink: Boolean(prob.hasVideoLink),
    },
    progress: rowData,
  };
}

export interface StudentOverviewMetrics {
  totalSolved: number;
  totalAttempted: number;
  totalBookmarked: number;
  revisionDueCount: number;
  isDatabaseConnected: boolean;
}

export interface RevisionQueueItem {
  problemId: string;
  problemSlug: string;
  problemTitle: string;
  difficulty: ProblemDifficulty;
  topic: string;
  solveStatus: SolveStatus | null;
  confidence: number | null;
  revisionCount: number;
  nextRevisionAt: string;
  isDue: boolean;
  intervalDays: number;
  lastReviewedAt: string | null;
}

export interface TopicMasteryItem {
  topic: string;
  solvedCount: number;
  totalCount: number;
  percentage: number;
}

/**
 * Retrieves aggregate student progress metrics for the authenticated user.
 */
export async function getStudentOverviewMetrics(): Promise<StudentOverviewMetrics> {
  const db = getDb();
  const isDbAvailable = db !== null;

  if (!db) {
    return {
      totalSolved: 0,
      totalAttempted: 0,
      totalBookmarked: 0,
      revisionDueCount: 0,
      isDatabaseConnected: false,
    };
  }

  const session = await getServerSession();
  const user = session?.user;

  if (!user) {
    return {
      totalSolved: 0,
      totalAttempted: 0,
      totalBookmarked: 0,
      revisionDueCount: 0,
      isDatabaseConnected: isDbAvailable,
    };
  }

  const rows = await db
    .select({
      solveStatus: userProblemProgress.solveStatus,
      isBookmarked: userProblemProgress.isBookmarked,
      nextRevisionAt: userProblemProgress.nextRevisionAt,
    })
    .from(userProblemProgress)
    .where(eq(userProblemProgress.userId, user.id))
    .catch(() => null);

  if (!rows) {
    return {
      totalSolved: 0,
      totalAttempted: 0,
      totalBookmarked: 0,
      revisionDueCount: 0,
      isDatabaseConnected: isDbAvailable,
    };
  }

  let totalSolved = 0;
  let totalAttempted = 0;
  let totalBookmarked = 0;
  let revisionDueCount = 0;
  const now = new Date();

  for (const row of rows) {
    if (row.solveStatus === "solved_independent" || row.solveStatus === "solved_with_hints") {
      totalSolved++;
    } else if (row.solveStatus === "attempted") {
      totalAttempted++;
    }
    if (row.isBookmarked) {
      totalBookmarked++;
    }
    if (row.nextRevisionAt && row.nextRevisionAt <= now) {
      revisionDueCount++;
    }
  }

  return {
    totalSolved,
    totalAttempted,
    totalBookmarked,
    revisionDueCount,
    isDatabaseConnected: isDbAvailable,
  };
}

/**
 * Retrieves the scheduled revision queue for the authenticated student.
 */
export async function getRevisionQueue(): Promise<RevisionQueueItem[]> {
  const db = getDb();
  if (!db) return [];

  const session = await getServerSession();
  const user = session?.user;
  if (!user) return [];

  const rows = await db
    .select()
    .from(userProblemProgress)
    .where(
      and(eq(userProblemProgress.userId, user.id), isNotNull(userProblemProgress.nextRevisionAt))
    )
    .catch(() => []);

  if (rows.length === 0) return [];

  const problemLookup = new Map(SEED_CANONICAL_PROBLEMS.map((p) => [p.id, p]));
  const now = new Date();
  const queue: RevisionQueueItem[] = [];

  for (const row of rows) {
    if (!row.nextRevisionAt) continue;
    const prob = problemLookup.get(row.problemId);
    if (!prob) continue;

    const isDue = row.nextRevisionAt <= now;

    queue.push({
      problemId: prob.id,
      problemSlug: prob.slug,
      problemTitle: prob.title,
      difficulty: prob.difficulty,
      topic: prob.topic,
      solveStatus: row.solveStatus,
      confidence: row.confidence,
      revisionCount: row.revisionCount,
      nextRevisionAt: row.nextRevisionAt.toISOString(),
      isDue,
      intervalDays: row.revisionIntervalDays,
      lastReviewedAt: row.lastReviewedAt ? row.lastReviewedAt.toISOString() : null,
    });
  }

  queue.sort((a, b) => {
    if (a.isDue !== b.isDue) {
      return a.isDue ? -1 : 1;
    }
    return new Date(a.nextRevisionAt).getTime() - new Date(b.nextRevisionAt).getTime();
  });

  return queue;
}

/**
 * Retrieves topic mastery breakdown calculated across all canonical problems.
 */
export async function getTopicMastery(): Promise<TopicMasteryItem[]> {
  const topicCounts = new Map<string, number>();
  for (const prob of SEED_CANONICAL_PROBLEMS) {
    topicCounts.set(prob.topic, (topicCounts.get(prob.topic) ?? 0) + 1);
  }

  const allProblemIds = SEED_CANONICAL_PROBLEMS.map((p) => p.id);
  const progressMap = await getUserProgressMap(allProblemIds);

  const topicSolved = new Map<string, number>();
  for (const prob of SEED_CANONICAL_PROBLEMS) {
    const prog = progressMap[prob.id];
    if (
      prog &&
      (prog.solve_status === "solved_independent" || prog.solve_status === "solved_with_hints")
    ) {
      topicSolved.set(prob.topic, (topicSolved.get(prob.topic) ?? 0) + 1);
    }
  }

  const result: TopicMasteryItem[] = [];
  for (const [topic, totalCount] of topicCounts.entries()) {
    const solvedCount = topicSolved.get(topic) ?? 0;
    const percentage = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;
    result.push({
      topic,
      solvedCount,
      totalCount,
      percentage,
    });
  }

  result.sort((a, b) => b.totalCount - a.totalCount);

  return result;
}
