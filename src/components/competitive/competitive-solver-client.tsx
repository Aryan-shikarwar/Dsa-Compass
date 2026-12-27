"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircleIcon, TimerIcon, TrophyIcon } from "@/components/ui/icons";
import { ProblemTerminal } from "@/components/problems/problem-terminal";
import type { CompetitiveProblem } from "@/lib/data/competitive-catalog";
import {
  COMPLETION_STATE_META,
  type ProblemCompletionState,
} from "@/lib/runner/completion-states";
import {
  getScopedKey,
  safeGetStorageItem,
  safeSetStorageItem,
  subscribeActiveStorageScope,
} from "@/lib/storage/account-storage";
import {
  computeCompetitiveRatingProfile,
  formatOfficialRating,
  getCpSolvedSnapshot,
  getEstimatedPracticeTier,
  getQuestionRatingDelta,
  markCpProblemSolved,
  parseCpSolvedSet,
  subscribeCpStorage,
  toggleCpProblemSolved,
} from "@/lib/data/competitive-rating";

interface CompetitiveSolverClientProps {
  problem: CompetitiveProblem;
}

const CP_REFLECTION_BASE_KEY = "dsa-compass-cp-reflection";
const CP_REFLECTION_EVENT = "dsa-compass-cp-reflection-change";

function formatElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CompetitiveSolverClient({ problem }: CompetitiveSolverClientProps) {
  const solvedSnapshot = useSyncExternalStore(subscribeCpStorage, getCpSolvedSnapshot, () => "[]");
  const solvedSet = useMemo(() => parseCpSolvedSet(solvedSnapshot), [solvedSnapshot]);
  const isSolved = solvedSet.has(problem.id);

  const ratingProfile = useMemo(() => computeCompetitiveRatingProfile(solvedSet), [solvedSet]);
  const ratingDelta = getQuestionRatingDelta(problem);
  const officialRatingLabel = formatOfficialRating(problem);
  const practiceTierLabel = getEstimatedPracticeTier(problem);

  // Live terminal completion state (never auto-promotes to VERIFIED_ACCEPTED)
  const [terminalState, setTerminalState] = useState<ProblemCompletionState>("DRAFT");

  // Contest-style elapsed stopwatch
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Account-scoped post-solve reflection
  const reflectionKey = `${getScopedKey(CP_REFLECTION_BASE_KEY)}:${problem.id}`;
  const savedReflection = useSyncExternalStore(
    (cb) => {
      const unsub = subscribeActiveStorageScope(cb);
      window.addEventListener(CP_REFLECTION_EVENT, cb);
      return () => {
        unsub();
        window.removeEventListener(CP_REFLECTION_EVENT, cb);
      };
    },
    () => safeGetStorageItem(reflectionKey) ?? "",
    () => ""
  );
  const [reflectionDraft, setReflectionDraft] = useState<Record<string, string>>({});
  const [reflectionSavedMsg, setReflectionSavedMsg] = useState<string | null>(null);
  const reflectionValue = reflectionDraft[reflectionKey] ?? savedReflection;

  const handleSaveReflection = () => {
    const res = safeSetStorageItem(reflectionKey, reflectionValue.slice(0, 4000));
    if (res.ok) {
      window.dispatchEvent(new Event(CP_REFLECTION_EVENT));
      setReflectionSavedMsg("Reflection saved locally for your account.");
    } else {
      setReflectionSavedMsg("Unable to save reflection (storage full or unavailable).");
    }
  };

  const effectiveState: ProblemCompletionState = isSolved
    ? "SOLVED_INDEPENDENTLY"
    : terminalState;
  const stateMeta = COMPLETION_STATE_META[effectiveState];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Left 2 Columns: In-Browser Practice Terminal */}
      <div className="lg:col-span-2">
        <ProblemTerminal
          problemId={problem.id}
          problemSlug={problem.id}
          problemTitle={problem.title}
          onStateChange={setTerminalState}
          onCompiledComplete={(reason) => {
            if (reason === "all_tests") {
              markCpProblemSolved(problem.id);
            }
          }}
        />
      </div>

      {/* Right Column: Timer, Submission Status, Arena XP, Metadata & Reflection */}
      <div className="flex flex-col gap-6">
        {/* Contest-Style Timer */}
        <Card className="bg-[var(--bg-surface)]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[var(--brand-accent)]">
                <TimerIcon size={16} />
                <CardTitle as="h3" className="text-sm">
                  Contest Practice Timer
                </CardTitle>
              </div>
              <Badge
                variant={
                  stateMeta.tone === "success"
                    ? "success"
                    : stateMeta.tone === "warning"
                      ? "warning"
                      : stateMeta.tone === "info"
                        ? "info"
                        : "neutral"
                }
                size="sm"
              >
                {stateMeta.trustBadge}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 px-3 py-2">
              <span className="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {formatElapsed(elapsedSeconds)}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant={timerRunning ? "outline" : "primary"}
                  onClick={() => setTimerRunning((r) => !r)}
                >
                  {timerRunning ? "Pause" : elapsedSeconds > 0 ? "Resume" : "Start"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setTimerRunning(false);
                    setElapsedSeconds(0);
                  }}
                >
                  Reset
                </Button>
              </div>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Status: <strong className="text-[var(--text-primary)]">{stateMeta.label}</strong>
            </p>
          </CardContent>
        </Card>

        {/* DSA Compass Arena XP Card */}
        <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[var(--brand-accent)]">
                <TrophyIcon size={18} />
                <CardTitle as="h3" className="text-base">
                  DSA Compass Arena XP
                </CardTitle>
              </div>
              <Badge variant={ratingProfile.badgeVariant} size="sm">
                {ratingProfile.rankTitle}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 px-4 py-3">
              <div>
                <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  Arena XP (Idempotent)
                </span>
                <p className={`font-mono text-2xl font-bold ${ratingProfile.rankColorClass}`}>
                  {ratingProfile.rating}
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  XP Reward
                </span>
                <p className="font-mono text-sm font-bold text-[var(--status-success)]">
                  {isSolved ? "Awarded" : `+${ratingDelta} XP`}
                </p>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              Platform-specific practice score awarded once per unique problem — not an official
              Codeforces or CSES rating.
            </p>

            <div className="flex flex-col gap-1.5 font-mono text-xs text-[var(--text-secondary)]">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">CP Problems Solved</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {ratingProfile.solvedCount} / 70
                </span>
              </div>
              {ratingProfile.nextRankTitle && (
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Next Rank</span>
                  <span className="text-[var(--brand-accent)]">
                    {ratingProfile.nextRankTitle} (+{ratingProfile.pointsToNextRank})
                  </span>
                </div>
              )}
            </div>

            <Button
              type="button"
              size="sm"
              variant={isSolved ? "secondary" : "primary"}
              onClick={() => toggleCpProblemSolved(problem.id)}
              leadingIcon={<CheckCircleIcon size={15} />}
              className="w-full"
            >
              {isSolved
                ? "Solved (Self-Reported) · Unmark"
                : `Mark Solved (+${ratingDelta} Arena XP)`}
            </Button>
          </CardContent>
        </Card>

        {/* Separated Metadata Card */}
        <Card className="bg-[var(--bg-surface)]">
          <CardHeader>
            <CardTitle as="h3" className="text-sm">
              Problem Metadata
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5 font-mono text-xs">
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Platform</span>
              <span className="text-[var(--text-primary)] uppercase">{problem.platform}</span>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Code</span>
              <span className="font-semibold text-[var(--brand-accent)]">{problem.code}</span>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Official Rating</span>
              <span className="text-[var(--text-primary)]">{officialRatingLabel}</span>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Estimated Practice Tier</span>
              <span className="text-[var(--text-primary)]">{practiceTierLabel}</span>
            </div>
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[var(--text-muted)]">Topics</span>
              <div className="flex flex-wrap gap-1.5">
                {problem.tags.map((tag) => (
                  <Badge key={tag} variant="neutral" size="sm">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="mt-2 border-t border-[var(--border-subtle)] pt-3">
              <Link
                href="/competitive"
                className="font-mono text-xs font-semibold text-[var(--brand-primary)] hover:underline"
              >
                ← Back to 7-Tier Practice Ladder
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Post-Solve Reflection */}
        <Card className="bg-[var(--bg-surface)]">
          <CardHeader className="pb-2">
            <CardTitle as="h3" className="text-sm">
              Post-Solve Reflection
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            <textarea
              rows={3}
              value={reflectionValue}
              onChange={(e) => {
                setReflectionSavedMsg(null);
                setReflectionDraft((prev) => ({ ...prev, [reflectionKey]: e.target.value }));
              }}
              placeholder="Key observation, complexity, edge cases missed, or what to try next time..."
              className="focus-ring w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2.5 text-xs text-[var(--text-primary)]"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--text-muted)]">
                {reflectionSavedMsg ?? "Saved per account locally."}
              </span>
              <Button size="sm" variant="outline" onClick={handleSaveReflection}>
                Save Note
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
