/**
 * ==============================================================================
 * DSA COMPASS: LEARNING WORKFLOW & PERSISTENCE VERIFICATION TEST SUITE
 * Milestone 5 Verification
 *
 * Mode: [MOCKED PERSISTENCE TEST SUITE]
 * Clearly Labeled: This test suite uses an in-memory mock of the Drizzle ORM /
 * Neon Postgres + Better Auth session layer to verify the complete student
 * learning workflow, cross-sheet progress synchronization, decoupled state
 * persistence, authorization guards, failure mode handling, and dashboard resume.
 * ==============================================================================
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import type { EventType, Json, SolveStatus } from "@/types/database";
import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";

interface ProgressRow {
  id: string;
  userId: string;
  problemId: string;
  solveStatus: SolveStatus | null;
  isBookmarked: boolean;
  confidence: number | null;
  notes: string | null;
  lastAttemptedAt: Date | null;
  firstSolvedAt: Date | null;
  lastSolvedAt: Date | null;
  solveCount: number;
  revisionIntervalDays: number;
  nextRevisionAt: Date | null;
  revisionCount: number;
  lastReviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface EventRow {
  id: string;
  user_id: string;
  problem_id: string;
  event_type: EventType;
  previous_solve_status: SolveStatus | null;
  new_solve_status: SolveStatus | null;
  metadata: Record<string, Json>;
  created_at: string;
}

interface DbStore {
  user_problem_progress: ProgressRow[];
  user_problem_events: EventRow[];
}

let dbStore: DbStore = {
  user_problem_progress: [],
  user_problem_events: [],
};

let currentAuthenticatedUser: { id: string; email: string } | null | undefined = {
  id: "user-student-alpha-123",
  email: "student@university.edu",
};

let simulateDbError: string | null = null;
let timestampCounter = 1700000000000;

type RowPredicate = (row: ProgressRow) => boolean;
type SortSpec = { descCol: string };

// Mock drizzle-orm operators to evaluate predicates against in-memory rows
vi.mock("drizzle-orm", async (importOriginal) => {
  const actual = await importOriginal<typeof import("drizzle-orm")>();
  return {
    ...actual,
    eq: (col: { name: string }, val: unknown): RowPredicate => {
      return (row) => (row as unknown as Record<string, unknown>)[col.name] === val;
    },
    inArray: (col: { name: string }, vals: unknown[]): RowPredicate => {
      return (row) => vals.includes((row as unknown as Record<string, unknown>)[col.name]);
    },
    isNotNull: (col: { name: string }): RowPredicate => {
      return (row) => {
        const value = (row as unknown as Record<string, unknown>)[col.name];
        return value !== null && value !== undefined;
      };
    },
    and: (...predicates: Array<RowPredicate | undefined>): RowPredicate => {
      return (row) => predicates.every((pred) => (pred ? pred(row) : true));
    },
    desc: (col: { name: string }): SortSpec => ({ descCol: col.name }),
  };
});

// Mock Better Auth server session lookup
vi.mock("@/lib/auth", () => ({
  getServerSession: vi.fn(async () => {
    if (!currentAuthenticatedUser) {
      return null;
    }
    return {
      user: currentAuthenticatedUser,
      session: {
        id: "session-mock-1",
        userId: currentAuthenticatedUser.id,
        expiresAt: new Date(Date.now() + 86400_000),
      },
    };
  }),
  getAuth: vi.fn(() => null),
}));

// Mock Neon + Drizzle getDb()
vi.mock("@/lib/db", () => {
  const userProblemProgressCols = {
    _table: "user_problem_progress" as const,
    id: { name: "id" },
    userId: { name: "userId" },
    problemId: { name: "problemId" },
    solveStatus: { name: "solveStatus" },
    isBookmarked: { name: "isBookmarked" },
    confidence: { name: "confidence" },
    notes: { name: "notes" },
    lastAttemptedAt: { name: "lastAttemptedAt" },
    firstSolvedAt: { name: "firstSolvedAt" },
    lastSolvedAt: { name: "lastSolvedAt" },
    solveCount: { name: "solveCount" },
    revisionIntervalDays: { name: "revisionIntervalDays" },
    nextRevisionAt: { name: "nextRevisionAt" },
    revisionCount: { name: "revisionCount" },
    lastReviewedAt: { name: "lastReviewedAt" },
    createdAt: { name: "createdAt" },
    updatedAt: { name: "updatedAt" },
  };

  const userProblemEventsCols = {
    _table: "user_problem_events" as const,
    id: { name: "id" },
    userId: { name: "userId" },
    problemId: { name: "problemId" },
    eventType: { name: "eventType" },
    previousSolveStatus: { name: "previousSolveStatus" },
    newSolveStatus: { name: "newSolveStatus" },
    metadata: { name: "metadata" },
    createdAt: { name: "createdAt" },
  };

  return {
    userProblemProgress: userProblemProgressCols,
    userProblemEvents: userProblemEventsCols,
    getDb: vi.fn(() => {
      if (currentAuthenticatedUser === undefined) {
        return null;
      }

      return {
        select: () => {
          let rows = [...dbStore.user_problem_progress];

          const buildPromise = (): Promise<ProgressRow[]> => {
            if (simulateDbError) {
              return Promise.reject(new Error(simulateDbError));
            }
            return Promise.resolve(rows);
          };

          const queryChain = {
            from: () => queryChain,
            where: (predicate?: RowPredicate) => {
              if (predicate) {
                rows = rows.filter(predicate);
              }
              return queryChain;
            },
            orderBy: (sortSpec?: SortSpec) => {
              if (sortSpec) {
                rows.sort((a, b) => {
                  const aVal = (a as unknown as Record<string, Date | null>)[sortSpec.descCol];
                  const bVal = (b as unknown as Record<string, Date | null>)[sortSpec.descCol];
                  const aTime = aVal ? aVal.getTime() : 0;
                  const bTime = bVal ? bVal.getTime() : 0;
                  return bTime - aTime;
                });
              }
              return queryChain;
            },
            limit: (n: number) => {
              rows = rows.slice(0, n);
              return queryChain;
            },
            catch: <T>(onRejected: (reason: unknown) => T) => buildPromise().catch(onRejected),
            then: <TResult1 = ProgressRow[], TResult2 = never>(
              onfulfilled?: ((value: ProgressRow[]) => TResult1 | PromiseLike<TResult1>) | null,
              onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
            ) => buildPromise().then(onfulfilled, onrejected),
          };

          return queryChain;
        },
        insert: (table: { _table: string }) => ({
          values: (payload: Record<string, unknown>) => {
            if (table._table === "user_problem_events") {
              const eventPromise = simulateDbError
                ? Promise.reject(new Error(simulateDbError))
                : Promise.resolve().then(() => {
                    dbStore.user_problem_events.push({
                      id: `event-${Date.now()}`,
                      created_at: new Date().toISOString(),
                      user_id: (payload["userId"] as string) || "",
                      problem_id: (payload["problemId"] as string) || "",
                      event_type: payload["eventType"] as EventType,
                      previous_solve_status:
                        (payload["previousSolveStatus"] as SolveStatus) || null,
                      new_solve_status: (payload["newSolveStatus"] as SolveStatus) || null,
                      metadata: (payload["metadata"] as Record<string, Json>) || {},
                    });
                  });
              return eventPromise;
            }

            return {
              onConflictDoUpdate: ({ set }: { set: Partial<ProgressRow> }) => ({
                returning: async (): Promise<ProgressRow[]> => {
                  if (simulateDbError) {
                    throw new Error(simulateDbError);
                  }

                  timestampCounter += 1000;
                  const recordTime = new Date(timestampCounter);
                  const userId = payload["userId"] as string;
                  const problemId = payload["problemId"] as string;

                  const existingIndex = dbStore.user_problem_progress.findIndex(
                    (r) => r.userId === userId && r.problemId === problemId
                  );

                  const existing =
                    existingIndex >= 0 ? dbStore.user_problem_progress[existingIndex]! : null;

                  const merged: ProgressRow = {
                    id: existing ? existing.id : `prog-${timestampCounter}`,
                    userId,
                    problemId,
                    solveStatus:
                      set.solveStatus !== undefined
                        ? set.solveStatus
                        : ((payload["solveStatus"] as SolveStatus | null) ?? null),
                    isBookmarked:
                      set.isBookmarked !== undefined
                        ? set.isBookmarked
                        : ((payload["isBookmarked"] as boolean) ?? false),
                    confidence:
                      set.confidence !== undefined
                        ? set.confidence
                        : ((payload["confidence"] as number | null) ?? null),
                    notes:
                      set.notes !== undefined
                        ? set.notes
                        : ((payload["notes"] as string | null) ?? null),
                    lastAttemptedAt:
                      set.lastAttemptedAt !== undefined
                        ? set.lastAttemptedAt
                        : ((payload["lastAttemptedAt"] as Date | null) ?? null),
                    firstSolvedAt:
                      set.firstSolvedAt !== undefined
                        ? set.firstSolvedAt
                        : ((payload["firstSolvedAt"] as Date | null) ?? null),
                    lastSolvedAt:
                      set.lastSolvedAt !== undefined
                        ? set.lastSolvedAt
                        : ((payload["lastSolvedAt"] as Date | null) ?? null),
                    solveCount:
                      set.solveCount !== undefined
                        ? set.solveCount
                        : ((payload["solveCount"] as number) ?? 0),
                    revisionIntervalDays:
                      set.revisionIntervalDays !== undefined
                        ? set.revisionIntervalDays
                        : ((payload["revisionIntervalDays"] as number) ?? 1),
                    nextRevisionAt:
                      set.nextRevisionAt !== undefined
                        ? set.nextRevisionAt
                        : ((payload["nextRevisionAt"] as Date | null) ?? null),
                    revisionCount:
                      set.revisionCount !== undefined
                        ? set.revisionCount
                        : ((payload["revisionCount"] as number) ?? 0),
                    lastReviewedAt:
                      set.lastReviewedAt !== undefined
                        ? set.lastReviewedAt
                        : ((payload["lastReviewedAt"] as Date | null) ?? null),
                    createdAt: existing ? existing.createdAt : recordTime,
                    updatedAt: recordTime,
                  };

                  if (existingIndex >= 0) {
                    dbStore.user_problem_progress[existingIndex] = merged;
                  } else {
                    dbStore.user_problem_progress.push(merged);
                  }

                  return [merged];
                },
              }),
            };
          },
        }),
      };
    }),
  };
});

// Import modules under test after mock declaration
import {
  upsertProblemProgress,
  scheduleProblemRevision,
  completeProblemRevision,
  toggleProblemBookmark,
  getProblemProgress,
} from "@/lib/db/progress";
import {
  getSheetBySlug,
  getProblemBySlug,
  getRecentProgressProblem,
  getStudentOverviewMetrics,
  getRevisionQueue,
  getTopicMastery,
} from "@/lib/db/catalog";

describe("Milestone 5 — End-to-End Learning Workflow & Persistence Verification", () => {
  const TWO_SUM = SEED_CANONICAL_PROBLEMS.find((p) => p.slug === "two-sum")!;
  const TWO_SUM_ID = TWO_SUM.id;
  const STOCK_PROBLEM = SEED_CANONICAL_PROBLEMS.find(
    (p) => p.slug === "best-time-to-buy-and-sell-stock"
  )!;
  const STOCK_PROBLEM_ID = STOCK_PROBLEM.id;

  beforeEach(() => {
    // Reset database store and simulation controls before each test
    dbStore = {
      user_problem_progress: [],
      user_problem_events: [],
    };
    currentAuthenticatedUser = {
      id: "user-student-alpha-123",
      email: "student@university.edu",
    };
    simulateDbError = null;
  });

  describe("1. Complete 10-Step Student Learning Workflow", () => {
    it("Step 1 & 2: Authenticated user selects problem Two Sum", async () => {
      const problem = await getProblemBySlug("two-sum");
      expect(problem).not.toBeNull();
      expect(problem!.id).toBe(TWO_SUM_ID);
      expect(problem!.solveStatus).toBeNull();
      expect(problem!.isBookmarked).toBe(false);
    });

    it("Step 3: User marks problem as attempted (work-in-progress)", async () => {
      const attemptRes = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "attempted",
      });

      expect(attemptRes.success).toBe(true);
      expect(attemptRes.data?.solve_status).toBe("attempted");
      expect(attemptRes.data?.last_attempted_at).toBeDefined();
      expect(attemptRes.data?.solve_count).toBe(0);

      // Verify progress audit event was recorded
      expect(dbStore.user_problem_events.length).toBe(1);
      expect(dbStore.user_problem_events[0]?.event_type).toBe("solve_status_change");
      expect(dbStore.user_problem_events[0]?.new_solve_status).toBe("attempted");
    });

    it("Step 4: User solves problem independently (increments counter and schedules first revision)", async () => {
      const solveRes = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
        confidence: 4,
      });

      expect(solveRes.success).toBe(true);
      expect(solveRes.data?.solve_status).toBe("solved_independent");
      expect(solveRes.data?.solve_count).toBe(1);
      expect(solveRes.data?.first_solved_at).toBeDefined();
      expect(solveRes.data?.last_solved_at).toBeDefined();
      expect(solveRes.data?.confidence).toBe(4);
      // Automatic first spaced revision scheduled (stage 1 = 1 day)
      expect(solveRes.data?.next_revision_at).toBeDefined();
    });

    it("Step 5: Cross-sheet synchronization across all 4 overlapping sheets", async () => {
      // Mark Two Sum as solved in database
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      // Query all 4 sheets that include Two Sum:
      // 1. Blind 75
      const blind75 = await getSheetBySlug("blind-75");
      expect(blind75).not.toBeNull();
      expect(blind75!.solvedCount).toBeGreaterThanOrEqual(1);
      const blindTwoSum = blind75!.problems.find((p) => p.problemId === TWO_SUM_ID);
      expect(blindTwoSum?.solveStatus).toBe("solved_independent");

      // 2. NeetCode 150
      const neetcode150 = await getSheetBySlug("neetcode-150");
      expect(neetcode150).not.toBeNull();
      expect(neetcode150!.solvedCount).toBeGreaterThanOrEqual(1);
      const neetTwoSum = neetcode150!.problems.find((p) => p.problemId === TWO_SUM_ID);
      expect(neetTwoSum?.solveStatus).toBe("solved_independent");

      // 3. Striver SDE
      const striver = await getSheetBySlug("striver-sde");
      expect(striver).not.toBeNull();
      expect(striver!.solvedCount).toBeGreaterThanOrEqual(1);
      const striverTwoSum = striver!.problems.find((p) => p.problemId === TWO_SUM_ID);
      expect(striverTwoSum?.solveStatus).toBe("solved_independent");

      // 4. Love Babbar 450
      const loveBabbar = await getSheetBySlug("love-babbar-450");
      expect(loveBabbar).not.toBeNull();
      expect(loveBabbar!.solvedCount).toBeGreaterThanOrEqual(1);
      const loveTwoSum = loveBabbar!.problems.find((p) => p.problemId === TWO_SUM_ID);
      expect(loveTwoSum?.solveStatus).toBe("solved_independent");
    });

    it("Step 6: User bookmarks the problem while preserving solve status and counters", async () => {
      // First solve
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
        confidence: 4,
      });

      // Toggle bookmark ON
      const bookmarkRes = await toggleProblemBookmark(TWO_SUM_ID, true);
      expect(bookmarkRes.success).toBe(true);
      expect(bookmarkRes.data?.is_bookmarked).toBe(true);
      // PRESERVATION: solve status and solve count MUST NOT be altered
      expect(bookmarkRes.data?.solve_status).toBe("solved_independent");
      expect(bookmarkRes.data?.solve_count).toBe(1);
      expect(bookmarkRes.data?.confidence).toBe(4);
    });

    it("Step 7: User adds and edits personal study notes while preserving solve state", async () => {
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      // Add study notes
      const notesRes = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        notes: "Time: O(N), Space: O(N). Hash map key = complement, value = index.",
      });
      expect(notesRes.success).toBe(true);
      expect(notesRes.data?.notes).toBe(
        "Time: O(N), Space: O(N). Hash map key = complement, value = index."
      );
      expect(notesRes.data?.solve_status).toBe("solved_independent");
      expect(notesRes.data?.solve_count).toBe(1);

      // Edit study notes
      const editRes = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        notes:
          "Revised insight: Check complement before inserting current element to prevent duplicate self-matching.",
      });
      expect(editRes.success).toBe(true);
      expect(editRes.data?.notes).toContain("Revised insight");
      expect(editRes.data?.solve_status).toBe("solved_independent");
    });

    it("Step 8: User schedules revision without overwriting solving status", async () => {
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      // Schedule review for 7 days ahead
      const schedRes = await scheduleProblemRevision({
        problemId: TWO_SUM_ID,
        intervalDays: 7,
      });

      expect(schedRes.success).toBe(true);
      expect(schedRes.data?.revision_interval_days).toBe(7);
      expect(schedRes.data?.next_revision_at).toBeDefined();
      // Solve status is preserved
      expect(schedRes.data?.solve_status).toBe("solved_independent");

      // Verify problem appears in revision queue
      const queue = await getRevisionQueue();
      expect(queue.length).toBe(1);
      expect(queue[0]?.problemId).toBe(TWO_SUM_ID);
      expect(queue[0]?.intervalDays).toBe(7);
    });

    it("Step 9: User completes revision review session", async () => {
      // Setup solved & scheduled problem
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });
      await scheduleProblemRevision({
        problemId: TWO_SUM_ID,
        intervalDays: 1,
      });

      // Reject completing a revision before it is due
      const earlyRes = await completeProblemRevision({
        problemId: TWO_SUM_ID,
        confidence: 5,
      });
      expect(earlyRes.success).toBe(false);
      expect(earlyRes.error).toMatch(/not due yet/i);

      // Mark revision due in mock store
      const row = dbStore.user_problem_progress.find((r) => r.problemId === TWO_SUM_ID)!;
      row.nextRevisionAt = new Date(Date.now() - 60_000);

      // Complete revision 1 (Stage 0 -> Stage 1: advances interval from 1d to 3d)
      const completeRes = await completeProblemRevision({
        problemId: TWO_SUM_ID,
        confidence: 5,
      });

      expect(completeRes.success).toBe(true);
      expect(completeRes.data?.revision_count).toBe(1);
      expect(completeRes.data?.last_reviewed_at).toBeDefined();
      expect(completeRes.data?.revision_interval_days).toBe(3);
      expect(completeRes.data?.solve_status).toBe("solved_independent");

      // Advance due date to simulate 3 days passing (re-read latest row from store)
      const latestRow = dbStore.user_problem_progress.find((r) => r.problemId === TWO_SUM_ID)!;
      latestRow.nextRevisionAt = new Date(Date.now() - 60_000);

      // Complete revision 2 (Stage 1 -> Stage 2: advances interval from 3d to 7d)
      const completeRes2 = await completeProblemRevision({
        problemId: TWO_SUM_ID,
        confidence: 5,
      });

      expect(completeRes2.success).toBe(true);
      expect(completeRes2.data?.revision_count).toBe(2);
      expect(completeRes2.data?.revision_interval_days).toBe(7);
      expect(completeRes2.data?.solve_status).toBe("solved_independent");
    });

    it("Step 10: State restoration after page reload and navigation", async () => {
      // Populate full orthogonal state
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
        confidence: 5,
        notes: "Final interview cheat sheet notes for Two Sum.",
        isBookmarked: true,
      });
      await scheduleProblemRevision({
        problemId: TWO_SUM_ID,
        intervalDays: 7,
      });

      // Simulate student navigating away and opening the problem anew
      const restored = await getProblemBySlug("two-sum");

      expect(restored).not.toBeNull();
      expect(restored!.solveStatus).toBe("solved_independent");
      expect(restored!.isBookmarked).toBe(true);
      expect(restored!.confidence).toBe(5);
      expect(restored!.notes).toBe("Final interview cheat sheet notes for Two Sum.");
      expect(restored!.nextRevisionAt).toBeDefined();
      expect(restored!.solveCount).toBe(1);
    });

    it("Step 11: Dashboard Resume Active Problem accurately returns last active item", async () => {
      // Attempt Problem 1 (Two Sum)
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      // User then navigates to Problem 2 (Stock) and attempts it
      await upsertProblemProgress({
        problemId: STOCK_PROBLEM_ID,
        solveStatus: "attempted",
      });

      // Dashboard resume problem should now be Problem 2 (Stock)
      const recent = await getRecentProgressProblem();
      expect(recent).not.toBeNull();
      expect(recent!.problem.id).toBe(STOCK_PROBLEM_ID);
      expect(recent!.problem.slug).toBe("best-time-to-buy-and-sell-stock");
      expect(recent!.progress.solve_status).toBe("attempted");

      // Verify overview metrics on dashboard reflect both problems
      const metrics = await getStudentOverviewMetrics();
      expect(metrics.totalSolved).toBe(1); // Two sum
      expect(metrics.totalAttempted).toBe(1); // Stock
      expect(metrics.totalBookmarked).toBe(0);
    });
  });

  describe("2. Reliability, Security & Failure Modes", () => {
    it("rejects mutations when user is unauthenticated", async () => {
      currentAuthenticatedUser = null; // simulate logged out session

      const res = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      expect(res.success).toBe(false);
      expect(res.error).toContain("Authentication required");
      expect(dbStore.user_problem_progress.length).toBe(0);
    });

    it("handles database write failures without falsely claiming success", async () => {
      simulateDbError = "PostgreSQL deadlock: connection aborted by server";

      const res = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      // Must NEVER report success on failed database write
      expect(res.success).toBe(false);
      expect(res.error).toContain("deadlock");
    });

    it("enforces Row-Level Security isolation: User A cannot read or modify User B records", async () => {
      // Insert progress under User A
      currentAuthenticatedUser = { id: "user-alice", email: "alice@dsa.edu" };
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      // Switch session to User B
      currentAuthenticatedUser = { id: "user-bob", email: "bob@dsa.edu" };

      // User B checks their progress on Two Sum
      const bobProgress = await getProblemProgress(TWO_SUM_ID);
      expect(bobProgress).toBeNull(); // isolated: Bob has not solved Two Sum

      // Bob's overview metrics should show 0 solves
      const bobMetrics = await getStudentOverviewMetrics();
      expect(bobMetrics.totalSolved).toBe(0);
    });

    it("calculates live Topic Mastery correctly across categories", async () => {
      // Mark Two Sum (Arrays & Hashing) as solved
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      const mastery = await getTopicMastery();
      expect(mastery.length).toBeGreaterThan(0);

      const arraysHashing = mastery.find((m) => m.topic === "Arrays & Hashing");
      expect(arraysHashing).toBeDefined();
      expect(arraysHashing!.solvedCount).toBeGreaterThanOrEqual(1);
      expect(arraysHashing!.percentage).toBeGreaterThan(0);
    });
  });

  describe("3. Milestone 6: Mutation Correctness and Counter Idempotency Audit", () => {
    it("confirms solve count only increments on a genuine transition into a solved state", async () => {
      // 1. Initial attempt: solve_count should remain 0
      const attemptRes = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "attempted",
      });
      expect(attemptRes.success).toBe(true);
      expect(attemptRes.data?.solve_count).toBe(0);

      // 2. Transition from attempted -> solved_independent: solve_count increments to 1
      const solveRes = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });
      expect(solveRes.success).toBe(true);
      expect(solveRes.data?.solve_count).toBe(1);

      // 3. Repeated call with same status: solve_count must NOT increment
      const idempotentRes = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });
      expect(idempotentRes.success).toBe(true);
      expect(idempotentRes.data?.solve_count).toBe(1);
    });

    it("confirms editing notes, changing confidence, or toggling bookmarks does not increment solve count", async () => {
      // Setup solved problem
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
        confidence: 3,
      });

      // Update notes only
      const noteUpdate = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        notes: "Detailed algorithmic complexity note",
      });
      expect(noteUpdate.success).toBe(true);
      expect(noteUpdate.data?.solve_count).toBe(1);
      expect(noteUpdate.data?.solve_status).toBe("solved_independent");

      // Update confidence only
      const confUpdate = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        confidence: 5,
      });
      expect(confUpdate.success).toBe(true);
      expect(confUpdate.data?.solve_count).toBe(1);
      expect(confUpdate.data?.confidence).toBe(5);

      // Toggle bookmark
      const bookmarkUpdate = await toggleProblemBookmark(TWO_SUM_ID, true);
      expect(bookmarkUpdate.success).toBe(true);
      expect(bookmarkUpdate.data?.solve_count).toBe(1);
      expect(bookmarkUpdate.data?.is_bookmarked).toBe(true);

      // Untoggle bookmark
      const unbookmarkUpdate = await toggleProblemBookmark(TWO_SUM_ID, false);
      expect(unbookmarkUpdate.success).toBe(true);
      expect(unbookmarkUpdate.data?.solve_count).toBe(1);
      expect(unbookmarkUpdate.data?.is_bookmarked).toBe(false);
    });

    it("confirms revision scheduling and completion do not alter solving status", async () => {
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      // Schedule revision
      const sched = await scheduleProblemRevision({
        problemId: TWO_SUM_ID,
        intervalDays: 7,
      });
      expect(sched.success).toBe(true);
      expect(sched.data?.solve_status).toBe("solved_independent");
      expect(sched.data?.solve_count).toBe(1);

      // Switching solved classification must NOT increment solve_count
      const reclassify = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_with_hints",
      });
      expect(reclassify.success).toBe(true);
      expect(reclassify.data?.solve_count).toBe(1);
      await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });

      // Make revision due before completing
      const row = dbStore.user_problem_progress.find((r) => r.problemId === TWO_SUM_ID)!;
      row.nextRevisionAt = new Date(Date.now() - 60_000);

      // Complete revision
      const complete = await completeProblemRevision({
        problemId: TWO_SUM_ID,
        confidence: 4,
      });
      expect(complete.success).toBe(true);
      expect(complete.data?.solve_status).toBe("solved_independent");
      expect(complete.data?.solve_count).toBe(1);
      expect(complete.data?.revision_count).toBe(1);
    });

    it("rejects unknown non-canonical problem IDs before writing progress", async () => {
      const res = await upsertProblemProgress({
        problemId: "00000000-0000-4000-8000-000000000099",
        solveStatus: "attempted",
      });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/unknown canonical problem/i);
    });

    it("confirms failed writes never report success and return descriptive errors", async () => {
      // Seed a due revision row first so completeProblemRevision reaches the write path
      dbStore.user_problem_progress.push({
        id: "prog-seed-1",
        userId: currentAuthenticatedUser!.id,
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
        isBookmarked: false,
        confidence: 3,
        notes: null,
        lastAttemptedAt: new Date(),
        firstSolvedAt: new Date(),
        lastSolvedAt: new Date(),
        solveCount: 1,
        revisionIntervalDays: 1,
        nextRevisionAt: new Date(Date.now() - 60_000),
        revisionCount: 0,
        lastReviewedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      simulateDbError = "Row-Level Security check violation: unauthorized write";

      const failedProgress = await upsertProblemProgress({
        problemId: TWO_SUM_ID,
        solveStatus: "solved_independent",
      });
      expect(failedProgress.success).toBe(false);
      expect(failedProgress.error).toContain("Row-Level Security");

      const failedBookmark = await toggleProblemBookmark(TWO_SUM_ID, true);
      expect(failedBookmark.success).toBe(false);
      expect(failedBookmark.error).toContain("Row-Level Security");

      const failedSchedule = await scheduleProblemRevision({
        problemId: TWO_SUM_ID,
        intervalDays: 3,
      });
      expect(failedSchedule.success).toBe(false);
      expect(failedSchedule.error).toContain("Row-Level Security");

      const failedComplete = await completeProblemRevision({
        problemId: TWO_SUM_ID,
      });
      expect(failedComplete.success).toBe(false);
      // Either fails safely on read failure (never claims success) or surfaces DB error
      expect(failedComplete.error).toBeTruthy();
    });
  });
});
