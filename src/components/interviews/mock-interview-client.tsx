"use client";

import React, { useState, useEffect, useMemo, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  TimerIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  RotateCcwIcon,
  ExternalLinkIcon,
  CodeIcon,
} from "@/components/ui/icons";
import {
  ProblemTerminal,
  type ProblemTerminalSnapshot,
} from "@/components/problems/problem-terminal";
import { getProblemRunnerConfig } from "@/lib/data/problem-testcases";
import {
  pickRandomFaangPair,
  type InterviewMode,
  type PickedInterviewQuestion,
} from "@/lib/interviews/faang-question-bank";
import {
  buildCombinedInterviewDebrief,
  evaluateInterviewAttempt,
  type HiringSignal,
  type RecruiterEvaluation,
  type RubricStatus,
} from "@/lib/interviews/recruiter-evaluator";
import {
  getScopedKey,
  safeGetStorageItem,
  safeSetStorageItem,
  subscribeActiveStorageScope,
} from "@/lib/storage/account-storage";

interface SessionQuestionState {
  question: PickedInterviewQuestion;
  hintsUsed: boolean;
  explanation: string;
  statedTime: string;
  statedSpace: string;
  edgeCases: string;
  snapshot: ProblemTerminalSnapshot | null;
  evaluation: RecruiterEvaluation | null;
  evaluatedStale: boolean;
}

interface CompletedInterviewRecord {
  id: string;
  completedAt: string;
  durationMinutes: number;
  elapsedSeconds: number;
  attemptedCount: number;
  totalProblems: number;
  hintsUsedCount: number;
  overallSignal?: HiringSignal;
  overallLabel?: string;
  reflection: string;
  problems: Array<{
    slug: string;
    title: string;
    attempted: boolean;
    hintsUsed: boolean;
    hiringSignal?: HiringSignal;
    optimalityConclusion?: string;
  }>;
}

const INTERVIEW_HISTORY_BASE_KEY = "dsa-compass-mock-interviews";
const INTERVIEW_HISTORY_EVENT = "dsa-compass-mock-interviews-change";
const MAX_SAVED_SESSIONS = 20;

const MODE_OPTIONS: Array<{ value: InterviewMode; label: string; description: string }> = [
  {
    value: "faang",
    label: "FAANG Loop (1 Medium + 1 Hard)",
    description: "Realistic two-question interview mix drawn randomly across different patterns.",
  },
  {
    value: "faang-medium",
    label: "2 Random Mediums",
    description: "Classic phone-screen intensity focusing on speed, optimality, and clarity.",
  },
  {
    value: "faang-hard",
    label: "2 Random Hards",
    description: "Bar-raiser stress test with challenging optimization and edge cases.",
  },
  {
    value: "mixed-classic",
    label: "Mixed Random Pair",
    description: "Any two distinct runnable FAANG-level problems from separate topics.",
  },
];

const COMPLEXITY_SUGGESTIONS = [
  "O(1)",
  "O(log n)",
  "O(n)",
  "O(n log k)",
  "O(n log n)",
  "O(n²)",
  "O(n³)",
  "O(2ⁿ)",
];

const SIGNAL_BADGE_VARIANT: Record<HiringSignal, "success" | "brand" | "warning" | "danger"> = {
  "strong-hire": "success",
  "lean-hire": "brand",
  borderline: "warning",
  "no-hire": "danger",
};

const RUBRIC_DOT: Record<RubricStatus, string> = {
  strong: "bg-emerald-500",
  solid: "bg-teal-500",
  partial: "bg-amber-500",
  weak: "bg-rose-500",
};

function subscribeHistory(cb: () => void) {
  const unsub = subscribeActiveStorageScope(cb);
  window.addEventListener(INTERVIEW_HISTORY_EVENT, cb);
  return () => {
    unsub();
    window.removeEventListener(INTERVIEW_HISTORY_EVENT, cb);
  };
}

