"use server";

import { revalidatePath } from "next/cache";
import {
  upsertProblemProgress,
  scheduleProblemRevision,
  completeProblemRevision,
  toggleProblemBookmark,
  type ProgressResult,
} from "@/lib/db/progress";
import type {
  UpdateProgressInput,
  ScheduleRevisionInput,
  CompleteRevisionInput,
} from "@/lib/validations/progress";

function revalidateLearningRoutes() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/problems", "page");
    revalidatePath("/problems/[slug]", "page");
    revalidatePath("/sheets", "page");
    revalidatePath("/sheets/[slug]", "page");
    revalidatePath("/dashboard", "page");
    revalidatePath("/progress", "page");
    revalidatePath("/revision", "page");
  } catch {
    // Graceful handling for non-request contexts (such as unit test runs)
  }
}

export async function updateProgressAction(input: UpdateProgressInput): Promise<ProgressResult> {
  const result = await upsertProblemProgress(input);

  if (result.success) {
    revalidateLearningRoutes();
  }

  return result;
}

export async function scheduleRevisionAction(
  input: ScheduleRevisionInput
): Promise<ProgressResult> {
  const result = await scheduleProblemRevision(input);

  if (result.success) {
    revalidateLearningRoutes();
  }

  return result;
}

export async function completeRevisionAction(
  input: CompleteRevisionInput
): Promise<ProgressResult> {
  const result = await completeProblemRevision(input);

  if (result.success) {
    revalidateLearningRoutes();
  }

  return result;
}

export async function toggleBookmarkAction(
  problemId: string,
  isBookmarked: boolean
): Promise<ProgressResult> {
  const result = await toggleProblemBookmark(problemId, isBookmarked);

  if (result.success) {
    revalidateLearningRoutes();
  }

  return result;
}
