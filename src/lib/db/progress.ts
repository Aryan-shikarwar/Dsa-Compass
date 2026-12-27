import { and, eq, inArray } from "drizzle-orm";
import { getServerSession } from "@/lib/auth";
import { getDb, userProblemEvents, userProblemProgress } from "@/lib/db";
import { toUserProblemProgress } from "@/lib/db/mappers";
import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";
import {
  updateProgressSchema,
  scheduleRevisionSchema,
  completeRevisionSchema,
  calculateNextRevision,
  type UpdateProgressInput,
  type ScheduleRevisionInput,
  type CompleteRevisionInput,
} from "@/lib/validations/progress";
import type { UserProblemProgress } from "@/types/database";

const CANONICAL_PROBLEM_IDS = new Set(SEED_CANONICAL_PROBLEMS.map((p) => p.id));

function isKnownCanonicalProblem(problemId: string): boolean {
  return CANONICAL_PROBLEM_IDS.has(problemId);
}

function isSolvedStatus(status: string | null | undefined): boolean {
  return status === "solved_independent" || status === "solved_with_hints";
}

export interface ProgressResult {
  success: boolean;
  data?: UserProblemProgress;
  error?: string;
}

/**
 * Fetches the current student's progress for a canonical problem.
 * Returns null if unauthenticated or unrecorded.
 */
export async function getProblemProgress(problemId: string): Promise<UserProblemProgress | null> {
  const db = getDb();
  if (!db) return null;

  const session = await getServerSession();
  const user = session?.user;
  if (!user) return null;

  try {
    const [row] = await db
      .select()
      .from(userProblemProgress)
      .where(
        and(eq(userProblemProgress.userId, user.id), eq(userProblemProgress.problemId, problemId))
      )
      .limit(1);

    return row ? toUserProblemProgress(row) : null;
  } catch {
    return null;
  }
}

/**
 * Batch-fetches progress records for a list of problem IDs to avoid N+1 queries.
 * Returns a Record mapping problem_id -> UserProblemProgress.
 */