function readHistory(): CompletedInterviewRecord[] {
  const raw = safeGetStorageItem(getScopedKey(INTERVIEW_HISTORY_BASE_KEY));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CompletedInterviewRecord[]) : [];
  } catch {
    return [];
  }
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function createInitialStates(questions: PickedInterviewQuestion[]): SessionQuestionState[] {
  return questions.map((question) => ({
    question,
    hintsUsed: false,
    explanation: "",
    statedTime: "",
    statedSpace: "",
    edgeCases: "",
    snapshot: null,
    evaluation: null,
    evaluatedStale: false,
  }));
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
}

export function MockInterviewClient() {
  const [phase, setPhase] = useState<"setup" | "active" | "review">("setup");
  const [mode, setMode] = useState<InterviewMode>("faang");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [endsAtMs, setEndsAtMs] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [finishedElapsedSeconds, setFinishedElapsedSeconds] = useState<number | null>(null);
  const [items, setItems] = useState<SessionQuestionState[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reflection, setReflection] = useState("");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const historyRaw = useSyncExternalStore(
    subscribeHistory,
    () => JSON.stringify(readHistory()),
    () => "[]"
  );
  const pastSessions = useMemo<CompletedInterviewRecord[]>(() => {
    try {
      return JSON.parse(historyRaw) as CompletedInterviewRecord[];
    } catch {
      return [];
    }
  }, [historyRaw]);

  useEffect(() => {
    if (phase !== "active" || endsAtMs === null) return;

    const syncClock = () => {
      const remaining = Math.max(0, Math.ceil((endsAtMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        setPhase("review");
      }
    };

    const id = window.setInterval(syncClock, 500);
    document.addEventListener("visibilitychange", syncClock);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", syncClock);
    };
  }, [phase, endsAtMs]);

  const startSession = (overrideMode?: InterviewMode) => {
    const picked = pickRandomFaangPair(overrideMode ?? mode);
    const now = Date.now();
    setItems(createInitialStates(picked));
    setActiveIndex(0);
    setEndsAtMs(now + durationMinutes * 60_000);
    setSecondsLeft(durationMinutes * 60);
    setFinishedElapsedSeconds(null);
    setReflection("");
    setSavedNotice(null);
    setPhase("active");
  };

  const activeItem = items[activeIndex] ?? null;

  const activeRunnerConfig = useMemo(
    () => (activeItem ? getProblemRunnerConfig(activeItem.question.slug) : null),
    [activeItem]
  );

  const handleSnapshotChange = useCallback(
    (snapshot: ProblemTerminalSnapshot) => {
      setItems((prev) => {
        let changed = false;
        const next = prev.map((item) => {
          if (item.question.slug !== snapshot.problemSlug) return item;
          const prevSnap = item.snapshot;
          const isSame =
            prevSnap &&
            prevSnap.code === snapshot.code &&
            prevSnap.compiled === snapshot.compiled &&
            prevSnap.allPassed === snapshot.allPassed &&
            prevSnap.totalPassed === snapshot.totalPassed &&
            prevSnap.totalCount === snapshot.totalCount &&
            prevSnap.languageLabel === snapshot.languageLabel &&
            prevSnap.compileError === snapshot.compileError;
          if (isSame) return item;
          changed = true;
          return {
            ...item,
            snapshot,
            evaluatedStale: item.evaluation !== null,
          };
        });
        return changed ? next : prev;
      });
    },
    []
  );

  const handleHintOpen = useCallback((slug: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.question.slug === slug
          ? { ...item, hintsUsed: true, evaluatedStale: item.evaluation !== null }
          : item
      )
    );
  }, []);

  const updateActiveField = (
    patch: Partial<Pick<SessionQuestionState, "explanation" | "statedTime" | "statedSpace" | "edgeCases">>
  ) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === activeIndex
          ? { ...item, ...patch, evaluatedStale: item.evaluation !== null }
          : item
      )
    );
  };

  const judgeQuestion = (index: number) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const runner = getProblemRunnerConfig(item.question.slug);
        const snap = item.snapshot;
        const evaluation = evaluateInterviewAttempt({
          problemSlug: item.question.slug,
          problemTitle: item.question.title,
          profile: item.question.profile,
          code: snap?.code ?? runner?.starterCode ?? "",
          starterCode: snap?.starterCode ?? runner?.starterCode ?? "",
          languageLabel: snap?.languageLabel ?? "JavaScript",
          compiled: snap?.compiled,
          compileError: snap?.compileError,
          allPassed: snap?.allPassed,
          totalPassed: snap?.totalPassed,
          totalCount: snap?.totalCount,
          durationMs: snap?.durationMs,
          isRemoteCompilerOnly: snap?.isRemoteCompilerOnly,
          explanation: item.explanation,
          statedTimeComplexity: item.statedTime,
          statedSpaceComplexity: item.statedSpace,
          edgeCasesMentioned: item.edgeCases,
          hintsUsed: item.hintsUsed,
        });
        return { ...item, evaluation, evaluatedStale: false };
      })
    );
  };

  const finishAndReview = () => {
    // Auto-evaluate any question that has code edited or explanation written but wasn't judged yet
    setItems((prev) =>
      prev.map((item) => {
        if (item.evaluation && !item.evaluatedStale) return item;
        const runner = getProblemRunnerConfig(item.question.slug);
        const snap = item.snapshot;
        const codeChanged =
          snap && snap.code.trim() !== (snap.starterCode ?? "").trim();
        const hasExplanation = item.explanation.trim().length > 0;
        if (!codeChanged && !hasExplanation && !item.evaluation) return item;
        return {
          ...item,
          evaluation: evaluateInterviewAttempt({
            problemSlug: item.question.slug,
            problemTitle: item.question.title,
            profile: item.question.profile,
            code: snap?.code ?? runner?.starterCode ?? "",
            starterCode: snap?.starterCode ?? runner?.starterCode ?? "",
            languageLabel: snap?.languageLabel ?? "JavaScript",
            compiled: snap?.compiled,
            compileError: snap?.compileError,
            allPassed: snap?.allPassed,
            totalPassed: snap?.totalPassed,
            totalCount: snap?.totalCount,
            durationMs: snap?.durationMs,
            isRemoteCompilerOnly: snap?.isRemoteCompilerOnly,
            explanation: item.explanation,
            statedTimeComplexity: item.statedTime,
            statedSpaceComplexity: item.statedSpace,
            edgeCasesMentioned: item.edgeCases,
            hintsUsed: item.hintsUsed,
          }),
          evaluatedStale: false,
        };
      })
    );
    if (endsAtMs !== null) {
      const remaining = Math.max(0, Math.ceil((endsAtMs - Date.now()) / 1000));
      setFinishedElapsedSeconds(Math.max(0, durationMinutes * 60 - remaining));
    }
    setPhase("review");
  };

  const elapsedSeconds =
    finishedElapsedSeconds ?? Math.max(0, Math.min(durationMinutes * 60, durationMinutes * 60 - secondsLeft));

  const evaluatedList = useMemo(
    () => items.map((i) => i.evaluation).filter((e): e is RecruiterEvaluation => e !== null),
    [items]
  );
  const hintsCount = useMemo(() => items.filter((i) => i.hintsUsed).length, [items]);
  const attemptedCount = useMemo(
    () =>
      items.filter(
        (i) =>
          Boolean(i.snapshot?.compiled !== undefined) ||
          i.explanation.trim().length > 0 ||
          i.evaluation !== null
      ).length,
    [items]
  );

  const debrief = useMemo(
    () => buildCombinedInterviewDebrief(evaluatedList, items.length, elapsedSeconds, durationMinutes),
    [evaluatedList, items.length, elapsedSeconds, durationMinutes]
  );

  const saveSummary = () => {
    const record: CompletedInterviewRecord = {
      id: `mi-${Date.now()}`,
      completedAt: new Date().toISOString(),
      durationMinutes,
      elapsedSeconds,
      attemptedCount,
      totalProblems: items.length,
      hintsUsedCount: hintsCount,
      overallSignal: debrief.overallSignal,
      overallLabel: debrief.overallLabel,
      reflection: reflection.trim().slice(0, 2000),
      problems: items.map((i) => ({
        slug: i.question.slug,
        title: i.question.title,
        attempted:
          Boolean(i.snapshot?.compiled !== undefined) || i.explanation.trim().length > 0,
        hintsUsed: i.hintsUsed,
        hiringSignal: i.evaluation?.hiringSignal,
        optimalityConclusion: i.evaluation?.optimalityConclusion,
      })),
    };

    const next = [record, ...readHistory()].slice(0, MAX_SAVED_SESSIONS);
    const res = safeSetStorageItem(getScopedKey(INTERVIEW_HISTORY_BASE_KEY), JSON.stringify(next));
    if (res.ok) {
      window.dispatchEvent(new Event(INTERVIEW_HISTORY_EVENT));
      setSavedNotice("Session debrief saved locally (self-reported).");
    } else {
      setSavedNotice("Unable to save summary (storage unavailable or full).");
    }
  };

  // ---------------- SETUP SCREEN ----------------
  if (phase === "setup") {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="bg-[var(--bg-surface)] lg:col-span-7">
            <CardHeader>
              <div className="flex items-center gap-2">
                <TimerIcon size={18} className="text-[var(--brand-accent)]" />
                <CardTitle as="h2" className="text-lg">
                  Start a 2-Question FAANG Mock Interview
                </CardTitle>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Every session draws <strong>2 random, runnable FAANG-level problems</strong> from
                different patterns. Write and run code inside the embedded compiler, explain your
                process side-by-side, and receive a recruiter-style verdict evaluating both your
                code and explanation.
              </p>
            </CardHeader>
            <CardContent className="flex flex-col gap-5 text-sm">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {MODE_OPTIONS.map((opt) => {
                  const selected = mode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setMode(opt.value)}
                      className={`focus-ring flex cursor-pointer flex-col gap-1 rounded-[var(--radius-lg)] border p-3.5 text-left transition-all ${
                        selected
                          ? "border-[var(--brand-accent)] bg-[var(--brand-subtle)]/70 shadow-sm"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {opt.label}
                      </span>
                      <span className="text-[11px] leading-snug text-[var(--text-muted)]">
                        {opt.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-end gap-4">
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">Timer Duration</span>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-[var(--text-primary)]"
                  >
                    <option value={30}>30 min (Sprint)</option>
                    <option value={45}>45 min (Standard Loop)</option>
                    <option value={60}>60 min (Deep Dive)</option>
                    <option value={90}>90 min (Extended)</option>
                  </select>
                </label>

                <Button onClick={() => startSession()} size="md" trailingIcon={<ArrowRightIcon size={15} />}>
                  Start Timed Session
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[var(--bg-surface)] lg:col-span-5">
            <CardHeader>
              <CardTitle as="h2" className="text-base">
                How You&apos;re Judged (Just Like a Real Loop)
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-subtle)] font-mono text-[11px] font-bold text-[var(--brand-accent)]">
                  1
                </span>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">Code in the Compiler</p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
                    Run JavaScript, TypeScript, or Python 3 against visible practice tests (plus 10
                    compiled languages when an isolated judge is connected).
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-subtle)] font-mono text-[11px] font-bold text-[var(--brand-accent)]">
                  2
                </span>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    Explain Your Process Side-by-Side
                  </p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
                    Describe what you wrote, why you picked that data structure, your Big-O time &amp;
                    space complexity, and the edge cases you handled.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-subtle)] font-mono text-[11px] font-bold text-[var(--brand-accent)]">
                  3
                </span>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">Recruiter Verdict &amp; Conclusion</p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
                    Get an honest hire-signal conclusion telling you whether it&apos;s the{" "}
                    <strong>best/optimal method</strong> or how to optimize it, plus a realistic
                    follow-up question.
                  </p>
                </div>
              </div>
              <p className="pt-1 text-[11px] text-[var(--text-muted)]">
                Self-practice evaluation powered by static code analysis and a structured FAANG
                rubric (not an external LLM or official hiring decision).
              </p>
            </CardContent>
          </Card>
        </div>

        {pastSessions.length > 0 && (
          <Card className="bg-[var(--bg-surface)]">
            <CardHeader>
              <CardTitle as="h2" className="text-base">
                Recent Self-Reported Sessions ({pastSessions.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5 text-xs">
              {pastSessions.slice(0, 6).map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 px-3 py-2.5"
                >
                  <div className="flex flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {s.attemptedCount}/{s.totalProblems} attempted · {s.hintsUsedCount} hints
                      </span>
                      {s.overallSignal && s.overallLabel && (
                        <Badge variant={SIGNAL_BADGE_VARIANT[s.overallSignal]} size="sm">
                          {s.overallLabel}
                        </Badge>
                      )}
                    </div>
                    {s.reflection && (
                      <p className="line-clamp-1 text-[var(--text-muted)]">{s.reflection}</p>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {formatSeconds(s.elapsedSeconds)} / {s.durationMinutes}m ·{" "}
                    {s.completedAt.slice(0, 10)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ---------------- REVIEW SCREEN ----------------
  if (phase === "review") {
    return (
      <div className="flex flex-col gap-6">
        <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                  Session Complete · Recruiter Debrief
                </span>
                <Badge variant={SIGNAL_BADGE_VARIANT[debrief.overallSignal]} size="sm">
                  {debrief.overallLabel}
                </Badge>
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                Combined Interview Conclusion
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {debrief.summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral" size="sm">
                {formatSeconds(elapsedSeconds)} / {durationMinutes}:00
              </Badge>
              <Button size="sm" variant="outline" onClick={() => setPhase("active")}>
                Return to Code
              </Button>
              <Button size="sm" onClick={() => setPhase("setup")}>
                New Interview Pair
              </Button>
            </div>
          </div>

          {debrief.actionItems.length > 0 && (
            <div className="mt-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-4">
              <h3 className="mb-2 text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                Top Coaching Priorities Before Your Next Loop
              </h3>
              <ul className="space-y-1.5 text-xs text-[var(--text-primary)]">
                {debrief.actionItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 inline-block size-1.5 shrink-0 rounded-full bg-[var(--brand-accent)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {items.map((item, idx) => (
            <Card key={item.question.slug} className="bg-[var(--bg-surface)] p-5">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-subtle)] font-mono text-xs font-bold text-[var(--brand-accent)]">
                      Q{idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      {item.question.title}
                    </h3>
                    <Badge variant={item.question.difficulty} size="sm">
                      {item.question.difficulty.toUpperCase()}
                    </Badge>
                  </div>
                  {item.evaluation ? (
                    <Badge variant={SIGNAL_BADGE_VARIANT[item.evaluation.hiringSignal]} size="sm">
                      {item.evaluation.hiringLabel}
                    </Badge>
                  ) : (
                    <Badge variant="neutral" size="sm">
                      Not Evaluated
                    </Badge>
                  )}
                </div>

                {item.evaluation ? (
                  <>
                    <div
                      className={`rounded-[var(--radius-md)] border px-3 py-2 text-xs font-semibold ${
                        item.evaluation.optimalityConclusion === "best-method"
                          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : item.evaluation.optimalityConclusion === "could-be-better"
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                            : "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {item.evaluation.optimalityHeadline}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.evaluation.recruiterMessage}
                    </p>
                    <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3 font-mono text-[11px] text-[var(--text-muted)]">
                      Code: {item.evaluation.codeHighlights.estimatedTime} time ·{" "}
                      {item.evaluation.codeHighlights.estimatedSpace} aux space | Optimal:{" "}
                      {item.evaluation.codeHighlights.optimalTime} time ·{" "}
                      {item.evaluation.codeHighlights.optimalSpace} space (
                      {item.evaluation.codeHighlights.optimalPattern})
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      <strong className="text-[var(--text-primary)]">Follow-up:</strong>{" "}
                      {item.evaluation.followUpQuestion}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    No code or explanation submitted for this question.{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setPhase("active");
                      }}
                      className="font-semibold text-[var(--brand-accent)] hover:underline"
                    >
                      Open Question {idx + 1} →
                    </button>
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>

        <Card className="bg-[var(--bg-surface)]">
          <CardHeader>
            <CardTitle as="h3" className="text-base">
              Post-Session Reflection (Self-Reported)
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <textarea
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="What slowed you down? Which follow-up caught you off guard? What pattern will you drill next?"
              className="focus-ring w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm text-[var(--text-primary)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[var(--text-muted)]">
                {savedNotice ?? "Saved locally per account scope."}
              </span>
              <Button size="sm" onClick={saveSummary}>
                Save Session Summary
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---------------- ACTIVE INTERVIEW WORKSPACE ----------------
  if (!activeItem) return null;

  const activeWordCount = countWords(activeItem.explanation);
  const ev = activeItem.evaluation;
  const isLowTime = secondsLeft <= 300;

  return (
    <div className="flex flex-col gap-5">
      {/* Top Timer & Question Switcher Bar */}
      <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <TimerIcon
              size={20}
              className={isLowTime ? "text-rose-500" : "text-[var(--brand-accent)]"}
            />
            <div>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                Time Remaining
              </span>
              <p
                className={`font-mono text-xl font-bold tabular-nums ${
                  isLowTime ? "text-rose-500" : "text-[var(--text-primary)]"
                }`}
              >
                {formatSeconds(secondsLeft)}
              </p>
            </div>
          </div>

          {/* Question 1 / Question 2 Tabs */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Interview questions">
            {items.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const testsPassed = item.snapshot?.allPassed === true;
              return (
                <button
                  key={item.question.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className={`focus-ring flex cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs transition-all ${
                    isSelected
                      ? "border-[var(--brand-accent)] bg-[var(--brand-subtle)] font-semibold text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span className="font-mono text-[11px] text-[var(--brand-accent)]">
                    Q{idx + 1}
                  </span>
                  <span className="max-w-[160px] truncate">{item.question.title}</span>
                  <Badge variant={item.question.difficulty} size="sm">
                    {item.question.difficulty.slice(0, 3).toUpperCase()}
                  </Badge>
                  {testsPassed && (
                    <CheckCircleIcon size={13} className="text-emerald-500" aria-label="Tests passed" />
                  )}
                  {item.evaluation && (
                    <span
                      className={`inline-block size-2 rounded-full ${
                        item.evaluation.hiringSignal === "strong-hire"
                          ? "bg-emerald-500"
                          : item.evaluation.hiringSignal === "lean-hire"
                            ? "bg-teal-500"
                            : item.evaluation.hiringSignal === "borderline"
                              ? "bg-amber-500"
                              : "bg-rose-500"
                      }`}
                      title={item.evaluation.hiringLabel}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => startSession()}
              leadingIcon={<RotateCcwIcon size={13} />}
              title="Draw 2 new random FAANG-level problems"
            >
              Shuffle Pair
            </Button>
            <Button size="sm" variant="outline" onClick={finishAndReview}>
              Finish &amp; Review
            </Button>
          </div>
        </div>
      </Card>

      {/* Active Question Brief + Visible Sample Cases */}
      <Card className="bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                  Question {activeIndex + 1} of {items.length} · {activeItem.question.profile.interviewFocus}
                </span>
                <Badge variant={activeItem.question.difficulty} size="sm">
                  {activeItem.question.difficulty.toUpperCase()}
                </Badge>
                <Badge variant="neutral" size="sm">
                  {activeItem.question.topic}
                </Badge>
                {activeItem.hintsUsed && (
                  <Badge variant="warning" size="sm">
                    Hint Used
                  </Badge>
                )}
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                {activeItem.question.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <a
                href={activeItem.question.platformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--brand-border)]"
              >
                Full Prompt <ExternalLinkIcon size={12} />
              </a>
              <Link
                href={`/problems/${activeItem.question.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1.5 font-medium text-[var(--brand-accent)] hover:underline"
              >
                Open Page <ArrowRightIcon size={12} />
              </Link>
            </div>
          </div>

          {activeRunnerConfig && activeRunnerConfig.visibleTestCases.length > 0 && (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
              {activeRunnerConfig.visibleTestCases.slice(0, 3).map((tc, i) => (
                <div
                  key={tc.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/55 px-3 py-2 font-mono text-[11px]"
                >
                  <div className="mb-1 flex items-center justify-between text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    <span>Example {i + 1}</span>
                    {tc.label && <span className="truncate pl-2 normal-case">{tc.label}</span>}
                  </div>
                  <div className="truncate text-[var(--text-secondary)]">
                    <span className="text-[var(--text-muted)]">In: </span>
                    {tc.inputDisplay}
                  </div>
                  <div className="truncate text-[var(--status-success)]">
                    <span className="text-[var(--text-muted)]">Out: </span>
                    {tc.expectedDisplay}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* SIDE-BY-SIDE: Coding Compiler (Left) + Explanation & Recruiter Judge (Right) */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {/* Left: Embedded Sandboxed Code Compiler */}
        <div className="min-w-0 xl:col-span-7">
          <ProblemTerminal
            key={activeItem.question.slug}
            problemId={`interview-${activeItem.question.slug}`}
            problemSlug={activeItem.question.slug}
            problemTitle={activeItem.question.title}
            onSnapshotChange={handleSnapshotChange}
            onHintOpen={() => handleHintOpen(activeItem.question.slug)}
          />
        </div>

        {/* Right: Explain Your Process + Professional Recruiter Evaluation */}
        <aside className="flex flex-col gap-4 xl:sticky xl:top-4 xl:col-span-5">
          <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CodeIcon size={17} className="text-[var(--brand-accent)]" />
                  <CardTitle as="h3" className="text-base">
                    Explain Your Approach &amp; Process
                  </CardTitle>
                </div>
                <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-[var(--text-muted)]">
                  {activeWordCount} words
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Talk to your interviewer: explain <strong>what you wrote</strong>,{" "}
                <strong>why you chose it</strong>, step-by-step logic, and any trade-offs vs brute
                force.
              </p>
            </CardHeader>

            <CardContent className="flex flex-col gap-3.5 text-xs">
              <textarea
                rows={6}
                aria-label="Explain your approach and process"
                value={activeItem.explanation}
                onChange={(e) => updateActiveField({ explanation: e.target.value })}
                placeholder={`Walk me through your solution for ${activeItem.question.title}...\n\nExample structure:\n1. Intuition & why brute force is slow\n2. Data structure / invariant I maintain\n3. Step-by-step trace of the loop or recursion\n4. Why this handles edge cases cleanly`}
                className="focus-ring w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/75"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-[var(--text-secondary)]">
                    Your Time Complexity
                  </span>
                  <input
                    type="text"
                    list="interview-complexity-list"
                    value={activeItem.statedTime}
                    onChange={(e) => updateActiveField({ statedTime: e.target.value })}
                    placeholder="e.g., O(n)"
                    className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-[var(--text-secondary)]">
                    Your Space Complexity
                  </span>
                  <input
                    type="text"
                    list="interview-complexity-list"
                    value={activeItem.statedSpace}
                    onChange={(e) => updateActiveField({ statedSpace: e.target.value })}
                    placeholder="e.g., O(1)"
                    className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                  />
                </label>
                <datalist id="interview-complexity-list">
                  {COMPLEXITY_SUGGESTIONS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-medium text-[var(--text-secondary)]">
                  Edge Cases Considered
                </span>
                <input
                  type="text"
                  value={activeItem.edgeCases}
                  onChange={(e) => updateActiveField({ edgeCases: e.target.value })}
                  placeholder="e.g., empty input, duplicates, negative values, single element..."
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-[var(--text-muted)]">
                  {activeItem.evaluatedStale
                    ? "Code or explanation updated — re-judge for latest verdict."
                    : activeItem.snapshot?.totalCount
                      ? `Latest run: ${activeItem.snapshot.totalPassed ?? 0}/${activeItem.snapshot.totalCount} tests passed`
                      : "Tip: Run Compile & Run before judging."}
                </span>
                <Button
                  size="sm"
                  onClick={() => judgeQuestion(activeIndex)}
                  leadingIcon={<CheckCircleIcon size={14} />}
                >
                  {ev ? "Re-Judge Solution & Explanation" : "Judge Code & Explanation"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Professional Recruiter Verdict Card */}
          {ev && (
            <Card
              aria-label="Recruiter Evaluation Verdict"
              className="border-[var(--brand-border)] bg-[var(--bg-surface)]"
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    Recruiter Verdict &amp; Conclusion
                  </span>
                  <Badge variant={SIGNAL_BADGE_VARIANT[ev.hiringSignal]} size="sm">
                    {ev.hiringLabel}
                  </Badge>
                </div>

                {/* Clear Best-Method vs Can-Be-Better Conclusion Banner */}
                <div
                  className={`mt-2 flex items-start gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs font-semibold ${
                    ev.optimalityConclusion === "best-method"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : ev.optimalityConclusion === "could-be-better"
                        ? "border-amber-500/45 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                        : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  {ev.optimalityConclusion === "best-method" ? (
                    <CheckCircleIcon size={15} className="mt-0.5 shrink-0" />
                  ) : (
                    <AlertCircleIcon size={15} className="mt-0.5 shrink-0" />
                  )}
                  <span>{ev.optimalityHeadline}</span>
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-4 text-xs">
                {/* Recruiter Written Feedback */}
                <blockquote className="rounded-[var(--radius-md)] border-l-2 border-[var(--brand-accent)] bg-[var(--bg-surface-subtle)]/70 p-3 font-[family-name:var(--font-serif)] text-[16px] leading-snug italic text-[var(--text-primary)]">
                  &ldquo;{ev.recruiterMessage}&rdquo;
                </blockquote>

                {/* Complexity Comparison Strip */}
                <div className="grid grid-cols-2 gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-2.5 font-mono text-[11px]">
                  <div>
                    <span className="block text-[10px] text-[var(--text-muted)] uppercase">
                      Your Code (Est.)
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {ev.codeHighlights.estimatedTime} · {ev.codeHighlights.estimatedSpace}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[var(--text-muted)] uppercase">
                      Optimal Target
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {ev.codeHighlights.optimalTime} · {ev.codeHighlights.optimalSpace}
                    </span>
                  </div>
                </div>

                {/* 5-Dimension Rubric Breakdown */}
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Rubric Breakdown
                  </span>
                  {ev.dimensions.map((dim) => (
                    <div
                      key={dim.label}
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2.5 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                          <span
                            aria-hidden="true"
                            className={`inline-block size-2 rounded-full ${RUBRIC_DOT[dim.status]}`}
                          />
                          {dim.label}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                          {dim.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                        {dim.detail}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Strengths & Improvements */}
                {(ev.strengths.length > 0 || ev.improvements.length > 0) && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {ev.strengths.length > 0 && (
                      <div className="rounded-[var(--radius-md)] border border-emerald-500/25 bg-emerald-500/5 p-2.5">
                        <span className="mb-1 block text-[10px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                          What Worked
                        </span>
                        <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                          {ev.strengths.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {ev.improvements.length > 0 && (
                      <div className="rounded-[var(--radius-md)] border border-amber-500/25 bg-amber-500/5 p-2.5">
                        <span className="mb-1 block text-[10px] font-bold tracking-wider text-amber-800 uppercase dark:text-amber-300">
                          How to Level Up
                        </span>
                        <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                          {ev.improvements.map((imp, i) => (
                            <li key={i}>• {imp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Follow-Up Question */}
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--brand-subtle)]/40 p-3">
                  <span className="block font-mono text-[10px] font-bold tracking-wider text-[var(--brand-accent)] uppercase">
                    Interviewer Follow-Up Question
                  </span>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">
                    {ev.followUpQuestion}
                  </p>
                </div>

                {/* Honest Disclaimer */}
                <p className="text-[10px] leading-relaxed text-[var(--text-muted)]">
                  {ev.evaluationDisclaimer}
                </p>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
