import { PROBLEM_HINTS_PART_1 } from "./problem-hints-part1";
import { PROBLEM_HINTS_PART_2 } from "./problem-hints-part2";
import { getCompetitiveProblemGuide } from "./competitive-guides";
import { getExtraPotdProblem } from "./potd-extras";
import { buildPatternHintGuide } from "./pattern-guide-fallback";
import type { ProblemHintGuide } from "./problem-guides-types";

export const PROBLEM_HINTS: Record<string, ProblemHintGuide> = {
  ...PROBLEM_HINTS_PART_1,
  ...PROBLEM_HINTS_PART_2,
};

export function getProblemHint(slug: string): ProblemHintGuide | null {
  return (
    PROBLEM_HINTS[slug] ??
    getCompetitiveProblemGuide(slug)?.guide ??
    getExtraPotdProblem(slug)?.guideSpec.guide ??
    buildPatternHintGuide(slug)
  );
}
