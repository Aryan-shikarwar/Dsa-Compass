import { VISIBLE_TESTCASES_PART_1 } from "./problem-testcases-visible-part1";
import { VISIBLE_TESTCASES_PART_2 } from "./problem-testcases-visible-part2";
import { NC150_VISIBLE_PART_1 } from "./roadmaps/nc150-runners/nc150-visible-part1";
import { NC150_VISIBLE_PART_2 } from "./roadmaps/nc150-runners/nc150-visible-part2";
import { NC150_VISIBLE_PART_3 } from "./roadmaps/nc150-runners/nc150-visible-part3";
import { getCompetitiveProblemGuide } from "./competitive-guides";
import { getExtraPotdProblem } from "./potd-extras";
import type { ClientProblemRunnerConfig, ProblemRunnerConfig } from "./problem-guides-types";

/**
 * Client-safe practice runner configs containing ONLY visible practice test cases.
 * Genuine hidden test cases live strictly in `problem-testcases-server.ts` and are
 * NOT imported or bundled into browser JavaScript.
 */
export const CLIENT_PROBLEM_TESTCASES: Record<string, ProblemRunnerConfig> = Object.fromEntries(
  Object.entries({
    ...VISIBLE_TESTCASES_PART_1,
    ...VISIBLE_TESTCASES_PART_2,
    ...NC150_VISIBLE_PART_1,
    ...NC150_VISIBLE_PART_2,
    ...NC150_VISIBLE_PART_3,
  }).map(([slug, cfg]) => [slug, toClientPracticeConfig(cfg)])
);

function toClientPracticeConfig(cfg: ClientProblemRunnerConfig): ProblemRunnerConfig {
  return {
    functionName: cfg.functionName,
    kind: cfg.kind,
    comparator: cfg.comparator,
    starterCode: cfg.starterCode,
    visibleTestCases: cfg.visibleTestCases,
    hiddenTestCases: [],
  };
}

/**
 * Backward-compatible alias for client-visible practice configs only.
 * Hidden test cases are intentionally excluded.
 */
export const PROBLEM_TESTCASES: Record<string, ProblemRunnerConfig> = CLIENT_PROBLEM_TESTCASES;

export function getProblemRunnerConfig(slug: string): ProblemRunnerConfig | null {
  const canonical = CLIENT_PROBLEM_TESTCASES[slug];
  if (canonical) return canonical;

  const cpRunner = getCompetitiveProblemGuide(slug)?.runner;
  if (cpRunner) return toClientPracticeConfig(cpRunner);

  const potdRunner = getExtraPotdProblem(slug)?.guideSpec.runner;
  if (potdRunner) return toClientPracticeConfig(potdRunner);

  return null;
}