export async function getProgressMapForProblems(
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
 * Server-side mutation for upserting student solving progress.
 * Crucially, solving status is decoupled from revision scheduling.
 * Marking a problem solved preserves any existing bookmark, notes, and revision queue.
 */
export async function upsertProblemProgress(
  rawInput: UpdateProgressInput
): Promise<ProgressResult> {
  const validation = updateProgressSchema.safeParse(rawInput);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Invalid progress input",
    };
  }

  const db = getDb();
  if (!db) {
    return {
      success: false,
      error: "Database service not configured in this environment.",
    };
  }

  const session = await getServerSession();
  const user = session?.user;
  if (!user) {
    return {
      success: false,
      error: "Authentication required to update progress.",
    };
  }

  const { problemId, solveStatus, status, isBookmarked, confidence, confidenceRating, notes } =
    validation.data;

  if (!isKnownCanonicalProblem(problemId)) {
    return {
      success: false,
      error: "Unknown canonical problem identifier.",
    };
  }

  const now = new Date();

  const targetSolveStatus = solveStatus !== undefined ? solveStatus : status;
  const targetConfidence: number | null | undefined =
    confidence !== undefined ? confidence : confidenceRating;

  const existing = await getProblemProgress(problemId);

  const finalSolveStatus =
    targetSolveStatus !== undefined ? targetSolveStatus : (existing?.solve_status ?? null);
  const isSolved = isSolvedStatus(targetSolveStatus);
  const wasAlreadySolved = isSolvedStatus(existing?.solve_status);
  // Only increment solveCount when moving from an unsolved state into a solved state.
  // Switching between `solved_independent` and `solved_with_hints` must NOT increment solveCount.
  const isNewlySolved = isSolved && !wasAlreadySolved;
  const solveCount = isNewlySolved
    ? (existing?.solve_count ?? 0) + 1
    : (existing?.solve_count ?? 0);

  let revisionIntervalDays = existing?.revision_interval_days ?? 1;
  let nextRevisionAtDate: Date | null = existing?.next_revision_at
    ? new Date(existing.next_revision_at)
    : null;

  if (isSolved && !existing?.next_revision_at) {
    const revisionCalc = calculateNextRevision(
      existing?.revision_count ?? 0,
      targetConfidence ?? existing?.confidence ?? null
    );
    revisionIntervalDays = revisionCalc.intervalDays;
    nextRevisionAtDate = revisionCalc.nextReviewAt;
  }

  const finalIsBookmarked =
    isBookmarked !== undefined ? isBookmarked : (existing?.is_bookmarked ?? false);
  const finalConfidence =
    targetConfidence !== undefined ? targetConfidence : (existing?.confidence ?? null);
  const finalNotes = notes !== undefined ? notes : (existing?.notes ?? null);
  const finalLastAttemptedAt = targetSolveStatus
    ? now
    : existing?.last_attempted_at
      ? new Date(existing.last_attempted_at)
      : null;
  const finalFirstSolvedAt =
    isSolved && !existing?.first_solved_at
      ? now
      : existing?.first_solved_at
        ? new Date(existing.first_solved_at)
        : null;
  const finalLastSolvedAt = isNewlySolved
    ? now
    : existing?.last_solved_at
      ? new Date(existing.last_solved_at)
      : isSolved
        ? now
        : null;

  // Partial update payload — only touch fields explicitly provided by this mutation
  // so concurrent bookmark / notes / confidence / revision updates do not clobber each other.
  const partialUpdate: Record<string, unknown> = { updatedAt: now };
  if (targetSolveStatus !== undefined) {
    partialUpdate["solveStatus"] = finalSolveStatus;
    partialUpdate["lastAttemptedAt"] = now;
    partialUpdate["solveCount"] = solveCount;
    if (isSolved && !existing?.first_solved_at) {
      partialUpdate["firstSolvedAt"] = now;
    }
    if (isNewlySolved) {
      partialUpdate["lastSolvedAt"] = now;
    }
    if (isSolved && !existing?.next_revision_at) {
      partialUpdate["revisionIntervalDays"] = revisionIntervalDays;
      partialUpdate["nextRevisionAt"] = nextRevisionAtDate;
    }
  }
  if (isBookmarked !== undefined) {
    partialUpdate["isBookmarked"] = isBookmarked;
  }
  if (targetConfidence !== undefined) {
    partialUpdate["confidence"] = targetConfidence;
  }
  if (notes !== undefined) {
    partialUpdate["notes"] = notes;
  }

  try {
    const [upserted] = await db
      .insert(userProblemProgress)
      .values({
        userId: user.id,
        problemId,
        solveStatus: finalSolveStatus,
        isBookmarked: finalIsBookmarked,
        confidence: finalConfidence,
        notes: finalNotes,
        lastAttemptedAt: finalLastAttemptedAt,
        firstSolvedAt: finalFirstSolvedAt,
        lastSolvedAt: finalLastSolvedAt,
        solveCount,
        revisionIntervalDays,
        nextRevisionAt: nextRevisionAtDate,
        revisionCount: existing?.revision_count ?? 0,
        lastReviewedAt: existing?.last_reviewed_at ? new Date(existing.last_reviewed_at) : null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [userProblemProgress.userId, userProblemProgress.problemId],
        set: partialUpdate,
      })
      .returning();

    if (!upserted) {
      return { success: false, error: "Failed to update problem progress." };
    }

    if (targetSolveStatus && targetSolveStatus !== existing?.solve_status) {
      await db.insert(userProblemEvents).values({
        userId: user.id,
        problemId,
        eventType: "solve_status_change",
        previousSolveStatus: existing?.solve_status ?? null,
        newSolveStatus: targetSolveStatus,
        metadata: {
          confidence: finalConfidence,
          solve_count: solveCount,
        },
      });
    }

    return {
      success: true,
      data: toUserProblemProgress(upserted),
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update problem progress.",
    };
  }
}

/**
 * Schedules a revision for a problem without modifying its solving status.
 * This guarantees solve_status is NEVER overwritten when adding or rescheduling reviews.
 */
