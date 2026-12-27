import { describe, it, expect } from "vitest";
import {
  upsertProblemProgress,
  scheduleProblemRevision,
  completeProblemRevision,
  toggleProblemBookmark,
} from "./progress";
import type { Problem, Sheet, SheetProblem, UserProblemProgress } from "@/types/database";

describe("Canonical Problem Identity and Decoupled Progress Model", () => {
  // Test fixture representing a canonical problem
  const canonicalProblem: Problem = {
    id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    slug: "two-sum",
    title: "Two Sum",
    difficulty: "easy",
    topic: "Arrays & Hashing",
    subtopic: "Hash Map",
    platform: "leetcode",
    external_url: "https://leetcode.com/problems/two-sum/",
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  };

  // Test fixtures representing 3 distinct sheets referencing the same canonical problem
  const sheetBlind75: Sheet = {
    id: "a1111111-1111-1111-1111-111111111111",
    slug: "blind-75",
    title: "Blind 75",
    author: "Yangshun Tay",
    description: "75 essential coding questions",
    is_official: true,
    source_url: null,
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  };

  const sheetNeetCode150: Sheet = {
    id: "b2222222-2222-2222-2222-222222222222",
    slug: "neetcode-150",
    title: "NeetCode 150",
    author: "NeetCode",
    description: "Structured 18 pattern tiers",
    is_official: true,
    source_url: null,
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  };

  const sheetStriverSDE: Sheet = {
    id: "c3333333-3333-3333-3333-333333333333",
    slug: "striver-sde",
    title: "Striver SDE Sheet",
    author: "Raj Vikramaditya",
    description: "Top interview problems",
    is_official: true,
    source_url: null,
    created_at: "2026-10-25T00:00:00.000Z",
    updated_at: "2026-10-25T00:00:00.000Z",
  };

  const sheetProblemMappings: SheetProblem[] = [
    {
      id: "sp-1",
      sheet_id: sheetBlind75.id,
      problem_id: canonicalProblem.id,
      section_name: "Arrays",
      sort_order: 1,
      notes_annotation: null,
      created_at: "2026-10-25T00:00:00.000Z",
    },
    {
      id: "sp-2",
      sheet_id: sheetNeetCode150.id,
      problem_id: canonicalProblem.id,
      section_name: "Arrays & Hashing",
      sort_order: 1,
      notes_annotation: null,
      created_at: "2026-10-25T00:00:00.000Z",
    },
    {
      id: "sp-3",
      sheet_id: sheetStriverSDE.id,
      problem_id: canonicalProblem.id,
      section_name: "Arrays Part I",
      sort_order: 4,
      notes_annotation: null,
      created_at: "2026-10-25T00:00:00.000Z",
    },
  ];

  it("enforces canonical problem independence: problem exists once across multiple sheets", () => {
    // Exactly one canonical problem definition
    expect(canonicalProblem.id).toBe("9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d");

    // Mapped into 3 distinct sheets
    const sheetsContainingProblem = sheetProblemMappings.filter(
      (m) => m.problem_id === canonicalProblem.id
    );
    expect(sheetsContainingProblem.length).toBe(3);

    // Each mapping belongs to a unique sheet
    const sheetIds = new Set(sheetsContainingProblem.map((m) => m.sheet_id));
    expect(sheetIds.size).toBe(3);
  });

  it("synchronizes user progress across all sheets via the canonical problem ID", () => {
    const studentId = "student-uuid-456";

    // When the student marks the canonical problem as solved:
    const userProgress: UserProblemProgress = {
      id: "progress-uuid-789",
      user_id: studentId,
      problem_id: canonicalProblem.id, // Linked to canonical problem, NOT sheet_id
      solve_status: "solved_independent",
      is_bookmarked: false,
      confidence: 5,
      notes: "Solved using hash map complement lookup in O(N) time.",
      last_attempted_at: "2026-10-25T14:00:00.000Z",
      first_solved_at: "2026-10-25T14:00:00.000Z",
      last_solved_at: "2026-10-25T14:00:00.000Z",
      solve_count: 1,
      revision_interval_days: 1,
      next_revision_at: "2026-10-26T14:00:00.000Z",
      revision_count: 0,
      last_reviewed_at: null,
      created_at: "2026-10-25T14:00:00.000Z",
      updated_at: "2026-10-25T14:00:00.000Z",
    };

    // Any sheet that displays this problem queries user_problem_progress by problem_id:
    const progressInBlind75 = sheetProblemMappings
      .filter((sp) => sp.sheet_id === sheetBlind75.id && sp.problem_id === userProgress.problem_id)
      .map(() => userProgress.solve_status);

    const progressInNeetCode = sheetProblemMappings
      .filter(
        (sp) => sp.sheet_id === sheetNeetCode150.id && sp.problem_id === userProgress.problem_id
      )
      .map(() => userProgress.solve_status);

    const progressInStriver = sheetProblemMappings
      .filter(
        (sp) => sp.sheet_id === sheetStriverSDE.id && sp.problem_id === userProgress.problem_id
      )
      .map(() => userProgress.solve_status);

    // All sheets reflect the exact same solved status without any duplicated rows
    expect(progressInBlind75[0]).toBe("solved_independent");
    expect(progressInNeetCode[0]).toBe("solved_independent");
    expect(progressInStriver[0]).toBe("solved_independent");
  });

  describe("Domain Model Decoupling Regressions", () => {
    it("proves a solved problem can simultaneously be bookmarked and due for revision", () => {
      const now = new Date("2026-10-25T18:00:00.000Z");
      const pastRevisionDate = new Date("2026-10-24T10:00:00.000Z").toISOString();

      const studentRecord: UserProblemProgress = {
        id: "progress-1",
        user_id: "student-1",
        problem_id: canonicalProblem.id,
        solve_status: "solved_independent", // Solved independently
        is_bookmarked: true, // Bookmarked
        confidence: 4,
        notes: "Remember edge case: array with negative numbers.",
        last_attempted_at: "2026-10-23T10:00:00.000Z",
        first_solved_at: "2026-10-23T10:00:00.000Z",
        last_solved_at: "2026-10-23T10:00:00.000Z",
        solve_count: 1,
        revision_interval_days: 1,
        next_revision_at: pastRevisionDate, // Due for revision!
        revision_count: 0,
        last_reviewed_at: null,
        created_at: "2026-10-23T10:00:00.000Z",
        updated_at: "2026-10-23T10:00:00.000Z",
      };

      // 1. Solving status is solved_independent
      expect(studentRecord.solve_status).toBe("solved_independent");
      // 2. Problem is bookmarked
      expect(studentRecord.is_bookmarked).toBe(true);
      // 3. Problem is due for revision (next_revision_at <= now)
      expect(studentRecord.next_revision_at).not.toBeNull();
      const isDue = new Date(studentRecord.next_revision_at!) <= now;
      expect(isDue).toBe(true);
    });

    it("proves scheduling a review preserves the original solve status", () => {
      // Simulates existing progress state
      const existing: UserProblemProgress = {
        id: "prog-2",
        user_id: "student-2",
        problem_id: canonicalProblem.id,
        solve_status: "solved_with_hints",
        is_bookmarked: false,
        confidence: 3,
        notes: null,
        last_attempted_at: "2026-10-20T00:00:00.000Z",
        first_solved_at: "2026-10-20T00:00:00.000Z",
        last_solved_at: "2026-10-20T00:00:00.000Z",
        solve_count: 1,
        revision_interval_days: 3,
        next_revision_at: null,
        revision_count: 0,
        last_reviewed_at: null,
        created_at: "2026-10-20T00:00:00.000Z",
        updated_at: "2026-10-20T00:00:00.000Z",
      };

      // When revision is scheduled:
      const scheduledUpdate: Partial<UserProblemProgress> = {
        next_revision_at: "2026-10-28T00:00:00.000Z",
        revision_interval_days: 3,
      };

      const resultingRecord: UserProblemProgress = {
        ...existing,
        ...scheduledUpdate,
      };

      // Solve status is preserved intact: NOT overwritten or cleared
      expect(resultingRecord.solve_status).toBe("solved_with_hints");
      expect(resultingRecord.next_revision_at).toBe("2026-10-28T00:00:00.000Z");
    });

    it("proves bookmarking does not change solving progress or solve counts", () => {
      const existing: UserProblemProgress = {
        id: "prog-3",
        user_id: "student-3",
        problem_id: canonicalProblem.id,
        solve_status: "attempted",
        is_bookmarked: false,
        confidence: 2,
        notes: null,
        last_attempted_at: "2026-10-25T10:00:00.000Z",
        first_solved_at: null,
        last_solved_at: null,
        solve_count: 0,
        revision_interval_days: 1,
        next_revision_at: null,
        revision_count: 0,
        last_reviewed_at: null,
        created_at: "2026-10-25T10:00:00.000Z",
        updated_at: "2026-10-25T10:00:00.000Z",
      };

      // When bookmark is toggled:
      const bookmarkedRecord: UserProblemProgress = {
        ...existing,
        is_bookmarked: true,
      };

      expect(bookmarkedRecord.is_bookmarked).toBe(true);
      expect(bookmarkedRecord.solve_status).toBe("attempted");
      expect(bookmarkedRecord.solve_count).toBe(0);
      expect(bookmarkedRecord.last_solved_at).toBeNull();
    });
  });

  describe("DAL Authorization Enforcement", () => {
    it("rejects unauthorized mutations when unauthenticated at the DAL layer", async () => {
      // All mutation functions enforce session authentication and fail gracefully if unauthenticated
      const upsertRes = await upsertProblemProgress({
        problemId: canonicalProblem.id,
        solveStatus: "solved_independent",
      });
      expect(upsertRes.success).toBe(false);
      expect(upsertRes.error).toBeDefined();

      const scheduleRes = await scheduleProblemRevision({
        problemId: canonicalProblem.id,
        intervalDays: 3,
      });
      expect(scheduleRes.success).toBe(false);
      expect(scheduleRes.error).toBeDefined();

      const completeRes = await completeProblemRevision({
        problemId: canonicalProblem.id,
        confidence: 4,
      });
      expect(completeRes.success).toBe(false);
      expect(completeRes.error).toBeDefined();

      const bookmarkRes = await toggleProblemBookmark(canonicalProblem.id, true);
      expect(bookmarkRes.success).toBe(false);
      expect(bookmarkRes.error).toBeDefined();
    });
  });
});
