import { buildSolutionIntelligenceReport } from "@/lib/runner/solution-intelligence";
import type { FaangQuestionProfile } from "./faang-question-bank";

export type HiringSignal = "strong-hire" | "lean-hire" | "borderline" | "no-hire";

export type OptimalityConclusion =
  | "best-method"
  | "could-be-better"
  | "needs-correctness"
  | "insufficient-evidence";

export type RubricStatus = "strong" | "solid" | "partial" | "weak";

export interface RubricDimension {
  label: string;
  status: RubricStatus;
  detail: string;
}

export interface RecruiterEvaluationInput {
  problemSlug: string;
  problemTitle: string;
  profile: FaangQuestionProfile;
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
  explanation: string;
  statedTimeComplexity?: string;
  statedSpaceComplexity?: string;
  edgeCasesMentioned?: string;
  hintsUsed?: boolean;
}

export interface RecruiterEvaluation {
  hiringSignal: HiringSignal;
  hiringLabel: "Strong Hire Signal" | "Lean Hire" | "Borderline — Needs Work" | "No Hire Signal";
  optimalityConclusion: OptimalityConclusion;
  optimalityHeadline: string;
  recruiterMessage: string;
  dimensions: RubricDimension[];
  codeHighlights: {
    estimatedTime: string;
    estimatedSpace: string;
    optimalTime: string;
    optimalSpace: string;
    optimalPattern: string;
    testsPassed: number | null;
    testsTotal: number | null;
    compiled: boolean | null;
  };
  explanationHighlights: {
    wordCount: number;
    matchedConcepts: string[];
    mentionedProcess: boolean;
    mentionedTradeoffs: boolean;
    statedTimeMatches: boolean | null;
    statedSpaceMatches: boolean | null;
    edgeCasesCovered: number;
  };
  strengths: string[];
  improvements: string[];
  followUpQuestion: string;
  evaluationDisclaimer: string;
  evaluatedAt: string;
}

export interface CombinedInterviewDebrief {
  overallSignal: HiringSignal;
  overallLabel: string;
  summary: string;
  evaluatedCount: number;
  totalQuestions: number;
  actionItems: string[];
}

const COMPLEXITY_RANK: Record<string, number> = {
  "o(1)": 0,
  "o(logn)": 1,
  "o(n)": 2,
  "o(nlogn)": 3,
  "o(n^2)": 4,
  "o(n2)": 4,
  "o(n²)": 4,
  "o(n^3)": 5,
  "o(n3)": 5,
  "o(n³)": 5,
  "o(2^n)": 6,
  "o(2n)": 6,
  "o(2ⁿ)": 6,
  "o(nlogk)": 3,
  "o(min(n,k))": 2,
};

function normalizeComplexityToken(raw?: string): string {
  if (!raw) return "";
  return raw
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/ⁿ/g, "^n")
    .replace(/×|\*/g, "");
}

function complexityRank(raw?: string): number | null {
  const norm = normalizeComplexityToken(raw);
  if (!norm) return null;
  if (norm in COMPLEXITY_RANK) return COMPLEXITY_RANK[norm]!;
  if (norm.includes("n^3")) return 5;
  if (norm.includes("n^2")) return 4;
  if (norm.includes("2^n")) return 6;
  if (norm.includes("nlogn") || norm.includes("nlogk")) return 3;
  if (norm.includes("logn")) return 1;
  if (norm.includes("o(n)") || norm.includes("o(k)") || norm.includes("o(m+n)") || norm.includes("o(mn)") || norm.includes("o(v+e)")) return 2;
  if (norm.includes("o(1)")) return 0;
  return null;
}

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Evaluates a mock interview attempt using static code analysis plus a
 * transparent, structured FAANG-style communication & optimality rubric.
 * Never claims to be a live human recruiter or external LLM verdict.
 */
