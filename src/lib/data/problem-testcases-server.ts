import { PROBLEM_TESTCASES_PART_1 } from "./problem-testcases-part1";
import { PROBLEM_TESTCASES_PART_2 } from "./problem-testcases-part2";
import { EXTRA_HIDDEN_CASES_PART_1 } from "./problem-extra-hidden-cases-part1";
import { EXTRA_HIDDEN_CASES_PART_2 } from "./problem-extra-hidden-cases-part2";
import { getCompetitiveProblemGuide } from "./competitive-guides";
import { COMPETITIVE_HIDDEN_TESTCASES } from "./competitive-hidden-testcases-server";
import { getExtraPotdProblem } from "./potd-extras";
import { POTD_HIDDEN_TESTCASES } from "./potd-hidden-testcases-server";
import type { HiddenTestCase, ProblemRunnerConfig } from "./problem-guides-types";

if (typeof window !== "undefined" && !process.env["VITEST"]) {
  throw new Error("problem-testcases-server.ts is server-only and must never run in the browser.");
}

const BASE_PROBLEM_TESTCASES: Record<string, ProblemRunnerConfig> = {
  ...PROBLEM_TESTCASES_PART_1,
  ...PROBLEM_TESTCASES_PART_2,
};

const EXTRA_HIDDEN_CASES: Record<string, HiddenTestCase[]> = {
  ...EXTRA_HIDDEN_CASES_PART_1,
  ...EXTRA_HIDDEN_CASES_PART_2,
};

function mergeAndDedupeHiddenCases(
  config: ProblemRunnerConfig,
  extras: HiddenTestCase[]
): ProblemRunnerConfig {
  const seenArgs = new Set<string>();
  for (const vc of config.visibleTestCases) {
    seenArgs.add(JSON.stringify(vc.args));
  }

  const uniqueHidden: HiddenTestCase[] = [];
  for (const hc of [...config.hiddenTestCases, ...extras]) {
    const sig = JSON.stringify(hc.args);
    if (seenArgs.has(sig)) continue;
    seenArgs.add(sig);
    uniqueHidden.push({
      ...hc,
      id: `hid-${uniqueHidden.length + 1}`,
    });
  }

  return {
    ...config,
    hiddenTestCases: uniqueHidden,
  };
}

/**
 * Server-only canonical test suite containing BOTH visible practice cases and
 * hidden grading test cases. NEVER import this file from a "use client" module.
 */
export const SERVER_PROBLEM_TESTCASES: Record<string, ProblemRunnerConfig> = Object.fromEntries(
  Object.entries(BASE_PROBLEM_TESTCASES).map(([slug, config]) => [
    slug,
    mergeAndDedupeHiddenCases(config, EXTRA_HIDDEN_CASES[slug] ?? []),
  ])
);

export function getServerProblemRunnerConfig(slug: string): ProblemRunnerConfig | null {
  const canonical = SERVER_PROBLEM_TESTCASES[slug];
  if (canonical) return canonical;

  const cpRunner = getCompetitiveProblemGuide(slug)?.runner;
  if (cpRunner) {
    return {
      functionName: cpRunner.functionName,
      kind: cpRunner.kind,
      comparator: cpRunner.comparator,
      starterCode: cpRunner.starterCode,
      visibleTestCases: cpRunner.visibleTestCases,
      hiddenTestCases: COMPETITIVE_HIDDEN_TESTCASES[slug] ?? [],
    };
  }

  const potdRunner = getExtraPotdProblem(slug)?.guideSpec.runner;
  if (potdRunner) {
    return {
      functionName: potdRunner.functionName,
      kind: potdRunner.kind,
      comparator: potdRunner.comparator,
      starterCode: potdRunner.starterCode,
      visibleTestCases: potdRunner.visibleTestCases,
      hiddenTestCases: POTD_HIDDEN_TESTCASES[slug] ?? [],
    };
  }

  return null;
}
