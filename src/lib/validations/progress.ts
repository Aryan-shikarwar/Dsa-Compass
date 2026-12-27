import { z } from "zod";
import type { SolveStatus } from "@/types/database";

/**
 * Valid problem solving statuses (independent of revision scheduling).
 */
export const solveStatusEnum = z.enum(["attempted", "solved_independent", "solved_with_hints"]);

// Backward compatibility alias
export const progressStatusEnum = solveStatusEnum;

export const updateProgressSchema = z.object({
  problemId: z.string().uuid("Invalid problem identifier"),
  solveStatus: solveStatusEnum.optional(),
  // status accepted as alias for solveStatus
  status: solveStatusEnum.optional(),
  isBookmarked: z.boolean().optional(),
  confidence: z.number().int().min(1).max(5).nullable().optional(),
  // confidenceRating accepted as alias for confidence
  confidenceRating: z.number().int().min(1).max(5).nullable().optional(),
  notes: z.string().max(5000, "Notes cannot exceed 5000 characters").nullable().optional(),
});

export type UpdateProgressInput = z.infer<typeof updateProgressSchema>;

/**
 * Standard Spaced Repetition interval steps in days.
 * Single source of truth shared across validation, algorithm, and UI.
 */
export const REVISION_INTERVALS_DAYS = [1, 3, 7, 21, 60] as const;
export type RevisionIntervalDays = (typeof REVISION_INTERVALS_DAYS)[number];

const MAX_CUSTOM_REVISION_DAYS = 365;

export const scheduleRevisionSchema = z.object({
  problemId: z.string().uuid("Invalid problem identifier"),
  nextRevisionAt: z
    .union([z.string().datetime(), z.date()])
    .optional()
    .refine((val) => {
      if (val === undefined) return true;
      const d = typeof val === "string" ? new Date(val) : val;
      if (Number.isNaN(d.getTime())) return false;
      const now = Date.now();
      return d.getTime() >= now - 60_000 && d.getTime() <= now + MAX_CUSTOM_REVISION_DAYS * 86_400_000;
    }, `Revision date must be between now and ${MAX_CUSTOM_REVISION_DAYS} days in the future`),
  intervalDays: z
    .number()
    .int()
    .refine(
      (n) => (REVISION_INTERVALS_DAYS as readonly number[]).includes(n),
      `Interval must be one of: ${REVISION_INTERVALS_DAYS.join(", ")} days`
    )
    .optional(),
  confidence: z.number().int().min(1).max(5).nullable().optional(),
});

export type ScheduleRevisionInput = z.infer<typeof scheduleRevisionSchema>;

export const completeRevisionSchema = z.object({
  problemId: z.string().uuid("Invalid problem identifier"),
  confidence: z.number().int().min(1).max(5).nullable().optional(),
});

export type CompleteRevisionInput = z.infer<typeof completeRevisionSchema>;

/**
 * Adaptive Spaced Repetition 2.0 review quality ratings.
 * Supports canonical SM-2 labels (`again`, `hard`, `good`, `easy`) as well as
 * backward-compatible aliases (`forgot`, `difficult`, `moderate`).
 */
export const reviewQualityEnum = z.enum([
  "again",
  "hard",
  "good",
  "easy",
  "forgot",
  "difficult",
  "moderate",
]);
export type ReviewQuality = z.infer<typeof reviewQualityEnum>;

export type CanonicalRecallRating = "again" | "hard" | "good" | "easy";

function normalizeRecallRating(quality: ReviewQuality): CanonicalRecallRating {
  if (quality === "forgot") return "again";
  if (quality === "difficult") return "hard";
  if (quality === "moderate") return "good";
  return quality;
}

/**
 * Computes the next spaced-repetition interval (from canonical [1, 3, 7, 21, 60] days)
 * using an SM-2-aligned recall algorithm with bounded ease factor [1.3, 2.8]
 * and explicit overdue handling. Always returns a UTC Date and scheduling reason.
 */
