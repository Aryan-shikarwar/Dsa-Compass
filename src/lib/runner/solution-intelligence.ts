import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";
import { PATTERN_LIBRARY } from "@/lib/data/pattern-library";
import {
  computeMaxLoopDepth,
  estimateTimeComplexity,
  stripCommentsAndStrings,
} from "./approach-analyzer";

export type SolutionQualityState =
  | "excellent"
  | "good"
  | "can-improve"
  | "inefficient"
  | "cannot-determine";

export type OptimalityVerdict =
  | "OPTIMAL"
  | "NEAR OPTIMAL"
  | "SUBOPTIMAL"
  | "NOT ENOUGH EVIDENCE";

export interface SpaceComplexityReport {
  auxiliary: string;
  recursionStack: string;
  dataStructures: string[];
  memoryBottlenecks: string;
  inputOutputNote: string;
}

export interface TimeComplexityReport {
  estimated: string;
  dominantOperations: string;
  inputImplications: string;
  bottlenecks: string;
  referenceTime: string | null;
  referenceSource: string;
}

export interface CorrectnessReport {
  compilationStatus: "Compiled" | "Error" | "Not Run";
  testsPassed: number | null;
  testsFailed: number | null;
  testsTotal: number | null;
  runtimeError: string | null;
  boundaryStatus: string;
  judgeVerdict:
    | "ACCEPTED"
    | "Practice Only (Unverified)"
    | "Compile Only (Unverified)"
    | "Not Accepted"
    | "Not Run";
}

export interface OptimizationHint {
  whatIsInefficient: string;
  whyItHappens: string;
  suggestedPattern: string;
  timeBeforeAfter: string;
  spaceBeforeAfter: string;
  reasoning: string;
  relatedResources: Array<{ label: string; href: string }>;
}

export interface SolutionIntelligenceReport {
  qualityState: SolutionQualityState;
  qualityLabel: "Excellent" | "Good" | "Can Improve" | "Inefficient" | "Cannot Determine";
  qualitySummary: string;
  optimalityVerdict: OptimalityVerdict;
  optimalityReason: string;
  analysisMethod: string;
  correctness: CorrectnessReport;
  time: TimeComplexityReport;
  space: SpaceComplexityReport;
  referenceSpace: string | null;
  benchmark: {
    measuredRuntimeMs: number | null;
    environmentLabel: string;
    memoryUsage: string;
    note: string;
  };
  improvement: OptimizationHint | null;
  analyzedAt: string;
}

export interface SolutionAnalysisRequest {
  problemSlug: string;
  code: string;
  starterCode: string;
  languageLabel: string;
  compiled?: boolean;
  compileError?: string | null;
  allPassed?: boolean;
  totalPassed?: number;
  totalCount?: number;
  durationMs?: number | null;
  isRemoteCompilerOnly?: boolean;
  trustedJudgeAccepted?: boolean;
}

interface ReferenceProfile {
  time: string;
  space: string;
  pattern: string;
  patternSlug: string;
  constraintNote: string;
}

