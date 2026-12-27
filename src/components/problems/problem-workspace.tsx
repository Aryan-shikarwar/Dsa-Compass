"use client";

import React, { useState } from "react";
import { ProblemTerminal } from "./problem-terminal";
import { ProblemSolver } from "./problem-solver";
import { CodeNotebook } from "./code-notebook";
import { AlertCircleIcon, CheckCircleIcon } from "@/components/ui/icons";
import type { SolveStatus } from "@/types/database";

interface ProblemWorkspaceProps {
  problemId: string;
  problemSlug: string;
  problemTitle: string;
  initialSolveStatus: SolveStatus | null;
  initialIsBookmarked: boolean;
  initialConfidence: number | null;
  initialNotes: string | null;
  initialNextRevisionAt: string | null;
  initialRevisionCount: number;
  initialLastReviewedAt: string | null;
  initialIsRevisionDue: boolean;
  isDatabaseConnected: boolean;
  hasInAppRunner?: boolean;
  externalUrl?: string;
  platform?: string;
}

export function ProblemWorkspace({
  problemId,
  problemSlug,
  problemTitle,
  initialSolveStatus,
  initialIsBookmarked,
  initialConfidence,
  initialNotes,
  initialNextRevisionAt,
  initialRevisionCount,
  initialLastReviewedAt,
  initialIsRevisionDue,
  isDatabaseConnected,
  hasInAppRunner = true,
  externalUrl,
  platform = "leetcode",
}: ProblemWorkspaceProps) {
  const [practiceNotice, setPracticeNotice] = useState<{
    reason: "all_tests" | "clean_compile";
    message: string;
  } | null>(null);

  // Client-side Worker execution is strictly untrusted practice feedback.
  // Never automatically promote `clean_compile` or client-generated `all_tests`
  // into a verified server-side solved achievement.
  const handleCompiledComplete = (reason: "all_tests" | "clean_compile") => {
    if (reason === "all_tests") {
      setPracticeNotice({
        reason,
        message:
          "All local practice tests passed (client-side, unverified by a server judge). Use the Solve Status panel below to record your self-reported progress.",
      });
      return;
    }

    setPracticeNotice({
      reason,
      message:
        "Code compiled cleanly (unverified — not marked solved). Run and pass all practice tests, or update your self-reported status below.",
    });
  };

  return (
    <div className="flex flex-col gap-8">
      {hasInAppRunner ? (
        <ProblemTerminal
          problemId={problemId}
          problemSlug={problemSlug}
          problemTitle={problemTitle}
          onCompiledComplete={handleCompiledComplete}
        />
      ) : (
        <div className="flex flex-col gap-3 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-subtle)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[var(--brand-border)] bg-[var(--brand-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
              External Practice
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              In-app runner not configured for this roadmap entry yet
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Solve <strong>{problemTitle}</strong> on the official platform below, then track your
            self-reported completion status, bookmarks, confidence, personal notes, and spaced
            revision right here — synced across every roadmap containing this problem.
          </p>
          {externalUrl && (
            <div>
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-hover)]"
              >
                Open on {platform === "geeksforgeeks" ? "GeeksforGeeks" : "LeetCode"} ↗
              </a>
            </div>
          )}
        </div>
      )}

      {practiceNotice && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-[var(--radius-lg)] border p-3.5 text-xs sm:text-sm ${
            practiceNotice.reason === "all_tests"
              ? "border-[var(--status-success)]/40 bg-[var(--status-success-subtle)] text-[var(--status-success)]"
              : "border-[var(--status-warning)]/40 bg-[var(--status-warning-subtle)] text-[var(--status-warning)]"
          }`}
        >
          {practiceNotice.reason === "all_tests" ? (
            <CheckCircleIcon size={16} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircleIcon size={16} className="mt-0.5 shrink-0" />
          )}
          <span>{practiceNotice.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <ProblemSolver
            problemId={problemId}
            problemSlug={problemSlug}
            initialSolveStatus={initialSolveStatus}
            initialIsBookmarked={initialIsBookmarked}
            initialConfidence={initialConfidence}
            initialNotes={initialNotes}
            initialNextRevisionAt={initialNextRevisionAt}
            initialRevisionCount={initialRevisionCount}
            initialLastReviewedAt={initialLastReviewedAt}
            initialIsRevisionDue={initialIsRevisionDue}
            isDatabaseConnected={isDatabaseConnected}
          />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <CodeNotebook problemSlug={problemSlug} />
        </div>
      </div>
    </div>
  );
}