export function calculateAdaptiveRevision(
  currentRevisionCount: number,
  quality: ReviewQuality,
  baseDate: Date = new Date(),
  options?: { easeFactor?: number; daysOverdue?: number }
): {
  intervalDays: RevisionIntervalDays;
  nextReviewAt: Date;
  easeFactor: number;
  rating: CanonicalRecallRating;
  reason: string;
} {
  const rating = normalizeRecallRating(quality);
  const maxIdx = REVISION_INTERVALS_DAYS.length - 1;
  const safeCount = Math.max(0, Math.floor(currentRevisionCount));
  const priorEase = Math.max(1.3, Math.min(2.8, options?.easeFactor ?? 2.5));
  const overdueDays = Math.max(0, Math.floor(options?.daysOverdue ?? 0));

  let nextIdx: number;
  let nextEase: number;
  let reason: string;

  if (rating === "again") {
    nextIdx = 0;
    nextEase = Math.max(1.3, Number((priorEase - 0.2).toFixed(2)));
    reason = "Reset to 1 day after recall lapse (Again); ease factor lowered.";
  } else if (rating === "hard") {
    nextIdx = Math.max(0, Math.min(safeCount > 0 ? safeCount - 1 : 0, maxIdx));
    nextEase = Math.max(1.3, Number((priorEase - 0.15).toFixed(2)));
    reason =
      overdueDays > 0
        ? `Held at a shorter interval after ${overdueDays}d overdue Hard review.`
        : "Held at a shorter interval to reinforce weak recall (Hard).";
  } else if (rating === "good") {
    nextIdx = Math.min(safeCount, maxIdx);
    nextEase = priorEase;
    reason =
      overdueDays >= 7
        ? `Kept steady along the schedule after ${overdueDays}d overdue Good review.`
        : "Advanced along the standard [1, 3, 7, 21, 60]d schedule (Good).";
  } else {
    // Easy: advance one extra stage when ease >= 2.3 and not heavily overdue
    const bonus = priorEase >= 2.3 && overdueDays < 14 ? 1 : 0;
    nextIdx = Math.min(safeCount + bonus, maxIdx);
    nextEase = Math.min(2.8, Number((priorEase + 0.15).toFixed(2)));
    reason =
      bonus > 0
        ? "Boosted one stage ahead because recall felt effortless (Easy)."
        : "Advanced one stage with increased ease factor after Easy recall.";
  }

  const intervalDays = REVISION_INTERVALS_DAYS[nextIdx] ?? 1;
  const nextReviewAt = new Date(baseDate.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  return { intervalDays, nextReviewAt, easeFactor: nextEase, rating, reason };
}

/**
 * Calculates the next review date and interval based on spaced repetition progression.
 */
export function calculateNextRevision(
  currentRevisionCount: number,
  confidence: number | null = null,
  baseDate: Date = new Date()
): { intervalDays: number; nextReviewAt: Date } {
  // If confidence is low (1 or 2), reset to 1-day consolidation interval
  if (confidence !== null && confidence <= 2) {
    const nextReviewAt = new Date(baseDate.getTime() + 1 * 24 * 60 * 60 * 1000);
    return { intervalDays: 1, nextReviewAt };
  }

  const safeIndex = Math.min(currentRevisionCount, REVISION_INTERVALS_DAYS.length - 1);
  const intervalDays = REVISION_INTERVALS_DAYS[safeIndex] ?? 1;

  const nextReviewAt = new Date(baseDate.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  return { intervalDays, nextReviewAt };
}

/**
 * Validates solve status transitions to ensure solving history integrity.
 */
export function isValidSolveStatusTransition(
  currentStatus: SolveStatus | null,
  targetStatus: SolveStatus
): boolean {
  if (currentStatus === targetStatus) {
    return true;
  }
  return solveStatusEnum.safeParse(targetStatus).success;
}

// Backward compatibility alias
export const isValidProgressTransition = isValidSolveStatusTransition;
