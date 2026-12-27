import { PROBLEM_EDGE_CASES_PART_1, type ProblemEdgeCaseGuide } from "./problem-edge-cases-part1";
import { PROBLEM_EDGE_CASES_PART_2 } from "./problem-edge-cases-part2";
import { getCompetitiveProblemGuide } from "./competitive-guides";
import { getExtraPotdProblem } from "./potd-extras";
import { buildPatternEdgeCaseGuide } from "./pattern-guide-fallback";

export type { ProblemEdgeCaseGuide, ProblemEdgeCaseItem } from "./problem-edge-cases-part1";

export const PROBLEM_EDGE_CASES: Record<string, ProblemEdgeCaseGuide> = {
  ...PROBLEM_EDGE_CASES_PART_1,
  ...PROBLEM_EDGE_CASES_PART_2,
};

export function getProblemEdgeCases(slug: string): ProblemEdgeCaseGuide | null {
  return (
    PROBLEM_EDGE_CASES[slug] ??
    getCompetitiveProblemGuide(slug)?.edgeCases ??
    getExtraPotdProblem(slug)?.guideSpec.edgeCases ??
    buildPatternEdgeCaseGuide(slug)
  );
}