const REFERENCE_BY_SLUG: Record<string, ReferenceProfile> = {
  "two-sum": {
    time: "O(n)",
    space: "O(n)",
    pattern: "Hashing",
    patternSlug: "hashing",
    constraintNote: "Typical n ≤ 10⁴–10⁵; quadratic scanning degrades sharply past 10⁴ elements.",
  },
  "contains-duplicate": {
    time: "O(n)",
    space: "O(n)",
    pattern: "Hashing",
    patternSlug: "hashing",
    constraintNote: "Expected linear scan using a Set; sorting yields O(n log n).",
  },
  "valid-anagram": {
    time: "O(n)",
    space: "O(1)",
    pattern: "Hashing",
    patternSlug: "hashing",
    constraintNote: "Fixed-alphabet frequency counting uses constant auxiliary space.",
  },
  "best-time-to-buy-and-sell-stock": {
    time: "O(n)",
    space: "O(1)",
    pattern: "Sliding Window",
    patternSlug: "sliding-window",
    constraintNote: "Single pass tracking running minimum avoids O(n²) pair checks.",
  },
  "binary-search": {
    time: "O(log n)",
    space: "O(1)",
    pattern: "Binary Search",
    patternSlug: "binary-search",
    constraintNote: "Sorted domain enables logarithmic halving with constant auxiliary space.",
  },
  "valid-parentheses": {
    time: "O(n)",
    space: "O(n)",
    pattern: "Monotonic Stack",
    patternSlug: "monotonic-stack",
    constraintNote: "One pass using a LIFO stack matches nested brackets in linear time.",
  },
  "merge-intervals": {
    time: "O(n log n)",
    space: "O(n)",
    pattern: "Greedy",
    patternSlug: "greedy",
    constraintNote: "Sorting by start coordinate dominates runtime.",
  },
  "3sum": {
    time: "O(n²)",
    space: "O(1)",
    pattern: "Two Pointers",
    patternSlug: "two-pointers",
    constraintNote: "Sort + opposite pointers avoids cubic O(n³) triplet enumeration.",
  },
  "climbing-stairs": {
    time: "O(n)",
    space: "O(1)",
    pattern: "Dynamic Programming",
    patternSlug: "dynamic-programming",
    constraintNote: "Rolling variables replace exponential recursion and O(n) memo tables.",
  },
  "longest-substring-without-repeating-characters": {
    time: "O(n)",
    space: "O(min(n, k))",
    pattern: "Sliding Window",
    patternSlug: "sliding-window",
    constraintNote: "Expanding/shrinking window processes each character at most twice.",
  },
};

const COMPLEXITY_RANK: Record<string, number> = {
  "O(1)": 0,
  "O(log n)": 1,
  "O(n)": 2,
  "O(n log n)": 3,
  "O(n²)": 4,
  "O(n³)": 5,
  "O(2ⁿ)": 6,
};

function complexityRank(c: string): number | null {
  return COMPLEXITY_RANK[c] ?? null;
}

function getPatternFallback(slug: string): ReferenceProfile | null {
  const problem = SEED_CANONICAL_PROBLEMS.find((p) => p.slug === slug);
  if (!problem) return null;
  const hay = `${problem.topic} ${problem.subtopic ?? ""}`.toLowerCase();

  if (hay.includes("binary search")) {
    return {
      time: "O(log n)",
      space: "O(1)",
      pattern: "Binary Search",
      patternSlug: "binary-search",
      constraintNote: "Logarithmic search space reduction expected for sorted/monotonic inputs.",
    };
  }
  if (hay.includes("sliding window")) {
    return {
      time: "O(n)",
      space: "O(n)",
      pattern: "Sliding Window",
      patternSlug: "sliding-window",
      constraintNote: "Contiguous window scan typically runs in linear time.",
    };
  }
  if (hay.includes("two pointer")) {
    return {
      time: "O(n)",
      space: "O(1)",
      pattern: "Two Pointers",
      patternSlug: "two-pointers",
      constraintNote: "Two-index sweep replaces redundant nested comparisons.",
    };
  }
  if (hay.includes("hash")) {
    return {
      time: "O(n)",
      space: "O(n)",
      pattern: "Hashing",
      patternSlug: "hashing",
      constraintNote: "Hash lookup trades linear auxiliary space for O(1) expected lookups.",
    };
  }
  if (hay.includes("stack")) {
    return {
      time: "O(n)",
      space: "O(n)",
      pattern: "Monotonic Stack",
      patternSlug: "monotonic-stack",
      constraintNote: "Single stack pass resolves nested or next-greater queries.",
    };
  }
  if (hay.includes("dynamic programming") || hay.includes("dp")) {
    return {
      time: "O(n²)",
      space: "O(n)",
      pattern: "Dynamic Programming",
      patternSlug: "dynamic-programming",
      constraintNote: "Memoization or tabulation avoids exponential recomputation.",
    };
  }
  return null;
}

