import type { userProblemProgress } from "@/lib/db/schema";
import type { UserProblemProgress } from "@/types/database";

type ProgressRow = typeof userProblemProgress.$inferSelect;

/**
 * Converts a Drizzle `user_problem_progress` row into the canonical snake_case
 * `UserProblemProgress` contract expected across server actions, UI, and tests.
 */
export function toUserProblemProgress(row: ProgressRow): UserProblemProgress {
  return {
    id: row.id,
    user_id: row.userId,
    problem_id: row.problemId,
    solve_status: row.solveStatus,
    is_bookmarked: row.isBookmarked,
    confidence: row.confidence,
    notes: row.notes,
    last_attempted_at: row.lastAttemptedAt ? row.lastAttemptedAt.toISOString() : null,
    first_solved_at: row.firstSolvedAt ? row.firstSolvedAt.toISOString() : null,
    last_solved_at: row.lastSolvedAt ? row.lastSolvedAt.toISOString() : null,
    solve_count: row.solveCount,
    revision_interval_days: row.revisionIntervalDays,
    next_revision_at: row.nextRevisionAt ? row.nextRevisionAt.toISOString() : null,
    revision_count: row.revisionCount,
    last_reviewed_at: row.lastReviewedAt ? row.lastReviewedAt.toISOString() : null,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}
