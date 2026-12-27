"use client";

import React, { useState, useMemo, useRef, useEffect, useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  TerminalIcon,
  PlayIcon,
  RotateCcwIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  LockIcon,
  SpinnerIcon,
  ChevronDownIcon,
  CodeIcon,
} from "@/components/ui/icons";
import { ProblemHintButton } from "./problem-hint-modal";
import { ProblemEdgeCasesButton } from "./problem-edge-cases-modal";
import { getProblemRunnerConfig } from "@/lib/data/problem-testcases";
import {
  executeInSandbox,
  evaluateTerminalExpression,
  type SandboxExecutionResult,
  type TerminalLogEntry,
} from "@/lib/runner/sandbox";
import { computeEditorKeyEdit } from "@/lib/runner/editor-key-helpers";
import { executePythonInBrowser, cancelActivePythonExecution } from "@/lib/runner/python-sandbox";
import {
  SUPPORTED_LANGUAGES,
  getLanguageDefinition,
  getStarterCodeForLanguage,
  type LanguageId,
} from "@/lib/runner/languages";
import {
  buildSolutionIntelligenceReport,
  type SolutionIntelligenceReport,
} from "@/lib/runner/solution-intelligence";
import { SolutionIntelligencePanel } from "./solution-intelligence-panel";
import { diffOutputStrings } from "@/lib/runner/output-diff";
import {
  COMPLETION_STATE_META,
  deriveClientSubmissionState,
  type ProblemCompletionState,
} from "@/lib/runner/completion-states";
import { recordPotdCompletionIfDailyMatch } from "@/lib/data/potd-catalog";
import {
  getActiveStorageScope,
  getCodeDraftKey,
  getLocalCompletedKey,
  getSelectedLanguageKey,
  safeGetStorageItem,
  safeRemoveStorageItem,
  safeSetStorageItem,
  STORAGE_SCOPE_EVENT,
  subscribeActiveStorageScope,
} from "@/lib/storage/account-storage";

function OutputDiffView({
  expected,
  actual,
  error,
}: {
  expected: string;
  actual: string;
  error?: string;
}) {
  if (error) {
    return (
      <div className="flex flex-col gap-1 font-mono text-xs">
        <div>
          <span className="text-[var(--text-muted)]">Expected: </span>
          <span className="break-all text-[var(--status-success)]">{expected}</span>
        </div>
        <div>
          <span className="text-[var(--text-muted)]">Your Output: </span>
          <span className="rounded bg-rose-500/20 px-1 py-0.5 font-semibold break-all text-rose-500 dark:text-rose-300">
            Error: {error}
          </span>
        </div>
      </div>
    );
  }

  const diff = diffOutputStrings(expected, actual);

  return (
    <div className="flex flex-col gap-1.5 font-mono text-xs">
      <div className="flex flex-wrap items-baseline gap-1">
        <span className="shrink-0 text-[var(--text-muted)]">Expected:</span>
        <span className="break-all">
          {diff.expectedSegments.map((seg, i) =>
            seg.kind === "missing" ? (
              <span
                key={i}
                title="Missing or mismatched from your output"
                className="rounded-[3px] bg-emerald-500/20 px-[2px] font-bold text-emerald-700 underline decoration-emerald-500 decoration-2 underline-offset-2 dark:text-emerald-300"
              >
                {seg.text}
              </span>
            ) : (
              <span key={i} className="text-[var(--status-success)]">
                {seg.text}
              </span>
            )
          )}
        </span>
      </div>
      <div className="flex flex-wrap items-baseline gap-1">
        <span className="shrink-0 text-[var(--text-muted)]">Your Output:</span>
        <span className="break-all">
          {diff.actualSegments.map((seg, i) =>
            seg.kind === "wrong" ? (
              <mark
                key={i}
                title="Wrong or extra character"
                className="rounded-[3px] bg-rose-500/30 px-[2px] font-bold text-rose-700 ring-1 ring-rose-500/60 dark:bg-rose-500/35 dark:text-rose-100"
              >
                {seg.text}
              </mark>
            ) : (
              <span key={i} className="text-[var(--text-primary)]">
                {seg.text}
              </span>
            )
          )}
        </span>
      </div>
      {(diff.wrongCount > 0 || diff.missingCount > 0) && (
        <span className="text-[10px] text-[var(--text-muted)]">
          {diff.wrongCount > 0 ? "Red highlight = wrong / extra character(s). " : ""}
          {diff.missingCount > 0 ? "Underlined green = expected character(s) missing." : ""}
        </span>
      )}
    </div>
  );
}

function TechnicalCompileSeal() {
  return (
    <div className="relative flex size-10 shrink-0 items-center justify-center" aria-hidden="true">
      <span className="animate-radar-ping absolute inset-0 rounded-full border border-emerald-400/55" />
      <svg viewBox="0 0 40 40" className="size-10 overflow-visible">
        <circle
          cx="20"
          cy="20"
          r="17"
          fill="rgba(16, 185, 129, 0.12)"
          stroke="rgba(52, 211, 153, 0.55)"
          strokeWidth="1.5"
          strokeDasharray="6 4"
          className="animate-reticle-snap origin-center"
        />
        <circle
          cx="20"
          cy="20"
          r="13"
          fill="none"
          stroke="rgba(16, 185, 129, 0.35)"
          strokeWidth="1"
        />
        <path
          d="M14 20.5 L18.2 24.8 L26.5 15.5"
          fill="none"
          stroke="#34d399"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-svg-draw"
        />
      </svg>
    </div>
  );
}

export interface ProblemTerminalSnapshot {
  problemSlug: string;
  code: string;
  starterCode: string;
  languageLabel: string;
  isRemoteCompilerOnly: boolean;
  compiled?: boolean;
  compileError?: string | null;
  allPassed?: boolean;
  totalPassed?: number;
  totalCount?: number;
  durationMs?: number | null;
}

interface ProblemTerminalProps {
  problemId: string;
  problemSlug: string;
  problemTitle: string;
  onCompiledComplete?: (reason: "all_tests" | "clean_compile") => void;
  onStateChange?: (state: ProblemCompletionState) => void;
  onSnapshotChange?: (snapshot: ProblemTerminalSnapshot) => void;
  onHintOpen?: () => void;
}

