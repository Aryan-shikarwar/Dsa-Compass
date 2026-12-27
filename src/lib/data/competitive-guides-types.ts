import type { ProblemEdgeCaseGuide } from "./problem-edge-cases-part1";
import type { ClientProblemRunnerConfig, ProblemHintGuide } from "./problem-guides-types";

export interface CompetitiveProblemGuideSpec {
  statement: string;
  runner: ClientProblemRunnerConfig;
  guide: ProblemHintGuide;
  edgeCases: ProblemEdgeCaseGuide;
}