export function estimateSpaceComplexity(code: string): SpaceComplexityReport {
  const cleaned = stripCommentsAndStrings(code);
  const structures: string[] = [];

  if (/\b(new\s+Map|unordered_map|HashMap|dict\(|collections\.defaultdict|Counter)\b|\{\s*\}/.test(cleaned)) {
    structures.push("Hash Map / Object");
  }
  if (/\b(new\s+Set|unordered_set|HashSet|set\()\b/.test(cleaned)) {
    structures.push("Hash Set");
  }
  if (/\b(dp|memo|cache|table)\s*[=:([]|\bnew\s+Array\b/.test(cleaned)) {
    structures.push("Auxiliary Array / DP Table");
  }
  if (/\b(stack|queue|deque)\b/i.test(cleaned)) {
    structures.push("Stack / Queue");
  }

  const fnMatch =
    cleaned.match(/\bdef\s+([a-zA-Z_]\w*)\s*\(/) ??
    cleaned.match(/\bfunction\s+([a-zA-Z_]\w*)\s*\(/);
  const fnName = fnMatch?.[1];
  let selfCalls = 0;
  if (fnName && !/^(if|for|while|switch|catch|return|main)$/.test(fnName)) {
    const matches = cleaned.match(new RegExp(`\\b${fnName}\\s*\\(`, "g"));
    selfCalls = Math.max(0, (matches?.length ?? 0) - 1);
  }

  const recursionStack =
    selfCalls > 0
      ? `Recursive calls detected (${selfCalls} call site${selfCalls > 1 ? "s" : ""}) — O(h) / O(n) call stack depth possible.`
      : "Iterative — O(1) call stack.";

  const has2D = /\[\s*\]\s*\.map|Array\.from\([^)]*Array|new\s+Array\([^)]*fill\([^)]*new\s+Array/.test(cleaned);
  let auxiliary = "O(1)";
  if (has2D) {
    auxiliary = "O(n²)";
  } else if (structures.length > 0 || selfCalls > 0) {
    auxiliary = "O(n)";
  }

  const memoryBottlenecks =
    auxiliary === "O(n²)"
      ? "2D auxiliary allocation grows quadratically with input size."
      : structures.length > 0
        ? `Additional heap memory allocated for ${structures.join(", ")}.`
        : selfCalls > 0
          ? "Deep recursion on skewed inputs can risk stack overflow."
          : "Minimal constant extra memory beyond loop/index variables.";

  return {
    auxiliary,
    recursionStack,
    dataStructures: structures,
    memoryBottlenecks,
    inputOutputNote: "Auxiliary space excludes the caller's input arguments and returned output storage.",
  };
}

function buildInputImplications(complexity: string): string {
  switch (complexity) {
    case "O(1)":
      return "Constant work regardless of input size; scales cleanly to very large constraints.";
    case "O(log n)":
      return "Scales effortlessly even for n ≥ 10⁹ (roughly 30 steps for a billion items).";
    case "O(n)":
      return "Linear pass comfortably handles n up to ~10⁶–10⁷ in typical interview limits.";
    case "O(n log n)":
      return "Efficient for n up to ~10⁵–5×10⁵; dominated by sorting or divide-and-conquer passes.";
    case "O(n²)":
      return "Safe up to ~10³–10⁴; may time out when constraints reach 10⁵+.";
    case "O(n³)":
      return "Practical only for small inputs (n ≤ ~400–500); times out rapidly past that.";
    case "O(2ⁿ)":
      return "Exponential growth — typically feasible only for n ≤ ~20–25 without memoization.";
    default:
      return "Unable to project scaling characteristics reliably from static inspection.";
  }
}

function buildRelatedResources(patternSlug: string): Array<{ label: string; href: string }> {
  const resources: Array<{ label: string; href: string }> = [];
  if (PATTERN_LIBRARY.some((p) => p.slug === patternSlug)) {
    resources.push({ label: "Pattern Mastery Guide", href: `/patterns/${patternSlug}` });
  }
  resources.push({ label: "Algorithm Visualizer", href: "/visualizer" });
  resources.push({ label: "Revision Queue", href: "/revision" });
  return resources;
}

/**
 * Generates an honest, evidence-based Solution Intelligence assessment using
 * static lexical analysis + curated reference profiles. Never fabricates
 * arbitrary percentage scores, judge verdicts, or cross-machine benchmarks.
 */
export function buildSolutionIntelligenceReport(
  req: SolutionAnalysisRequest
): SolutionIntelligenceReport {
  const nowIso = new Date().toISOString();
  const stripped = stripCommentsAndStrings(req.code).trim();
  const strippedStarter = stripCommentsAndStrings(req.starterCode).trim();
  const isUnedited = stripped.length === 0 || stripped === strippedStarter;

  const ref = REFERENCE_BY_SLUG[req.problemSlug] ?? getPatternFallback(req.problemSlug);
  const analysisMethod =
    "Static heuristic analysis + curated reference metadata (no external AI engine configured).";

  const hasTestCounts =
    typeof req.totalCount === "number" && req.totalCount > 0 && typeof req.totalPassed === "number";
  const testsPassed = hasTestCounts ? req.totalPassed! : null;
  const testsTotal = hasTestCounts ? req.totalCount! : null;
  const testsFailed =
    hasTestCounts ? Math.max(0, req.totalCount! - req.totalPassed!) : null;

  const compilationStatus: CorrectnessReport["compilationStatus"] =
    req.compiled === true ? "Compiled" : req.compiled === false ? "Error" : "Not Run";

  let judgeVerdict: CorrectnessReport["judgeVerdict"] = "Not Run";
  if (req.trustedJudgeAccepted === true) {
    judgeVerdict = "ACCEPTED";
  } else if (req.compiled === false) {
    judgeVerdict = "Not Accepted";
  } else if (req.isRemoteCompilerOnly && req.compiled === true) {
    judgeVerdict = "Compile Only (Unverified)";
  } else if (hasTestCounts && req.allPassed) {
    judgeVerdict = "Practice Only (Unverified)";
  } else if (hasTestCounts && !req.allPassed) {
    judgeVerdict = "Not Accepted";
  }

  const boundaryStatus = !hasTestCounts
    ? "Not yet tested against boundary cases."
    : req.allPassed
      ? "All visible practice cases passed (server-side hidden edge cases not run)."
      : `${testsFailed} of ${testsTotal} visible practice case(s) failed — inspect edge cases below.`;

  const correctness: CorrectnessReport = {
    compilationStatus,
    testsPassed,
    testsFailed,
    testsTotal,
    runtimeError: req.compileError ?? null,
    boundaryStatus,
    judgeVerdict,
  };

  const benchmark = {
    measuredRuntimeMs: typeof req.durationMs === "number" && req.durationMs >= 0 ? req.durationMs : null,
    environmentLabel: req.isRemoteCompilerOnly
      ? "Remote compiler sandbox (unmeasured hardware)"
      : "Client browser Worker (not judge hardware)",
    memoryUsage: "Unavailable in browser sandbox",
    note: "Runtime measurements reflect only this local session and must not be compared across machines or treated as asymptotic complexity proof.",
  };

  if (isUnedited || req.compiled === false) {
    const emptyReason = isUnedited
      ? "Solution has not been modified from the starter template yet."
      : "Fix compilation or syntax errors before estimating algorithmic optimality.";
    return {
      qualityState: "cannot-determine",
      qualityLabel: "Cannot Determine",
      qualitySummary: emptyReason,
      optimalityVerdict: "NOT ENOUGH EVIDENCE",
      optimalityReason: emptyReason,
      analysisMethod,
      correctness,
      time: {
        estimated: "Undetermined",
        dominantOperations: isUnedited
          ? "No algorithm logic submitted."
          : "Compilation failed before runtime structure could be analyzed.",
        inputImplications: "Submit compiling code to project scaling behavior.",
        bottlenecks: req.compileError ? "Syntax/compile error blocks execution." : "None analyzed.",
        referenceTime: ref?.time ?? null,
        referenceSource: ref ? "Curated reference profile" : "No reference profile available",
      },
      space: {
        auxiliary: "Undetermined",
        recursionStack: "Undetermined",
        dataStructures: [],
        memoryBottlenecks: "Not analyzed.",
        inputOutputNote: "Auxiliary space excludes input and output storage.",
      },
      referenceSpace: ref?.space ?? null,
      benchmark,
      improvement: null,
      analyzedAt: nowIso,
    };
  }

  const estimatedTime = estimateTimeComplexity(req.code);
  const spaceReport = estimateSpaceComplexity(req.code);
  const maxLoopDepth = computeMaxLoopDepth(stripped);

  const userRank = complexityRank(estimatedTime);
  const refRank = ref ? complexityRank(ref.time) : null;

  let dominantOperations = "Single-pass or direct expression evaluation.";
  if (maxLoopDepth >= 3) dominantOperations = "Triple-nested loop iteration.";
  else if (maxLoopDepth === 2) dominantOperations = "Nested loop iteration over the input.";
  else if (/\.sort\b|\bsort\(|\bsorted\(/i.test(stripped)) dominantOperations = "Sorting operation dominates runtime.";
  else if (estimatedTime === "O(log n)") dominantOperations = "Repeated halving / midpoint narrowing.";
  else if (estimatedTime === "O(2ⁿ)") dominantOperations = "Branching recursion without detected memoization.";
  else if (estimatedTime === "O(n)") dominantOperations = "Linear traversal over the input.";

  const bottlenecks =
    estimatedTime === "O(2ⁿ)"
      ? "Repeated overlapping subproblems cause exponential blowup."
      : maxLoopDepth >= 2 && refRank !== null && refRank <= 2
        ? "Nested iteration performs redundant comparisons across elements."
        : /\.sort\b|\bsort\(/i.test(stripped) && refRank !== null && refRank <= 2
          ? "Sorting introduces an extra O(log n) factor over a linear scan."
          : "No severe static bottleneck detected.";

  const timeReport: TimeComplexityReport = {
    estimated: estimatedTime,
    dominantOperations,
    inputImplications: buildInputImplications(estimatedTime),
    bottlenecks,
    referenceTime: ref?.time ?? null,
    referenceSource: ref ? "Curated DSA Compass reference" : "No curated reference registered",
  };

  // Compare user complexity against curated reference strictly with honest states
  let qualityState: SolutionQualityState = "cannot-determine";
  let qualityLabel: SolutionIntelligenceReport["qualityLabel"] = "Cannot Determine";
  let optimalityVerdict: OptimalityVerdict = "NOT ENOUGH EVIDENCE";
  let optimalityReason =
    "No curated reference complexity exists or no test run has confirmed behavior yet.";
  let qualitySummary = optimalityReason;
  let improvement: OptimizationHint | null = null;

  const hasFailingTests = hasTestCounts && !req.allPassed;

  if (ref && userRank !== null && refRank !== null) {
    const gap = userRank - refRank;

    if (gap >= 2 || (estimatedTime === "O(2ⁿ)" && refRank <= 4)) {
      qualityState = "inefficient";
      qualityLabel = "Inefficient";
      optimalityVerdict = "SUBOPTIMAL";
      optimalityReason = `Estimated ${estimatedTime} exceeds the curated ${ref.time} reference approach significantly. ${ref.constraintNote}`;
      qualitySummary = `Estimated ${estimatedTime} may time out on large constraints (reference: ${ref.time}).`;
      improvement = {
        whatIsInefficient: dominantOperations,
        whyItHappens: bottlenecks,
        suggestedPattern: ref.pattern,
        timeBeforeAfter: `${estimatedTime} → ${ref.time}`,
        spaceBeforeAfter: `${spaceReport.auxiliary} → ${ref.space}`,
        reasoning: `Switching to ${ref.pattern} avoids repeated work so runtime scales closer to ${ref.time} under the problem constraints.`,
        relatedResources: buildRelatedResources(ref.patternSlug),
      };
    } else if (gap === 1) {
      qualityState = "can-improve";
      qualityLabel = "Can Improve";
      optimalityVerdict = "SUBOPTIMAL";
      optimalityReason = `Estimated ${estimatedTime} is one asymptotic tier above the curated ${ref.time} approach.`;
      qualitySummary = `Working direction, but a faster ${ref.time} approach exists.`;
      improvement = {
        whatIsInefficient: dominantOperations,
        whyItHappens: bottlenecks,
        suggestedPattern: ref.pattern,
        timeBeforeAfter: `${estimatedTime} → ${ref.time}`,
        spaceBeforeAfter: `${spaceReport.auxiliary} → ${ref.space}`,
        reasoning: `Applying ${ref.pattern} eliminates the extra pass/sorting factor and brings complexity down to ${ref.time}.`,
        relatedResources: buildRelatedResources(ref.patternSlug),
      };
    } else if (gap <= 0) {
      if (hasFailingTests) {
        qualityState = "good";
        qualityLabel = "Good";
        optimalityVerdict = "NOT ENOUGH EVIDENCE";
        optimalityReason = `Static complexity (${estimatedTime}) aligns with reference (${ref.time}), but ${testsFailed} practice case(s) still fail — correctness is not established.`;
        qualitySummary = `Time complexity looks aligned (${estimatedTime}), though failing tests remain.`;
      } else if (req.allPassed || req.trustedJudgeAccepted) {
        if (spaceReport.auxiliary === "O(n)" && ref.space === "O(1)") {
          qualityState = "good";
          qualityLabel = "Good";
          optimalityVerdict = "NEAR OPTIMAL";
          optimalityReason = `Matches reference time (${ref.time}), but uses ${spaceReport.auxiliary} auxiliary space where ${ref.space} is achievable.`;
          qualitySummary = `Optimal time (${estimatedTime}); minor auxiliary space optimization available.`;
          improvement = {
            whatIsInefficient: `Uses ${spaceReport.auxiliary} auxiliary memory.`,
            whyItHappens: spaceReport.memoryBottlenecks,
            suggestedPattern: ref.pattern,
            timeBeforeAfter: `${estimatedTime} → ${ref.time}`,
            spaceBeforeAfter: `${spaceReport.auxiliary} → ${ref.space}`,
            reasoning: "Maintain only constant rolling state instead of storing full history.",
            relatedResources: buildRelatedResources(ref.patternSlug),
          };
        } else {
          qualityState = "excellent";
          qualityLabel = "Excellent";
          optimalityVerdict = req.trustedJudgeAccepted ? "OPTIMAL" : "NEAR OPTIMAL";
          optimalityReason = req.trustedJudgeAccepted
            ? `Judge-accepted and matches curated ${ref.time} time / ${ref.space} space complexity.`
            : `Matches curated ${ref.time} time / ${ref.space} space on visible practice tests (full optimality awaits a trusted server judge).`;
          qualitySummary = req.trustedJudgeAccepted
            ? `Optimal ${estimatedTime} time and ${spaceReport.auxiliary} auxiliary space.`
            : `Strong ${estimatedTime} approach on local practice tests (unverified by server judge).`;
        }
      } else {
        qualityState = "cannot-determine";
        qualityLabel = "Cannot Determine";
        optimalityVerdict = "NOT ENOUGH EVIDENCE";
        optimalityReason = `Static complexity (${estimatedTime}) aligns with reference (${ref.time}), but run the tests first to gather correctness evidence.`;
        qualitySummary = `Run practice tests to pair ${estimatedTime} static analysis with test evidence.`;
      }
    }
  } else {
    qualitySummary = `Static heuristic estimates ${estimatedTime} time and ${spaceReport.auxiliary} auxiliary space; no curated reference complexity is registered for this problem.`;
  }

  return {
    qualityState,
    qualityLabel,
    qualitySummary,
    optimalityVerdict,
    optimalityReason,
    analysisMethod,
    correctness,
    time: timeReport,
    space: spaceReport,
    referenceSpace: ref?.space ?? null,
    benchmark,
    improvement,
    analyzedAt: nowIso,
  };
}
