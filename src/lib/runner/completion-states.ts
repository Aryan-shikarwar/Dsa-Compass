export type ProblemCompletionState =
  | "DRAFT"
  | "COMPILED"
  | "ATTEMPTED"
  | "PRACTICE_TESTS_PASSED"
  | "SOLVED_WITH_HINTS"
  | "SOLVED_INDEPENDENTLY"
  | "VERIFIED_ACCEPTED";

export interface CompletionStateMeta {
  state: ProblemCompletionState;
  label: string;
  trustBadge: "Unverified" | "Client Practice" | "Self-Reported" | "Server Verified";
  tone: "neutral" | "info" | "warning" | "success" | "brand";
  description: string;
}

export const COMPLETION_STATE_META: Record<ProblemCompletionState, CompletionStateMeta> = {
  DRAFT: {
    state: "DRAFT",
    label: "Draft",
    trustBadge: "Unverified",
    tone: "neutral",
    description: "Work in progress — no tests executed yet.",
  },
  COMPILED: {
    state: "COMPILED",
    label: "Compiled Only",
    trustBadge: "Unverified",
    tone: "info",
    description: "Syntax compiled cleanly, but practice tests have not all passed. Not marked solved.",
  },
  ATTEMPTED: {
    state: "ATTEMPTED",
    label: "Attempted",
    trustBadge: "Client Practice",
    tone: "warning",
    description: "Executed against visible practice cases with at least one failure or runtime error.",
  },
  PRACTICE_TESTS_PASSED: {
    state: "PRACTICE_TESTS_PASSED",
    label: "Practice Tests Passed",
    trustBadge: "Client Practice",
    tone: "success",
    description:
      "All visible browser practice tests passed. Not verified by a server-side hidden-test judge.",
  },
  SOLVED_WITH_HINTS: {
    state: "SOLVED_WITH_HINTS",
    label: "Solved with Hints (Self-Reported)",
    trustBadge: "Self-Reported",
    tone: "warning",
    description: "Manually recorded as solved with hints.",
  },
  SOLVED_INDEPENDENTLY: {
    state: "SOLVED_INDEPENDENTLY",
    label: "Solved Independently (Self-Reported)",
    trustBadge: "Self-Reported",
    tone: "success",
    description: "Manually recorded as solved without hints.",
  },
  VERIFIED_ACCEPTED: {
    state: "VERIFIED_ACCEPTED",
    label: "Verified Accepted",
    trustBadge: "Server Verified",
    tone: "brand",
    description:
      "Accepted by an isolated trusted server-side judge against private grading test cases.",
  },
};

/**
 * Derives the honest client-side completion state from a browser practice execution result.
 * Clean compilation NEVER yields a solved state, and client-side execution can NEVER
 * produce `VERIFIED_ACCEPTED`.
 */
export function deriveClientSubmissionState(input: {
  compiled: boolean;
  totalPassed: number;
  totalCount: number;
  allPassed: boolean;
  isSyntaxCheckOnly?: boolean;
}): Exclude<ProblemCompletionState, "VERIFIED_ACCEPTED" | "SOLVED_WITH_HINTS" | "SOLVED_INDEPENDENTLY"> {
  if (!input.compiled) {
    return "ATTEMPTED";
  }
  if (input.isSyntaxCheckOnly || input.totalCount === 0) {
    return "COMPILED";
  }
  if (input.allPassed && input.totalPassed === input.totalCount) {
    return "PRACTICE_TESTS_PASSED";
  }
  return input.totalPassed > 0 ? "ATTEMPTED" : "COMPILED";
}