export async function scheduleProblemRevision(
  rawInput: ScheduleRevisionInput
): Promise<ProgressResult> {
  const validation = scheduleRevisionSchema.safeParse(rawInput);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Invalid revision scheduling input",
    };
  }

  const db = getDb();
  if (!db) {
    return {
      success: false,
      error: "Database service not configured in this environment.",
    };
  }

  const session = await getServerSession();
  const user = session?.user;
  if (!user) {
    return {
      success: false,
      error: "Authentication required to schedule revision.",
    };
  }

  const { problemId, nextRevisionAt, intervalDays, confidence } = validation.data;
  if (!isKnownCanonicalProblem(problemId)) {
    return {
      success: false,
      error: "Unknown canonical problem identifier.",
    };
  }
  const now = new Date();
  const existing = await getProblemProgress(problemId);

  const effectiveConfidence =
    confidence !== undefined ? confidence : (existing?.confidence ?? null);

  let finalNextRevisionAt: Date;
  let finalIntervalDays: number;

  if (nextRevisionAt) {
    finalNextRevisionAt =
      typeof nextRevisionAt === "string" ? new Date(nextRevisionAt) : nextRevisionAt;
    finalIntervalDays = intervalDays ?? existing?.revision_interval_days ?? 1;
  } else if (intervalDays) {
    finalIntervalDays = intervalDays;
    finalNextRevisionAt = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
  } else {
    const calc = calculateNextRevision(existing?.revision_count ?? 0, effectiveConfidence);
    finalNextRevisionAt = calc.nextReviewAt;
    finalIntervalDays = calc.intervalDays;
  }

  try {
    const [upserted] = await db
      .insert(userProblemProgress)
      .values({
        userId: user.id,
        problemId,
        // PRESERVE solve_status: scheduling a revision NEVER overwrites solving state
        solveStatus: existing?.solve_status ?? null,
        isBookmarked: existing?.is_bookmarked ?? false,
        confidence: effectiveConfidence,
        notes: existing?.notes ?? null,
        lastAttemptedAt: existing?.last_attempted_at ? new Date(existing.last_attempted_at) : null,
        firstSolvedAt: existing?.first_solved_at ? new Date(existing.first_solved_at) : null,
        lastSolvedAt: existing?.last_solved_at ? new Date(existing.last_solved_at) : null,
        solveCount: existing?.solve_count ?? 0,
        revisionIntervalDays: finalIntervalDays,
        nextRevisionAt: finalNextRevisionAt,
        revisionCount: existing?.revision_count ?? 0,
        lastReviewedAt: existing?.last_reviewed_at ? new Date(existing.last_reviewed_at) : null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [userProblemProgress.userId, userProblemProgress.problemId],
        set: {
          revisionIntervalDays: finalIntervalDays,
          nextRevisionAt: finalNextRevisionAt,
          ...(confidence !== undefined ? { confidence } : {}),
          updatedAt: now,
        },
      })
      .returning();

    if (!upserted) {
      return { success: false, error: "Failed to schedule problem revision." };
    }

    await db.insert(userProblemEvents).values({
      userId: user.id,
      problemId,
      eventType: "revision_scheduled",
      previousSolveStatus: existing?.solve_status ?? null,
      newSolveStatus: existing?.solve_status ?? null,
      metadata: {
        next_revision_at: finalNextRevisionAt.toISOString(),
        interval_days: finalIntervalDays,
        confidence: effectiveConfidence,
      },
    });

    return {
      success: true,
      data: toUserProblemProgress(upserted),
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to schedule problem revision.",
    };
  }
}

/**
 * Completes a revision review, recording review timestamp and advancing spaced repetition.
 * Preserves the original solve_status and bookmark.
 */