function subscribeStorage(callback: () => void) {
  return subscribeActiveStorageScope(callback);
}

export function ProblemTerminal({
  problemId,
  problemSlug,
  problemTitle,
  onCompiledComplete,
  onStateChange,
  onSnapshotChange,
  onHintOpen,
}: ProblemTerminalProps) {
  const runnerConfig = useMemo(() => getProblemRunnerConfig(problemSlug), [problemSlug]);

  const activeScope = useSyncExternalStore(
    subscribeStorage,
    getActiveStorageScope,
    () => "guest"
  );

  const savedLanguage = useSyncExternalStore(
    subscribeStorage,
    () => {
      const val = safeGetStorageItem(getSelectedLanguageKey()) as LanguageId | null;
      return val && SUPPORTED_LANGUAGES.some((l) => l.id === val && l.executable)
        ? val
        : "javascript";
    },
    () => "javascript" as LanguageId
  );

  const [selectedLangOverride, setSelectedLangOverride] = useState<{
    scope: string;
    lang: LanguageId;
  } | null>(null);
  const languageId: LanguageId =
    selectedLangOverride && selectedLangOverride.scope === activeScope
      ? selectedLangOverride.lang
      : savedLanguage;
  const activeLanguage = useMemo(() => getLanguageDefinition(languageId), [languageId]);

  const initialStarter = useMemo(() => {
    if (!runnerConfig) return "// Write your solution here";
    return getStarterCodeForLanguage(runnerConfig, languageId);
  }, [runnerConfig, languageId]);

  const draftKey = getCodeDraftKey(problemSlug, languageId);
  const completedKey = getLocalCompletedKey(problemId);

  const savedDraft = useSyncExternalStore(
    subscribeStorage,
    () => safeGetStorageItem(draftKey),
    () => null
  );

  const savedCompleted = useSyncExternalStore(
    subscribeStorage,
    () => safeGetStorageItem(completedKey) === "true",
    () => false
  );

  const [editedDrafts, setEditedDrafts] = useState<Record<string, string>>({});
  const [localDoneOverrideKey, setLocalDoneOverrideKey] = useState<string | null>(null);
  const code = editedDrafts[draftKey] ?? savedDraft ?? initialStarter;
  const locallyCompleted = localDoneOverrideKey === completedKey || savedCompleted;

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [remoteJudgeConfigured, setRemoteJudgeConfigured] = useState(false);
  const [supportedRemoteLangs, setSupportedRemoteLangs] = useState<string[]>([]);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/execute", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            remoteJudgeConfigured?: boolean;
            supportedRemoteLanguages?: string[];
          } | null
        ) => {
          if (active && data?.remoteJudgeConfigured === true) {
            setRemoteJudgeConfigured(true);
            setSupportedRemoteLangs(
              Array.isArray(data.supportedRemoteLanguages) ? data.supportedRemoteLanguages : []
            );
          }
        }
      )
      .catch(() => {
        // Safely stay browser-only when probe fails
      });
    return () => {
      active = false;
    };
  }, []);

  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [submissionState, setSubmissionState] = useState<ProblemCompletionState>("DRAFT");
  const [isRunning, setIsRunning] = useState(false);

  const updateSubmissionState = (next: ProblemCompletionState) => {
    setSubmissionState(next);
    onStateChange?.(next);
  };
  const [result, setResult] = useState<SandboxExecutionResult | null>(null);
  const [compileFeedback, setCompileFeedback] = useState<{
    status: "success" | "error";
    title: string;
    detail: string;
    testSummary?: string;
    timeComplexity?: string | null;
    nonce: number;
  } | null>(null);
  const [stageBurst, setStageBurst] = useState<{
    status: "success" | "error";
    nonce: number;
  } | null>(null);
  const [intelligenceReport, setIntelligenceReport] = useState<SolutionIntelligenceReport | null>(
    null
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [terminalCommand, setTerminalCommand] = useState("");

  useEffect(() => {
    if (!onSnapshotChange) return;
    onSnapshotChange({
      problemSlug,
      code,
      starterCode: initialStarter,
      languageLabel: activeLanguage.shortLabel,
      isRemoteCompilerOnly: activeLanguage.executionMode === "remote-sandbox",
      compiled: result?.compiled,
      compileError: result?.compileError ?? null,
      allPassed: result?.allPassed,
      totalPassed: result?.totalPassed,
      totalCount: result?.totalCount,
      durationMs: result?.durationMs ?? null,
    });
  }, [
    onSnapshotChange,
    problemSlug,
    code,
    initialStarter,
    activeLanguage.shortLabel,
    activeLanguage.executionMode,
    result,
  ]);

  useEffect(() => {
    if (!stageBurst) return;
    const timer = window.setTimeout(() => {
      setStageBurst(null);
    }, 2650);
    return () => window.clearTimeout(timer);
  }, [stageBurst]);

  const triggerFeedback = (
    status: "success" | "error",
    title: string,
    detail: string,
    analysisOptions?: {
      testSummary?: string;
      compiled: boolean;
      allPassed?: boolean;
      totalPassed?: number;
      totalCount?: number;
      isLocalCompilerOnly?: boolean;
      userCode?: string;
    }
  ) => {
    const nonce = Date.now();
    const report = analysisOptions
      ? buildSolutionIntelligenceReport({
          problemSlug,
          code: analysisOptions.userCode ?? code,
          starterCode: initialStarter,
          languageLabel: activeLanguage.shortLabel,
          compiled: analysisOptions.compiled,
          compileError: status === "error" && !analysisOptions.compiled ? detail : null,
          allPassed: analysisOptions.allPassed,
          totalPassed: analysisOptions.totalPassed,
          totalCount: analysisOptions.totalCount,
          durationMs: result?.durationMs ?? null,
          isRemoteCompilerOnly: analysisOptions.isLocalCompilerOnly,
        })
      : null;

    setCompileFeedback({
      status,
      title,
      detail,
      testSummary: analysisOptions?.testSummary,
      timeComplexity:
        report && report.time.estimated !== "Undetermined" ? report.time.estimated : null,
      nonce,
    });
    setStageBurst({ status, nonce });
    if (report) {
      setIntelligenceReport(report);
    }
  };

  const handleAnalyzeSolution = async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    try {
      // Yield a tick so loading state paints cleanly without blocking editor typing
      await new Promise((resolve) => window.setTimeout(resolve, 60));
      const report = buildSolutionIntelligenceReport({
        problemSlug,
        code,
        starterCode: initialStarter,
        languageLabel: activeLanguage.shortLabel,
        compiled: result?.compiled,
        compileError: result?.compileError ?? null,
        allPassed: result?.allPassed,
        totalPassed: result?.totalPassed,
        totalCount: result?.totalCount,
        durationMs: result?.durationMs ?? null,
        isRemoteCompilerOnly: activeLanguage.executionMode === "remote-sandbox",
      });
      setIntelligenceReport(report);
    } catch {
      setIntelligenceReport(
        buildSolutionIntelligenceReport({
          problemSlug,
          code: "",
          starterCode: initialStarter,
          languageLabel: activeLanguage.shortLabel,
          compiled: false,
          compileError: "Analysis failed unexpectedly. Please retry.",
        })
      );
    } finally {
      setIsAnalyzing(false);
    }
  };
  const [consoleEntries, setConsoleEntries] = useState<TerminalLogEntry[]>([
    {
      type: "info",
      text: "In-browser runner ready (JavaScript, TypeScript, Python 3). Server-side languages are currently unavailable.",
    },
  ]);

  // Close language dropdown on outside click or Escape
  useEffect(() => {
    if (!langMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLangMenuOpen(false);
    }
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [langMenuOpen]);

  const handleSelectLanguage = (nextLang: LanguageId) => {
    const def = getLanguageDefinition(nextLang);
    const isRemoteSupported =
      def.executionMode === "remote-sandbox" &&
      remoteJudgeConfigured &&
      (supportedRemoteLangs.length === 0 || supportedRemoteLangs.includes(def.pistonLanguage));
    const isUsable = def.executable || isRemoteSupported;
    if (!isUsable) {
      setConsoleEntries((prev) => [
        ...prev.slice(-20),
        {
          type: "warn",
          text: `${def.label} is unavailable because no isolated server-side judge is configured. Use JavaScript, TypeScript, or Python 3.`,
        },
      ]);
      setLangMenuOpen(false);
      return;
    }
    setSelectedLangOverride({ scope: activeScope, lang: nextLang });
    setLangMenuOpen(false);
    setResult(null);
    setCompileFeedback(null);
    setStageBurst(null);
    setIntelligenceReport(null);
    updateSubmissionState("DRAFT");
    safeSetStorageItem(getSelectedLanguageKey(), nextLang);
    window.dispatchEvent(new Event(STORAGE_SCOPE_EVENT));
    setConsoleEntries((prev) => [
      ...prev.slice(-20),
      {
        type: "info",
        text: `Switched language to ${def.label} (${def.runtimeLabel}).`,
      },
    ]);
  };

  const handleCodeChange = (nextCode: string) => {
    setEditedDrafts((prev) => ({ ...prev, [draftKey]: nextCode }));
    safeSetStorageItem(draftKey, nextCode);
  };

  const handleResetCode = () => {
    setEditedDrafts((prev) => {
      const copy = { ...prev };
      delete copy[draftKey];
      return copy;
    });
    setResult(null);
    setCompileFeedback(null);
    setStageBurst(null);
    setIntelligenceReport(null);
    updateSubmissionState("DRAFT");
    safeRemoveStorageItem(draftKey);
    window.dispatchEvent(new Event(STORAGE_SCOPE_EVENT));
    setConsoleEntries((prev) => [
      ...prev,
      { type: "info", text: `${activeLanguage.shortLabel} template reset to starter code.` },
    ]);
  };

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      cancelActivePythonExecution();
    };
  }, []);

  const markCompleted = (reason: "all_tests" | "clean_compile") => {
    if (reason === "all_tests") {
      setLocalDoneOverrideKey(completedKey);
      safeSetStorageItem(completedKey, "true");
      window.dispatchEvent(new Event(STORAGE_SCOPE_EVENT));
      recordPotdCompletionIfDailyMatch(problemSlug);
    }
    onCompiledComplete?.(reason);
  };

  const handleRunTests = async () => {
    if (!runnerConfig) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsRunning(true);

    const hasEdited = code.trim() !== initialStarter.trim();
    const newEntries: TerminalLogEntry[] = [];

    try {
    if (activeLanguage.executionMode === "browser-js") {
      const exec = await executeInSandbox(code, runnerConfig, { signal: controller.signal });
      setResult(exec);
      setIsRunning(false);

      if (!exec.compiled) {
        const errMsg = exec.compileError ?? "Unknown syntax error";
        newEntries.push({
          type: "error",
          text: `Compile / Runtime Error: ${errMsg}`,
        });
        triggerFeedback("error", "Compilation / Runtime Error", errMsg, {
          compiled: false,
          totalPassed: 0,
          totalCount: runnerConfig.visibleTestCases.length + runnerConfig.hiddenTestCases.length,
          userCode: code,
        });
      } else {
        const summaryLabel = `${exec.totalPassed}/${exec.totalCount} test cases passed`;
        newEntries.push({
          type: "info",
          text: `[JavaScript] Compiled cleanly in ${exec.durationMs}ms · ${summaryLabel}.`,
        });
        newEntries.push(...exec.logs);
        const failingVis = exec.visibleResults.filter((r) => !r.passed);
        const failingHid = exec.hiddenResults.filter((r) => !r.passed);
        let failureDetail = "";
        if (failingVis.length > 0) {
          const first = failingVis[0]!;
          failureDetail = `${first.label}: expected ${first.expectedDisplay}, got ${first.error ? `Error(${first.error})` : first.actualDisplay}`;
          newEntries.push({
            type: "error",
            text: `Failed ${failureDetail}`,
          });
        }
        if (failingHid.length > 0) {
          const firstH = failingHid[0]!;
          if (!failureDetail) {
            failureDetail = `Hidden Case #${firstH.index}: ${firstH.failureClue}`;
          }
          newEntries.push({
            type: "warn",
            text: `Failed Hidden Case #${firstH.index}: ${firstH.failureClue}`,
          });
        }
        const derived = deriveClientSubmissionState({
          compiled: exec.compiled,
          totalPassed: exec.totalPassed,
          totalCount: exec.totalCount,
          allPassed: exec.allPassed,
        });
        updateSubmissionState(derived);
        if (exec.allPassed) {
          newEntries.push({
            type: "info",
            text: "✓ All visible practice tests passed (client-side, unverified by a server judge).",
          });
          triggerFeedback("success", "Practice Tests Passed!", "", {
            testSummary: summaryLabel,
            compiled: true,
            allPassed: true,
            totalPassed: exec.totalPassed,
            totalCount: exec.totalCount,
            userCode: code,
          });
          markCompleted("all_tests");
        } else {
          newEntries.push({
            type: "warn",
            text: "Compiled cleanly, but not all practice tests passed. Status: " + derived,
          });
          triggerFeedback(
            "error",
            `${exec.totalPassed}/${exec.totalCount} Practice Tests Passed`,
            failureDetail || "Fix failing test cases below and try again.",
            {
              testSummary: summaryLabel,
              compiled: true,
              allPassed: false,
              totalPassed: exec.totalPassed,
              totalCount: exec.totalCount,
              userCode: code,
            }
          );
          if (hasEdited && exec.compiled) {
            onCompiledComplete?.("clean_compile");
          }
        }
      }
      setConsoleEntries((prev) => [...prev.slice(-24), ...newEntries]);
      return;
    }

    if (activeLanguage.executionMode === "browser-ts") {
      try {
        const resp = await fetch("/api/transpile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const transpileData = (await resp.json()) as {
          compiled: boolean;
          jsCode?: string;
          error?: string;
        };

        if (!transpileData.compiled || !transpileData.jsCode) {
          const errMsg = transpileData.error || "TypeScript compilation failed";
          setIsRunning(false);
          setResult({
            compiled: false,
            compileError: errMsg,
            allPassed: false,
            totalPassed: 0,
            totalCount: runnerConfig.visibleTestCases.length + runnerConfig.hiddenTestCases.length,
            durationMs: 1,
            logs: [],
            visibleResults: [],
            hiddenResults: [],
            trustLevel: "client-practice",
          });
          triggerFeedback("error", "TypeScript Compilation Error", errMsg, {
            compiled: false,
            totalPassed: 0,
            totalCount: runnerConfig.visibleTestCases.length + runnerConfig.hiddenTestCases.length,
            userCode: code,
          });
          setConsoleEntries((prev) => [
            ...prev.slice(-24),
            {
              type: "error",
              text: `[TypeScript] Compile Error: ${errMsg}`,
            },
          ]);
          return;
        }

        const exec = await executeInSandbox(transpileData.jsCode, runnerConfig);
        setResult(exec);
        setIsRunning(false);

        if (!exec.compiled) {
          const errMsg = exec.compileError ?? "Runtime error";
          newEntries.push({
            type: "error",
            text: `[TypeScript] Runtime Error: ${errMsg}`,
          });
          triggerFeedback("error", "TypeScript Runtime Error", errMsg, {
            compiled: false,
            totalPassed: 0,
            totalCount: exec.totalCount,
            userCode: code,
          });
        } else {
          const summaryLabel = `${exec.totalPassed}/${exec.totalCount} test cases passed`;
          newEntries.push({
            type: "info",
            text: `[TypeScript] Transpiled & ran in ${exec.durationMs}ms · ${summaryLabel}.`,
          });
          newEntries.push(...exec.logs);
          const failingVis = exec.visibleResults.filter((r) => !r.passed);
          const firstFailMsg = failingVis[0]
            ? `${failingVis[0].label}: expected ${failingVis[0].expectedDisplay}, got ${failingVis[0].error ? `Error(${failingVis[0].error})` : failingVis[0].actualDisplay}`
            : "";
          if (failingVis.length > 0) {
            newEntries.push({
              type: "error",
              text: `Failed ${firstFailMsg}`,
            });
          }
          const derived = deriveClientSubmissionState({
            compiled: exec.compiled,
            totalPassed: exec.totalPassed,
            totalCount: exec.totalCount,
            allPassed: exec.allPassed,
          });
          updateSubmissionState(derived);
          if (exec.allPassed) {
            newEntries.push({
              type: "info",
              text: "✓ TypeScript practice tests passed (client-side, unverified by a server judge).",
            });
            triggerFeedback("success", "Practice Tests Passed!", "", {
              testSummary: summaryLabel,
              compiled: true,
              allPassed: true,
              totalPassed: exec.totalPassed,
              totalCount: exec.totalCount,
              userCode: code,
            });
            markCompleted("all_tests");
          } else {
            triggerFeedback(
              "error",
              `${exec.totalPassed}/${exec.totalCount} Practice Tests Passed`,
              firstFailMsg || "Fix failing practice test cases below and try again.",
              {
                testSummary: summaryLabel,
                compiled: true,
                allPassed: false,
                totalPassed: exec.totalPassed,
                totalCount: exec.totalCount,
                userCode: code,
              }
            );
            if (hasEdited && exec.compiled) {
              onCompiledComplete?.("clean_compile");
            }
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setIsRunning(false);
        triggerFeedback("error", "TypeScript Transpiler Failed", msg, {
          compiled: false,
          userCode: code,
        });
        newEntries.push({
          type: "error",
          text: `TypeScript transpiler failed: ${msg}`,
        });
      }
      setConsoleEntries((prev) => [...prev.slice(-24), ...newEntries]);
      return;
    }

    if (activeLanguage.executionMode === "browser-pyodide") {
      setConsoleEntries((prev) => [
        ...prev.slice(-24),
        { type: "info", text: "[Python 3] Running inside Pyodide WebAssembly sandbox..." },
      ]);
      const exec = await executePythonInBrowser(code, runnerConfig);
      setResult(exec);
      setIsRunning(false);

      if (!exec.compiled) {
        const errMsg = exec.compileError ?? "Syntax / Runtime error";
        newEntries.push({
          type: "error",
          text: `[Python 3] Error: ${errMsg}`,
        });
        triggerFeedback("error", "Python Error", errMsg, {
          compiled: false,
          totalPassed: 0,
          totalCount: exec.totalCount,
          userCode: code,
        });
      } else {
        const summaryLabel = `${exec.totalPassed}/${exec.totalCount} test cases passed`;
        newEntries.push({
          type: "info",
          text: `[Python 3] Executed in ${exec.durationMs}ms · ${summaryLabel}.`,
        });
        newEntries.push(...exec.logs);
        const failingVis = exec.visibleResults.filter((r) => !r.passed);
        const firstFailMsg = failingVis[0]
          ? `${failingVis[0].label}: expected ${failingVis[0].expectedDisplay}, got ${failingVis[0].error ? `Error(${failingVis[0].error})` : failingVis[0].actualDisplay}`
          : "";
        if (failingVis.length > 0) {
          newEntries.push({
            type: "error",
            text: `Failed ${firstFailMsg}`,
          });
        }
        const derived = deriveClientSubmissionState({
          compiled: exec.compiled,
          totalPassed: exec.totalPassed,
          totalCount: exec.totalCount,
          allPassed: exec.allPassed,
        });
        updateSubmissionState(derived);
        if (exec.allPassed) {
          newEntries.push({
            type: "info",
            text: "✓ Python 3 practice tests passed (client-side, unverified by a server judge).",
          });
          triggerFeedback("success", "Practice Tests Passed!", "", {
            testSummary: summaryLabel,
            compiled: true,
            allPassed: true,
            totalPassed: exec.totalPassed,
            totalCount: exec.totalCount,
            userCode: code,
          });
          markCompleted("all_tests");
        } else {
          triggerFeedback(
            "error",
            `${exec.totalPassed}/${exec.totalCount} Practice Tests Passed`,
            firstFailMsg || "Fix failing practice test cases below and try again.",
            {
              testSummary: summaryLabel,
              compiled: true,
              allPassed: false,
              totalPassed: exec.totalPassed,
              totalCount: exec.totalCount,
              userCode: code,
            }
          );
          if (hasEdited && exec.compiled) {
            onCompiledComplete?.("clean_compile");
          }
        }
      }
      setConsoleEntries((prev) => [...prev.slice(-24), ...newEntries]);
      return;
    }

    // Remote / Local compiler languages (C++, Java, C, Go, Rust, C#, Kotlin, Swift, Ruby, PHP)
    try {
      const resp = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: activeLanguage.pistonLanguage,
          version: activeLanguage.pistonVersion,
          code,
        }),
      });
      const data = (await resp.json()) as {
        compiled: boolean;
        unavailable?: boolean;
        stdout?: string;
        stderr?: string;
        compileError?: string;
        runtimeError?: string;
        error?: string;
      };
      setIsRunning(false);
      setResult(null);

      if (resp.status === 503 || data.unavailable) {
        const msg =
          data.error ||
          "Server-side code execution is temporarily unavailable. Use JavaScript, TypeScript, or Python 3 (in-browser sandboxes) instead.";
        newEntries.push({
          type: "warn",
          text: `[${activeLanguage.shortLabel}] ${msg}`,
        });
        triggerFeedback("error", "Server-Side Execution Unavailable", msg, {
          compiled: false,
          isLocalCompilerOnly: true,
          userCode: code,
        });
      } else if (!resp.ok || !data.compiled || data.error || data.runtimeError) {
        const errText =
          data.compileError || data.runtimeError || data.error || "Compilation failed";
        newEntries.push({
          type: "error",
          text: `[${activeLanguage.shortLabel}] ${errText}`,
        });
        triggerFeedback(
          "error",
          `${activeLanguage.shortLabel} Compilation / Runtime Error`,
          errText,
          {
            compiled: false,
            isLocalCompilerOnly: true,
            userCode: code,
          }
        );
      } else {
        updateSubmissionState("COMPILED");
        newEntries.push({
          type: "info",
          text: `[${activeLanguage.shortLabel}] Compiled & ran cleanly in remote isolated sandbox!`,
        });
        if (data.stdout) {
          for (const line of data.stdout.split("\n").filter(Boolean)) {
            newEntries.push({ type: "log", text: line });
          }
        }
        if (data.stderr) {
          newEntries.push({ type: "warn", text: data.stderr });
        }
        triggerFeedback(
          "success",
          "Compiled Successfully!",
          data.stdout?.trim() ? `Output: ${data.stdout.trim()}` : "",
          {
            testSummary: "Compiled Cleanly (Remote Sandbox)",
            compiled: true,
            isLocalCompilerOnly: true,
            userCode: code,
          }
        );
        if (hasEdited) {
          newEntries.push({
            type: "info",
            text: `✓ ${activeLanguage.shortLabel} compiled cleanly (unverified — not marked solved).`,
          });
          markCompleted("clean_compile");
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setIsRunning(false);
      triggerFeedback("error", `Failed to run ${activeLanguage.shortLabel}`, msg, {
        compiled: false,
        isLocalCompilerOnly: true,
        userCode: code,
      });
      newEntries.push({
        type: "error",
        text: `Failed to execute ${activeLanguage.shortLabel}: ${msg}`,
      });
    }
    setConsoleEntries((prev) => [...prev.slice(-24), ...newEntries]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setConsoleEntries((prev) => [
        ...prev.slice(-24),
        { type: "error", text: `Execution failed: ${msg}` },
      ]);
      triggerFeedback("error", "Execution Error", msg, {
        compiled: false,
        userCode: code,
      });
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsRunning(false);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      void handleRunTests();
      return;
    }

    const target = e.currentTarget;
    const indentUnit = languageId === "python" ? "    " : "  ";
    const edit = computeEditorKeyEdit(code, target.selectionStart, target.selectionEnd, e.key, {
      indentUnit,
      shiftKey: e.shiftKey,
      ctrlKey: e.ctrlKey,
      metaKey: e.metaKey,
      altKey: e.altKey,
    });

    if (edit) {
      e.preventDefault();
      if (edit.nextValue !== code) {
        handleCodeChange(edit.nextValue);
      }
      requestAnimationFrame(() => {
        target.selectionStart = edit.selectionStart;
        target.selectionEnd = edit.selectionEnd;
      });
    }
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = terminalCommand.trim();
    if (!cmd) return;
    setTerminalCommand("");

    if (cmd === "clear") {
      setConsoleEntries([]);
      return;
    }
    if (cmd === "run" || cmd === "test") {
      void handleRunTests();
      return;
    }
    if (cmd === "help") {
      setConsoleEntries((prev) => [
        ...prev,
        {
          type: "info",
          text: "Commands: run | test | clear | help — or evaluate JS expressions when JavaScript is selected.",
        },
      ]);
      return;
    }

    if (languageId !== "javascript") {
      setConsoleEntries((prev) => [
        ...prev,
        {
          type: "warn",
          text: "Interactive REPL expressions run in JavaScript mode; type 'run' to compile & run your current language.",
        },
      ]);
      return;
    }

    void evaluateTerminalExpression(code, cmd).then((evalRes) => {
      const additions: TerminalLogEntry[] = [
        { type: "info", text: `$ ${cmd}` },
        ...evalRes.logs,
        {
          type: evalRes.ok ? "log" : "error",
          text: evalRes.ok ? `=> ${evalRes.output}` : `Error: ${evalRes.output}`,
        },
      ];
      setConsoleEntries((prev) => [...prev.slice(-24), ...additions]);
    });
  };

  if (!runnerConfig) {
    return null;
  }

  const lineCount = Math.max(8, code.split("\n").length);
  const visibleCases = runnerConfig.visibleTestCases;
  const activeCase = visibleCases[activeCaseIndex] ?? visibleCases[0];
  const activeResult = result?.visibleResults[activeCaseIndex];

  const browserLanguages = SUPPORTED_LANGUAGES.filter((l) => l.executionMode !== "remote-sandbox");
  const remoteLanguages = SUPPORTED_LANGUAGES.filter((l) => l.executionMode === "remote-sandbox");

  return (
    <section
      key={stageBurst?.status === "error" ? `err-${stageBurst.nonce}` : "terminal-section"}
      aria-labelledby="terminal-runner-heading"
      className={`animate-fade-up relative overflow-visible rounded-[var(--radius-xl)] border bg-[var(--bg-surface)] shadow-[var(--shadow-elevated)] backdrop-blur-md transition-shadow duration-500 ${
        stageBurst?.status === "error"
          ? "animate-section-shake border-[var(--status-error)]/60"
          : stageBurst?.status === "success"
            ? "border-emerald-400/65 shadow-[0_0_32px_rgba(16,185,129,0.2)]"
            : "border-[var(--brand-border)]"
      }`}
    >
      {/* Technical HUD Telemetry & Scanline Transition Overlay */}
      {stageBurst && (
        <div
          key={stageBurst.nonce}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[var(--radius-xl)] ${
            stageBurst.status === "success"
              ? "bg-[linear-gradient(to_right,rgba(16,185,129,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.035)_1px,transparent_1px)] bg-[size:24px_24px]"
              : "animate-scale-in bg-gradient-to-b from-rose-500/12 via-transparent to-rose-500/5"
          }`}
        >
          {stageBurst.status === "success" && (
            <>
              <div className="animate-terminal-laser absolute top-0 left-0 h-[2px] w-1/3 bg-gradient-to-r from-transparent via-emerald-300 to-cyan-300 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
              <div className="animate-terminal-scanline absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-emerald-400/20 via-emerald-400/5 to-transparent">
                <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-emerald-300/75 to-transparent" />
              </div>
              <div className="animate-hud-corners absolute inset-2">
                <span className="absolute top-0 left-0 h-3 w-3 rounded-tl-md border-t-2 border-l-2 border-emerald-400/80" />
                <span className="absolute top-0 right-0 h-3 w-3 rounded-tr-md border-t-2 border-r-2 border-emerald-400/80" />
                <span className="absolute bottom-0 left-0 h-3 w-3 rounded-bl-md border-b-2 border-l-2 border-emerald-400/80" />
                <span className="absolute right-0 bottom-0 h-3 w-3 rounded-br-md border-r-2 border-b-2 border-emerald-400/80" />
              </div>
            </>
          )}
        </div>
      )}
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-[var(--radius-xl)] border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-[var(--brand-text)] shadow-xs">
            <TerminalIcon size={16} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="terminal-runner-heading"
                className="text-sm font-bold text-[var(--text-primary)] sm:text-base"
              >
                Code Runner &amp; Terminal
              </h2>
              <Badge
                variant={
                  COMPLETION_STATE_META[locallyCompleted ? "PRACTICE_TESTS_PASSED" : submissionState]
                    .tone === "success"
                    ? "success"
                    : COMPLETION_STATE_META[submissionState].tone === "warning"
                      ? "warning"
                      : COMPLETION_STATE_META[submissionState].tone === "info"
                        ? "info"
                        : "neutral"
                }
                size="sm"
                dot
              >
                {locallyCompleted
                  ? COMPLETION_STATE_META.PRACTICE_TESTS_PASSED.label
                  : COMPLETION_STATE_META[submissionState].label}
              </Badge>
            </div>
            <p className="font-mono text-xs text-[var(--text-muted)]">
              Entry: {runnerConfig.functionName}() ·{" "}
              {activeLanguage.executionMode === "remote-sandbox" && remoteJudgeConfigured
                ? "Remote Isolated Sandbox"
                : activeLanguage.runtimeLabel}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Language Dropdown Button */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={langMenuOpen}
              aria-label="Select programming language"
              className="focus-ring inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border border-[var(--brand-border)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-primary)] shadow-xs transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-subtle)]"
            >
              <CodeIcon size={14} className="text-[var(--brand-accent)]" />
              <span>{activeLanguage.shortLabel}</span>
              <ChevronDownIcon
                size={14}
                className={`text-[var(--text-muted)] transition-transform ${langMenuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label="Available programming languages"
                className="animate-scale-in absolute left-0 z-50 mt-2 max-h-80 w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--bg-surface-elevated)] p-2 shadow-[var(--shadow-elevated)] backdrop-blur-xl"
              >
                <div className="px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                  Instant In-Browser (Free)
                </div>
                {browserLanguages.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    role="option"
                    aria-selected={lang.id === languageId}
                    onClick={() => handleSelectLanguage(lang.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-left text-sm transition-colors ${
                      lang.id === languageId
                        ? "bg-[var(--brand-subtle)] font-semibold text-[var(--brand-accent)]"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                    }`}
                  >
                    <span>{lang.label}</span>
                    <span className="font-mono text-[11px] text-[var(--status-success)]">
                      Browser
                    </span>
                  </button>
                ))}

                <div className="mt-2 border-t border-[var(--border-subtle)] px-2 pt-2 pb-1 font-mono text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  {remoteJudgeConfigured
                    ? "Remote Isolated Judge (Active)"
                    : "Unavailable (Requires Isolated Judge)"}
                </div>
                {remoteLanguages.map((lang) => {
                  const isSupported =
                    remoteJudgeConfigured &&
                    (supportedRemoteLangs.length === 0 ||
                      supportedRemoteLangs.includes(lang.pistonLanguage));
                  return isSupported ? (
                    <button
                      key={lang.id}
                      type="button"
                      role="option"
                      aria-selected={lang.id === languageId}
                      onClick={() => handleSelectLanguage(lang.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-left text-sm transition-colors ${
                        lang.id === languageId
                          ? "bg-[var(--brand-subtle)] font-semibold text-[var(--brand-accent)]"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                      }`}
                    >
                      <span>{lang.label}</span>
                      <span className="font-mono text-[10px] text-[var(--status-success)]">
                        Sandbox
                      </span>
                    </button>
                  ) : (
                    <button
                      key={lang.id}
                      type="button"
                      role="option"
                      aria-selected={false}
                      disabled
                      aria-disabled="true"
                      className="flex w-full cursor-not-allowed items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-left text-sm text-[var(--text-muted)] opacity-60"
                    >
                      <span>{lang.label}</span>
                      <span className="font-mono text-[10px]">
                        {remoteJudgeConfigured ? "Piston Req." : "Judge Req."}
                      </span>
                    </button>
                  );
                })}
                {!remoteJudgeConfigured && (
                  <p className="mt-1.5 border-t border-[var(--border-subtle)] px-2 pt-2 text-[11px] leading-snug text-[var(--text-muted)]">
                    Set <code className="font-mono">REMOTE_JUDGE_PROVIDER=godbolt</code> or{" "}
                    <code className="font-mono">PISTON_API_URL</code> in{" "}
                    <code className="font-mono">.env.local</code> to unlock compiled languages
                    safely.
                  </p>
                )}
              </div>
            )}
          </div>

          <ProblemHintButton
            problemTitle={problemTitle}
            problemSlug={problemSlug}
            variant="button"
            onOpen={onHintOpen}
          />
          <ProblemEdgeCasesButton
            problemTitle={problemTitle}
            problemSlug={problemSlug}
            variant="button"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetCode}
            leadingIcon={<RotateCcwIcon size={14} />}
          >
            Reset
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleAnalyzeSolution}
            disabled={isAnalyzing}
            leadingIcon={isAnalyzing ? <SpinnerIcon size={14} /> : undefined}
          >
            {isAnalyzing ? "Analyzing..." : "Analyze Solution"}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleRunTests}
            disabled={isRunning}
            leadingIcon={isRunning ? <SpinnerIcon size={14} /> : <PlayIcon size={14} />}
          >
            {isRunning ? "Running..." : "Compile & Run"}
          </Button>
        </div>
      </div>

      {/* On-Screen Compile & Run Result Banner (Always Visible Immediately) */}
      {compileFeedback && (
        <div
          key={compileFeedback.nonce}
          role="status"
          aria-live="polite"
          className={`animate-compile-banner relative flex items-start justify-between gap-3 overflow-hidden border-b px-4 py-3.5 sm:px-5 ${
            compileFeedback.status === "success"
              ? "border-[var(--status-success)]/35 bg-[var(--status-success-subtle)] text-[var(--status-success)]"
              : "border-[var(--status-error)]/35 bg-[var(--status-error-subtle)] text-[var(--status-error)]"
          }`}
        >
          <div className="flex items-center gap-3">
            {compileFeedback.status === "success" ? (
              <TechnicalCompileSeal />
            ) : (
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--status-error)]/20 text-[var(--status-error)]">
                <AlertCircleIcon size={18} />
              </div>
            )}

            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold sm:text-base">{compileFeedback.title}</span>
                {compileFeedback.status === "success" && (
                  <span className="animate-fade-up rounded border border-emerald-400/35 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-emerald-300 uppercase delay-75">
                    EXIT 0
                  </span>
                )}
                {compileFeedback.testSummary && (
                  <span className="animate-fade-up inline-flex delay-150">
                    <Badge
                      variant={compileFeedback.status === "success" ? "success" : "danger"}
                      size="sm"
                    >
                      {compileFeedback.testSummary}
                    </Badge>
                  </span>
                )}
                {compileFeedback.timeComplexity && (
                  <span className="animate-fade-up inline-flex delay-225">
                    <Badge variant="brand" size="sm">
                      Time: {compileFeedback.timeComplexity}
                    </Badge>
                  </span>
                )}
              </div>
              {compileFeedback.detail && (
                <pre className="max-h-28 overflow-y-auto font-mono text-xs leading-relaxed whitespace-pre-wrap text-[var(--text-primary)]">
                  {compileFeedback.detail}
                </pre>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCompileFeedback(null)}
            aria-label="Dismiss compile status"
            className="focus-ring shrink-0 rounded px-2 py-0.5 font-mono text-xs font-semibold opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Unified Solution Intelligence Panel (replaces old arbitrary % closeness bar) */}
      {intelligenceReport && (
        <SolutionIntelligencePanel
          report={intelligenceReport}
          onDismiss={() => setIntelligenceReport(null)}
        />
      )}

      {/* Code Editor with Line Numbers */}
      <div className="relative flex bg-[#090e1a] font-mono text-sm text-slate-100 sm:text-base">
        <div
          aria-hidden="true"
          className="hidden w-12 shrink-0 flex-col border-r border-slate-800/80 bg-[#060a13] py-4 pr-3 text-right text-xs leading-7 text-slate-500 select-none sm:flex sm:text-sm"
        >
          {Array.from({ length: lineCount }).map((_, idx) => (
            <span key={idx}>{idx + 1}</span>
          ))}
        </div>
        <textarea
          aria-label={`Code editor for ${problemTitle} in ${activeLanguage.label}`}
          value={code}
          onChange={(e) => handleCodeChange(e.target.value)}
          onKeyDown={handleEditorKeyDown}
          spellCheck={false}
          rows={Math.min(18, Math.max(9, lineCount + 1))}
          className="focus-ring min-h-[240px] w-full resize-y bg-transparent p-4 font-mono text-sm leading-7 text-slate-100 caret-indigo-400 placeholder:text-slate-500 sm:text-base"
        />
      </div>

      {/* Runner Trust & Shortcut Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 px-4 py-2 text-xs">
        <span className="text-[var(--text-secondary)]">
          Client-side practice runner (not a trusted judge). Compiling alone never marks a problem
          solved.
        </span>
        <span className="font-mono text-[var(--text-muted)]">Shortcut: Ctrl/Cmd + Enter</span>
      </div>

      {/* Test Cases Section (Visible 3-4 + Hidden) */}
      <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-2">
        {/* Visible Test Cases */}
        <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
              Visible Test Cases ({visibleCases.length})
            </span>
            {result?.compiled && (
              <Badge
                variant={result.visibleResults.every((r) => r.passed) ? "success" : "danger"}
                size="sm"
              >
                {result.visibleResults.filter((r) => r.passed).length}/
                {result.visibleResults.length} Passed
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {visibleCases.map((tc, idx) => {
              const caseRes = result?.visibleResults[idx];
              const isSelected = activeCaseIndex === idx;
              return (
                <button
                  key={tc.id}
                  type="button"
                  onClick={() => setActiveCaseIndex(idx)}
                  className={`focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] border px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-[var(--brand-border)] bg-[var(--brand-subtle)] text-[var(--brand-accent)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {caseRes && (
                    <span
                      className={`size-2 rounded-full ${
                        caseRes.passed ? "bg-[var(--status-success)]" : "bg-[var(--status-error)]"
                      }`}
                    />
                  )}
                  <span>{tc.label}</span>
                </button>
              );
            })}
          </div>

          {activeCase && (
            <div className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono text-xs">
              <div>
                <span className="text-[var(--text-muted)]">Input: </span>
                <span className="break-all text-[var(--text-primary)]">
                  {activeCase.inputDisplay}
                </span>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Expected: </span>
                <span className="break-all text-[var(--status-success)]">
                  {activeCase.expectedDisplay}
                </span>
              </div>
              {activeResult && (
                <div
                  className={`mt-1 rounded-[var(--radius-md)] border p-2.5 ${
                    activeResult.passed
                      ? "border-[var(--status-success)]/30 bg-[var(--status-success-subtle)] text-[var(--status-success)]"
                      : "border-[var(--status-error)]/40 bg-[var(--status-error-subtle)] text-[var(--status-error)]"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    {activeResult.passed ? (
                      <CheckCircleIcon size={14} />
                    ) : (
                      <AlertCircleIcon size={14} />
                    )}
                    <span>
                      {activeResult.passed
                        ? `Passed · Output: ${activeResult.actualDisplay}`
                        : "Failed — Output Mismatch"}
                    </span>
                  </div>
                  {!activeResult.passed && (
                    <div className="mt-2 rounded bg-[var(--bg-surface)]/80 p-2">
                      <OutputDiffView
                        expected={activeResult.expectedDisplay}
                        actual={activeResult.actualDisplay}
                        error={activeResult.error}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Server-Side Hidden Judge Notice (never shows fake empty test count) */}
        <div className="flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <LockIcon size={14} className="text-[var(--text-muted)]" />
              <span className="font-mono text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
                Private Judge Evaluation
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Private grading tests are withheld from browser bundles so they cannot be inspected
              or forged. Passing the visible practice tests gives instant feedback (
              <code className="font-mono text-[11px]">PRACTICE_TESTS_PASSED</code>), not{" "}
              <code className="font-mono text-[11px]">VERIFIED_ACCEPTED</code>.
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              To earn verified acceptance, submit your final solution on the linked official
              platform page or configure an isolated server-side judge.
            </p>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-[11px] text-[var(--text-muted)]">
            {remoteJudgeConfigured
              ? `Executable here: JS · TS · Python 3 + ${supportedRemoteLangs.length || 10} remote sandbox language(s)`
              : "Executable here: JavaScript · TypeScript · Python 3"}
          </div>
        </div>
      </div>

      {/* Interactive Terminal Output & Prompt */}
      <div className="overflow-hidden rounded-b-[var(--radius-xl)] border-t border-[var(--border-subtle)] bg-[#060a13] text-slate-200">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 font-mono text-xs text-slate-400">
          <span>&gt;_ Terminal Output ({activeLanguage.shortLabel})</span>
          {result && (
            <span className={result.compiled ? "text-emerald-400" : "text-rose-400"}>
              {result.compiled
                ? `Compiled · ${result.totalPassed}/${result.totalCount} passed (${result.durationMs}ms)`
                : "Compilation / Runtime Failed"}
            </span>
          )}
        </div>

        <div className="max-h-52 space-y-1.5 overflow-y-auto px-4 py-3 font-mono text-sm leading-relaxed">
          {consoleEntries.length === 0 ? (
            <div className="text-slate-500">
              Terminal cleared. Type &apos;help&apos; or &apos;run&apos;.
            </div>
          ) : (
            consoleEntries.map((entry, idx) => (
              <div
                key={idx}
                className={
                  entry.type === "error"
                    ? "text-rose-400"
                    : entry.type === "warn"
                      ? "text-amber-300"
                      : entry.type === "info"
                        ? "text-indigo-300"
                        : "text-emerald-300"
                }
              >
                {entry.text}
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleTerminalSubmit}
          className="flex items-center gap-2 border-t border-slate-800 px-4 py-3 font-mono text-sm"
        >
          <span className="font-bold text-indigo-400">&gt;</span>
          <input
            type="text"
            value={terminalCommand}
            onChange={(e) => setTerminalCommand(e.target.value)}
            placeholder="Type 'run', 'clear', 'help', or test a JS expression"
            aria-label="Interactive terminal prompt"
            className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
          />
        </form>
      </div>
    </section>
  );
}
