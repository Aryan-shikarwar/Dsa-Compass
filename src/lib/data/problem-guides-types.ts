export interface ProblemExampleWalkthrough {
  level: "easy" | "medium" | "hard";
  title: string;
  inputSummary: string;
  walkthrough: string;
  answer: string;
}

export interface ProblemHintGuide {
  mentalModel: string;
  steps: string[];
  examples: [ProblemExampleWalkthrough, ProblemExampleWalkthrough, ProblemExampleWalkthrough];
}

export type RunnerProblemKind =
  | "standard"
  | "inPlaceMatrix"
  | "linkedList"
  | "linkedListMerge"
  | "linkedListCycle"
  | "removeNth"
  | "tree"
  | "treeReturnArray"
  | "treeTwo"
  | "treeBuild"
  | "lcaBst"
  | "cloneGraph"
  | "classOps";

export type RunnerComparator = "exact" | "unorderedArray" | "unorderedNestedArray";

export interface VisibleTestCase {
  id: string;
  label: string;
  inputDisplay: string;
  expectedDisplay: string;
  args: unknown[];
  expected: unknown;
  explanation?: string;
}

export interface HiddenTestCase {
  id: string;
  args: unknown[];
  expected: unknown;
  failureClue: string;
}

export interface ClientProblemRunnerConfig {
  functionName: string;
  kind: RunnerProblemKind;
  comparator: RunnerComparator;
  starterCode: string;
  visibleTestCases: VisibleTestCase[];
  hiddenTestCases?: HiddenTestCase[];
}

export interface ProblemRunnerConfig {
  functionName: string;
  kind: RunnerProblemKind;
  comparator: RunnerComparator;
  starterCode: string;
  visibleTestCases: VisibleTestCase[];
  hiddenTestCases: HiddenTestCase[];
}