export async function completeProblemRevision(
  rawInput: CompleteRevisionInput
): Promise<ProgressResult> {
  const validation = completeRevisionSchema.safeParse(rawInput);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Invalid completion input",
    };
  }

  const db = getDb();
  if (!db) {
    return {
      success: false,
      error: "Database service not configured in this environment.",
    };
  }

  const session = await getServerSession();
  const user = session?.user;
  if (!user) {
    return {
      success: false,
      error: "Authentication required to complete revision.",
    };
  }

  const { problemId, confidence } = validation.data;
  if (!isKnownCanonicalProblem(problemId)) {
    return {
      success: false,
      error: "Unknown canonical problem identifier.",
    };
  }
  const now = new Date();
  const existing = await getProblemProgress(problemId);

  if (!existing || !existing.next_revision_at) {
    return {
      success: false,
      error: "No revision is currently scheduled for this problem.",
    };
  }

  const dueAt = new Date(existing.next_revision_at);
  if (dueAt.getTime() > now.getTime()) {
    return {
      success: false,
      error: "This revision is not due yet and cannot be completed early.",
    };
  }

  const effectiveConfidence =
    confidence !== undefined ? confidence : (existing.confidence ?? null);
  const newRevisionCount = existing.revision_count + 1;
  const nextRevCalc = calculateNextRevision(newRevisionCount, effectiveConfidence, now);

  try {
    const [upserted] = await db
      .insert(userProblemProgress)
      .values({
        userId: user.id,
        problemId,
        solveStatus: existing?.solve_status ?? null,
        isBookmarked: existing?.is_bookmarked ?? false,
        confidence: effectiveConfidence,
        notes: existing?.notes ?? null,
        lastAttemptedAt: existing?.last_attempted_at ? new Date(existing.last_attempted_at) : null,
        firstSolvedAt: existing?.first_solved_at ? new Date(existing.first_solved_at) : null,
        lastSolvedAt: existing?.last_solved_at ? new Date(existing.last_solved_at) : null,
        solveCount: existing?.solve_count ?? 0,
        revisionIntervalDays: nextRevCalc.intervalDays,
        nextRevisionAt: nextRevCalc.nextReviewAt,
        revisionCount: newRevisionCount,
        lastReviewedAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [userProblemProgress.userId, userProblemProgress.problemId],
        set: {
          revisionIntervalDays: nextRevCalc.intervalDays,
          nextRevisionAt: nextRevCalc.nextReviewAt,
          revisionCount: newRevisionCount,
          lastReviewedAt: now,
          ...(confidence !== undefined ? { confidence } : {}),
          updatedAt: now,
        },
      })
      .returning();

    if (!upserted) {
      return { success: false, error: "Failed to record completed revision." };
    }

    await db.insert(userProblemEvents).values({
      userId: user.id,
      problemId,
      eventType: "revision_completed",
      previousSolveStatus: existing?.solve_status ?? null,
      newSolveStatus: existing?.solve_status ?? null,
      metadata: {
        revision_count: newRevisionCount,
        confidence: effectiveConfidence,
        last_reviewed_at: now.toISOString(),
      },
    });

    return {
      success: true,
      data: toUserProblemProgress(upserted),
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to record completed revision.",
    };
  }
}

/**
 * Toggles a problem bookmark while leaving solve status and revision schedule untouched.
 */
export async function toggleProblemBookmark(
  problemId: string,
  isBookmarked: boolean
): Promise<ProgressResult> {
  const db = getDb();
  if (!db) {
    return {
      success: false,
      error: "Database service not configured in this environment.",
    };
  }

  const session = await getServerSession();
  const user = session?.user;
  if (!user) {
    return {
      success: false,
      error: "Authentication required to bookmark problems.",
    };
  }

  if (!isKnownCanonicalProblem(problemId)) {
    return {
      success: false,
      error: "Unknown canonical problem identifier.",
    };
  }

  const now = new Date();
  const existing = await getProblemProgress(problemId);

  try {
    const [upserted] = await db
      .insert(userProblemProgress)
      .values({
        userId: user.id,
        problemId,
        solveStatus: existing?.solve_status ?? null,
        isBookmarked,
        confidence: existing?.confidence ?? null,
        notes: existing?.notes ?? null,
        lastAttemptedAt: existing?.last_attempted_at ? new Date(existing.last_attempted_at) : null,
        firstSolvedAt: existing?.first_solved_at ? new Date(existing.first_solved_at) : null,
        lastSolvedAt: existing?.last_solved_at ? new Date(existing.last_solved_at) : null,
        solveCount: existing?.solve_count ?? 0,
        revisionIntervalDays: existing?.revision_interval_days ?? 1,
        nextRevisionAt: existing?.next_revision_at ? new Date(existing.next_revision_at) : null,
        revisionCount: existing?.revision_count ?? 0,
        lastReviewedAt: existing?.last_reviewed_at ? new Date(existing.last_reviewed_at) : null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [userProblemProgress.userId, userProblemProgress.problemId],
        set: {
          isBookmarked,
          updatedAt: now,
        },
      })
      .returning();

    if (!upserted) {
      return { success: false, error: "Failed to update bookmark." };
    }

    await db.insert(userProblemEvents).values({
      userId: user.id,
      problemId,
      eventType: "bookmark_toggled",
      previousSolveStatus: existing?.solve_status ?? null,
      newSolveStatus: existing?.solve_status ?? null,
      metadata: {
        is_bookmarked: isBookmarked,
      },
    });

    return {
      success: true,
      data: toUserProblemProgress(upserted),
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update bookmark.",
    };
  }
}