export function evaluateInterviewAttempt(input: RecruiterEvaluationInput): RecruiterEvaluation {
  const intel = buildSolutionIntelligenceReport({
    problemSlug: input.problemSlug,
    code: input.code,
    starterCode: input.starterCode,
    languageLabel: input.languageLabel,
    compiled: input.compiled,
    compileError: input.compileError,
    allPassed: input.allPassed,
    totalPassed: input.totalPassed,
    totalCount: input.totalCount,
    durationMs: input.durationMs,
    isRemoteCompilerOnly: input.isRemoteCompilerOnly,
  });

  const combinedExplanation = [
    input.explanation.trim(),
    input.edgeCasesMentioned?.trim() ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  const expLower = combinedExplanation.toLowerCase();
  const wordCount = countWords(input.explanation);
  const edgeWordCount = countWords(input.edgeCasesMentioned ?? "");

  const matchedConcepts = input.profile.keyConcepts.filter((kw) =>
    expLower.includes(kw.toLowerCase())
  );

  const mentionedProcess =
    /\b(first|then|next|step|iterate|loop|maintain|initialize|track|update|return|finally|traverse|scan|expand|shrink|push|pop|sort|check)\b/i.test(
      input.explanation
    );
  const mentionedTradeoffs =
    /\b(instead of|brute|trade[- ]?off|better than|avoid|rather than|saves?|optimi[sz]|space|memory|time|worse|faster|slower)\b/i.test(
      input.explanation
    );

  const edgeSignalsRegex =
    /\b(empty|null|zero|0|single|duplicate|negative|overflow|skew|cycle|bound|length|missing|equal|tie|none|invalid|same|one element|no valid)\b/gi;
  const edgeMatches = new Set(
    (combinedExplanation.match(edgeSignalsRegex) ?? []).map((m) => m.toLowerCase())
  );
  const edgeCasesCovered = edgeMatches.size;

  const actualTimeRank =
    intel.time.estimated !== "Undetermined" ? complexityRank(intel.time.estimated) : null;
  const optimalTimeRank = complexityRank(input.profile.optimalTime);
  const actualSpaceRank =
    intel.space.auxiliary !== "Undetermined" ? complexityRank(intel.space.auxiliary) : null;
  const optimalSpaceRank = complexityRank(input.profile.optimalSpace);

  const statedTimeRank = complexityRank(input.statedTimeComplexity);
  const statedSpaceRank = complexityRank(input.statedSpaceComplexity);

  const statedTimeMatches =
    statedTimeRank !== null && actualTimeRank !== null ? statedTimeRank === actualTimeRank : null;
  const statedSpaceMatches =
    statedSpaceRank !== null && actualSpaceRank !== null ? statedSpaceRank === actualSpaceRank : null;

  const hasMeaningfulCode =
    intel.time.estimated !== "Undetermined" || input.compiled === false;
  const hasTests =
    typeof input.totalCount === "number" &&
    input.totalCount > 0 &&
    typeof input.totalPassed === "number";
  const allVisiblePassed = Boolean(hasTests && input.allPassed);
  const someTestsFailed = Boolean(hasTests && !input.allPassed);

  // Optimality conclusion based on actual code vs FAANG reference
  let optimalityConclusion: OptimalityConclusion = "insufficient-evidence";
  let optimalityHeadline = "Write code and run tests for an optimality conclusion";

  if (!hasMeaningfulCode) {
    optimalityConclusion = "insufficient-evidence";
    optimalityHeadline = "Starter code not updated yet — submit your approach";
  } else if (input.compiled === false) {
    optimalityConclusion = "needs-correctness";
    optimalityHeadline = "Fix compilation / syntax errors before judging optimality";
  } else if (someTestsFailed) {
    optimalityConclusion = "needs-correctness";
    optimalityHeadline = `Correctness gap: ${input.totalPassed}/${input.totalCount} visible tests passed`;
  } else if (!allVisiblePassed) {
    optimalityConclusion = "insufficient-evidence";
    optimalityHeadline = "Run Compile & Run to verify correctness before judging optimality";
  } else if (actualTimeRank !== null && optimalTimeRank !== null) {
    const timeGap = actualTimeRank - optimalTimeRank;
    const spaceGap =
      actualSpaceRank !== null && optimalSpaceRank !== null
        ? actualSpaceRank - optimalSpaceRank
        : 0;

    if (timeGap <= 0 && spaceGap <= 0) {
      optimalityConclusion = "best-method";
      optimalityHeadline = `Best / optimal method — matches ${input.profile.optimalTime} time & ${input.profile.optimalSpace} space`;
    } else if (timeGap <= 0 && spaceGap > 0) {
      optimalityConclusion = "could-be-better";
      optimalityHeadline = `Optimal time (${intel.time.estimated}), but space can tighten to ${input.profile.optimalSpace}`;
    } else {
      optimalityConclusion = "could-be-better";
      optimalityHeadline = `Can be done better — ${intel.time.estimated} → ${input.profile.optimalTime} using ${input.profile.optimalPattern}`;
    }
  } else {
    optimalityConclusion = "best-method";
    optimalityHeadline = "All visible tests passed — strong candidate approach";
  }

  // Build 5 transparent rubric dimensions
  const correctnessStatus: RubricStatus = allVisiblePassed
    ? "strong"
    : input.compiled === true && !hasTests
      ? "partial"
      : someTestsFailed && (input.totalPassed ?? 0) > 0
        ? "partial"
        : "weak";
  const correctnessDetail = allVisiblePassed
    ? `Passed all ${input.totalCount}/${input.totalCount} visible practice tests (full hidden judge not run).`
    : input.compiled === false
      ? `Code failed to compile or threw a syntax error${input.compileError ? `: ${input.compileError}` : "."}`
      : someTestsFailed
        ? `Passed ${input.totalPassed}/${input.totalCount} visible tests — fix failing cases first.`
        : "Run Compile & Run to verify your implementation against the test cases.";

  const optimalityStatus: RubricStatus =
    optimalityConclusion === "best-method"
      ? "strong"
      : optimalityConclusion === "could-be-better"
        ? actualTimeRank !== null && optimalTimeRank !== null && actualTimeRank - optimalTimeRank >= 2
          ? "weak"
          : "partial"
        : optimalityConclusion === "needs-correctness"
          ? "weak"
          : "weak";
  const optimalityDetail =
    !hasMeaningfulCode
      ? `Target complexity: ${input.profile.optimalTime} time, ${input.profile.optimalSpace} space (${input.profile.optimalPattern}).`
      : optimalityConclusion === "best-method"
        ? `Estimated ${intel.time.estimated} time / ${intel.space.auxiliary} aux space aligns with the optimal ${input.profile.optimalPattern} approach.`
        : optimalityConclusion === "could-be-better"
          ? `Estimated ${intel.time.estimated} time / ${intel.space.auxiliary} aux space vs optimal ${input.profile.optimalTime} time / ${input.profile.optimalSpace} space (${input.profile.optimalPattern}).`
          : `Estimated ${intel.time.estimated} time; target is ${input.profile.optimalTime} (${input.profile.optimalPattern}) once correctness is fixed.`;

  const explanationStatus: RubricStatus =
    wordCount >= 35 && matchedConcepts.length >= 2 && mentionedProcess
      ? "strong"
      : wordCount >= 18 && (matchedConcepts.length >= 1 || mentionedProcess)
        ? "solid"
        : wordCount >= 8
          ? "partial"
          : "weak";
  const explanationDetail =
    wordCount === 0
      ? "No written explanation yet. Walk through your idea, steps, and trade-offs."
      : explanationStatus === "strong"
        ? `Clear ${wordCount}-word walkthrough covering ${matchedConcepts.length} key concept(s)${mentionedTradeoffs ? " and trade-offs" : ""}.`
        : explanationStatus === "solid"
          ? `Good start (${wordCount} words), though adding ${mentionedTradeoffs ? "more step-by-step clarity" : "why this beats a brute-force alternative"} will strengthen your signal.`
          : `Brief explanation (${wordCount} words). Explain *why* you chose the data structure and trace a step-by-step example.`;

  const complexityStatus: RubricStatus =
    statedTimeMatches === true && (statedSpaceMatches === true || !input.statedSpaceComplexity?.trim())
      ? "strong"
      : statedTimeMatches === true || statedSpaceMatches === true
        ? "partial"
        : !input.statedTimeComplexity?.trim() && !input.statedSpaceComplexity?.trim()
          ? "partial"
          : "weak";
  const complexityDetail =
    !input.statedTimeComplexity?.trim() && !input.statedSpaceComplexity?.trim()
      ? `State your Big-O time & space (static estimate: ${intel.time.estimated} time, ${intel.space.auxiliary} aux space).`
      : statedTimeMatches === false
        ? `You stated ${input.statedTimeComplexity}, but static inspection suggests ${intel.time.estimated} — double-check your loop/recursion bounds.`
        : statedSpaceMatches === false
          ? `Time matches (${input.statedTimeComplexity}), but stated space (${input.statedSpaceComplexity}) differs from estimated ${intel.space.auxiliary} auxiliary space.`
          : `Your stated complexity aligns with static analysis (${intel.time.estimated} time, ${intel.space.auxiliary} aux space).`;

  const edgeStatus: RubricStatus =
    edgeCasesCovered >= 2 || (edgeCasesCovered >= 1 && edgeWordCount >= 6)
      ? "strong"
      : edgeCasesCovered === 1
        ? "partial"
        : "weak";
  const edgeDetail =
    edgeStatus === "strong"
      ? `Identified ${edgeCasesCovered} relevant edge-case signal(s).`
      : `Call out edge cases such as: ${input.profile.edgeCases.slice(0, 2).join(", ")}.`;

  const dimensions: RubricDimension[] = [
    { label: "Code Correctness", status: correctnessStatus, detail: correctnessDetail },
    { label: "Algorithmic Optimality", status: optimalityStatus, detail: optimalityDetail },
    { label: "Explanation & Process", status: explanationStatus, detail: explanationDetail },
    { label: "Complexity Accuracy", status: complexityStatus, detail: complexityDetail },
    { label: "Edge-Case Awareness", status: edgeStatus, detail: edgeDetail },
  ];

  // Overall hiring signal (strict & honest: never Strong Hire without passing tests + optimal + explanation)
  let hiringSignal: HiringSignal = "no-hire";
  if (
    allVisiblePassed &&
    optimalityConclusion === "best-method" &&
    (explanationStatus === "strong" || explanationStatus === "solid") &&
    statedTimeMatches !== false &&
    !input.hintsUsed
  ) {
    hiringSignal =
      explanationStatus === "strong" && edgeStatus !== "weak" ? "strong-hire" : "lean-hire";
  } else if (
    allVisiblePassed &&
    (optimalityConclusion === "best-method" ||
      (optimalityConclusion === "could-be-better" &&
        (explanationStatus === "strong" || explanationStatus === "solid")))
  ) {
    hiringSignal =
      optimalityConclusion === "best-method" && wordCount >= 12 ? "lean-hire" : "borderline";
  } else if (
    (allVisiblePassed && wordCount === 0) ||
    (someTestsFailed && (input.totalPassed ?? 0) > 0 && wordCount >= 10) ||
    (input.compiled === true && !hasTests && wordCount >= 15)
  ) {
    hiringSignal = "borderline";
  } else {
    hiringSignal = "no-hire";
  }

  const hiringLabels: Record<HiringSignal, RecruiterEvaluation["hiringLabel"]> = {
    "strong-hire": "Strong Hire Signal",
    "lean-hire": "Lean Hire",
    borderline: "Borderline — Needs Work",
    "no-hire": "No Hire Signal",
  };

  // Strengths & Improvements
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (allVisiblePassed) {
    strengths.push(`All ${input.totalCount} visible practice test cases passed cleanly.`);
  } else if (input.compiled === false) {
    improvements.push("Resolve syntax or compilation errors before submitting to an interviewer.");
  } else if (someTestsFailed) {
    improvements.push(
      `Debug the ${input.totalCount! - input.totalPassed!} failing visible test case(s) using the red/green output diff.`
    );
  } else {
    improvements.push("Run Compile & Run so your code is verified against the test suite.");
  }

  if (optimalityConclusion === "best-method") {
    strengths.push(
      `Optimal asymptotic direction (${input.profile.optimalTime} time / ${input.profile.optimalSpace} aux space).`
    );
  } else if (optimalityConclusion === "could-be-better") {
    improvements.push(
      `Optimize toward ${input.profile.optimalPattern} (${input.profile.optimalTime} time, ${input.profile.optimalSpace} aux space).`
    );
  }

  if (explanationStatus === "strong" || explanationStatus === "solid") {
    strengths.push(
      `Explained your reasoning${matchedConcepts.length ? ` using key ideas (${matchedConcepts.slice(0, 3).join(", ")})` : ""}.`
    );
  } else {
    improvements.push(
      "Narrate your thought process aloud: core intuition, step-by-step trace, and why you rejected brute force."
    );
  }

  if (statedTimeMatches === true) {
    strengths.push(`Accurately identified ${input.statedTimeComplexity} time complexity.`);
  } else if (statedTimeMatches === false) {
    improvements.push(
      `Re-evaluate your time complexity claim (${input.statedTimeComplexity} stated vs ${intel.time.estimated} estimated).`
    );
  } else if (!input.statedTimeComplexity?.trim()) {
    improvements.push("Explicitly state both time and auxiliary space complexity.");
  }

  if (edgeStatus === "strong") {
    strengths.push("Proactively thought through boundary and edge cases.");
  } else {
    improvements.push(`Call out edge cases: ${input.profile.edgeCases.slice(0, 2).join(" & ")}.`);
  }

  if (input.hintsUsed) {
    improvements.push(
      "Re-attempt this problem cleanly later without opening hints to confirm independent recall."
    );
  }

  // Construct natural, professional recruiter response
  const sentences: string[] = [];

  if (!hasMeaningfulCode && wordCount === 0) {
    sentences.push(
      `For "${input.problemTitle}", I don't have enough to evaluate yet — write your solution in the compiler, run the visible tests, and walk me through your approach in this panel.`
    );
  } else if (hiringSignal === "strong-hire") {
    sentences.push(
      `Strong round on "${input.problemTitle}". Your code passes all visible practice cases and uses the best asymptotic approach here (${intel.time.estimated} time, ${intel.space.auxiliary} auxiliary space).`
    );
    sentences.push(
      `Just as important, your explanation clearly articulated the process${matchedConcepts.length ? ` (especially ${matchedConcepts.slice(0, 2).join(" and ")})` : ""} and stayed consistent with your implementation.`
    );
  } else if (hiringSignal === "lean-hire") {
    sentences.push(
      `Solid work on "${input.problemTitle}". This is the right ${input.profile.optimalPattern} approach and your visible tests pass with ${intel.time.estimated} time complexity.`
    );
    if (input.hintsUsed) {
      sentences.push(
        `Since you used a hint during the session, my main bar-raiser note is to practice driving to this invariant independently.`
      );
    } else if (improvements[0]) {
      sentences.push(`To turn this into a Strong Hire signal: ${improvements[0]}`);
    }
  } else if (optimalityConclusion === "could-be-better") {
    sentences.push(
      `Thanks for walking me through "${input.problemTitle}". Getting a working pass is a good baseline, ${allVisiblePassed ? "and all visible cases pass" : "though there are still correctness items to tighten"}.`
    );
    sentences.push(
      `However, this is not the best method we'd look for in a FAANG loop: your code looks closer to ${intel.time.estimated} time / ${intel.space.auxiliary} aux space, whereas the optimal solution achieves ${input.profile.optimalTime} time / ${input.profile.optimalSpace} aux space using ${input.profile.optimalPattern}.`
    );
    if (statedTimeMatches === false) {
      sentences.push(
        `Also note that you stated ${input.statedTimeComplexity}, while your code behaves more like ${intel.time.estimated} — accurately reading your own complexity is critical in real interviews.`
      );
    }
    if (wordCount < 15) {
      sentences.push(
        `In addition, expand your explanation to describe step-by-step why your data structure works and what trade-offs it makes.`
      );
    }
  } else if (allVisiblePassed && wordCount === 0) {
    sentences.push(
      `Your code for "${input.problemTitle}" passes the visible practice cases and looks optimal (${intel.time.estimated} time).`
    );
    sentences.push(
      `In a real FAANG interview, though, silent coding isn't enough for a hire signal — I need you to explain your approach, complexity, and edge cases so I can follow your reasoning.`
    );
  } else {
    sentences.push(
      `Thanks for attempting "${input.problemTitle}". Right now I cannot issue a hire signal yet because ${
        input.compiled === false
          ? "the code has syntax or compilation errors"
          : someTestsFailed
            ? `only ${input.totalPassed} of ${input.totalCount} visible tests are passing`
            : "the implementation hasn't been run and verified yet"
      }.`
    );
    if (statedTimeMatches === false) {
      sentences.push(
        `Your stated time complexity (${input.statedTimeComplexity}) also does not match the code structure (estimated ${intel.time.estimated}).`
      );
    }
    sentences.push(
      `Focus first on correctness and clearly narrating each step; the target direction to study is ${input.profile.optimalPattern} (${input.profile.optimalTime} time, ${input.profile.optimalSpace} aux space).`
    );
  }

  return {
    hiringSignal,
    hiringLabel: hiringLabels[hiringSignal],
    optimalityConclusion,
    optimalityHeadline,
    recruiterMessage: sentences.join(" "),
    dimensions,
    codeHighlights: {
      estimatedTime: intel.time.estimated,
      estimatedSpace: intel.space.auxiliary,
      optimalTime: input.profile.optimalTime,
      optimalSpace: input.profile.optimalSpace,
      optimalPattern: input.profile.optimalPattern,
      testsPassed: intel.correctness.testsPassed,
      testsTotal: intel.correctness.testsTotal,
      compiled: input.compiled ?? null,
    },
    explanationHighlights: {
      wordCount,
      matchedConcepts,
      mentionedProcess,
      mentionedTradeoffs,
      statedTimeMatches,
      statedSpaceMatches,
      edgeCasesCovered,
    },
    strengths,
    improvements,
    followUpQuestion: input.profile.followUpQuestion,
    evaluationDisclaimer:
      "Evaluated locally via static code heuristics + structured FAANG interview rubric (self-practice feedback, not an external LLM or official hiring verdict).",
    evaluatedAt: new Date().toISOString(),
  };
}

export function buildCombinedInterviewDebrief(
  evaluations: RecruiterEvaluation[],
  totalQuestions: number,
  elapsedSeconds: number,
  durationMinutes: number
): CombinedInterviewDebrief {
  const signalScore: Record<HiringSignal, number> = {
    "strong-hire": 3,
    "lean-hire": 2,
    borderline: 1,
    "no-hire": 0,
  };

  if (evaluations.length === 0) {
    return {
      overallSignal: "no-hire",
      overallLabel: "Not Yet Evaluated",
      summary:
        "No questions were judged in this session yet. Write code, explain your process, and click Judge Code & Explanation on each question to receive a recruiter debrief.",
      evaluatedCount: 0,
      totalQuestions,
      actionItems: [
        "Attempt both questions inside the interview compiler and run the visible tests.",
        "Write a concise walkthrough explaining your data structure, invariant, complexity, and edge cases.",
      ],
    };
  }

  const totalScore = evaluations.reduce((sum, ev) => sum + signalScore[ev.hiringSignal], 0);
  const avg = totalScore / totalQuestions;

  let overallSignal: HiringSignal = "no-hire";
  let overallLabel = "No Hire Signal — Keep Practising";
  if (avg >= 2.5) {
    overallSignal = "strong-hire";
    overallLabel = "Strong Hire Signal (Practice Loop)";
  } else if (avg >= 1.75) {
    overallSignal = "lean-hire";
    overallLabel = "Lean Hire (Practice Loop)";
  } else if (avg >= 0.9) {
    overallSignal = "borderline";
    overallLabel = "Borderline — Keep Refining";
  }

  const minsUsed = Math.round(elapsedSeconds / 60);
  const optimalCount = evaluations.filter((e) => e.optimalityConclusion === "best-method").length;

  const summary = `You evaluated ${evaluations.length}/${totalQuestions} question(s) in ${minsUsed} of ${durationMinutes} min. ${optimalCount} matched the optimal reference complexity; overall practice signal is ${overallLabel}.`;

  const actionItems = Array.from(
    new Set(evaluations.flatMap((e) => e.improvements).filter(Boolean))
  ).slice(0, 4);

  return {
    overallSignal,
    overallLabel,
    summary,
    evaluatedCount: evaluations.length,
    totalQuestions,
    actionItems,
  };
}
