"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";
import {
  getScopedKey,
  safeGetStorageItem,
  safeSetStorageItem,
  subscribeActiveStorageScope,
} from "@/lib/storage/account-storage";
import { BookmarkIcon, CheckCircleIcon, TimerIcon } from "@/components/ui/icons";

export const CONTEST_HISTORY_BASE_KEY = "dsa-compass-contest-history";
const CONTEST_EVENT = "dsa-compass-contest-change";
const MAX_CONTESTS = 20;

interface ContestProblemState {
  slug: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  bookmarked: boolean;
  completed: boolean;
}

export interface ContestHistoryRecord {
  id: string;
  completedAt: string;
  durationMinutes: 45 | 90 | 120;
  elapsedSeconds: number;
  solvedCount: number;
  totalProblems: number;
  xpAwarded: number;
  problemSlugs: string[];
}

function subscribeContests(cb: () => void) {
  const unsub = subscribeActiveStorageScope(cb);
  window.addEventListener(CONTEST_EVENT, cb);
  return () => {
    unsub();
    window.removeEventListener(CONTEST_EVENT, cb);
  };
}

function readContestHistory(): ContestHistoryRecord[] {
  const raw = safeGetStorageItem(getScopedKey(CONTEST_HISTORY_BASE_KEY));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ContestHistoryRecord[]) : [];
  } catch {
    return [];
  }
}

function formatSec(sec: number): string {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function ContestClient() {
  const [phase, setPhase] = useState<"setup" | "active" | "review">("setup");
  const [duration, setDuration] = useState<45 | 90 | 120>(90);
  const [difficulty, setDifficulty] = useState<"mixed" | "easy" | "medium" | "hard">("mixed");
  const [problemCount, setProblemCount] = useState(3);
  const [problems, setProblems] = useState<ContestProblemState[]>([]);
  const [activeProblemIdx, setActiveProblemIdx] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [endsAtMs, setEndsAtMs] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(90 * 60);
  const [contestSavedId, setContestSavedId] = useState<string | null>(null);

  const historyRaw = useSyncExternalStore(
    subscribeContests,
    () => JSON.stringify(readContestHistory()),
    () => "[]"
  );
  const history = useMemo<ContestHistoryRecord[]>(() => {
    try {
      return JSON.parse(historyRaw) as ContestHistoryRecord[];
    } catch {
      return [];
    }
  }, [historyRaw]);

  useEffect(() => {
    if (phase !== "active" || endsAtMs === null) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((endsAtMs - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0) setPhase("review");
    };
    const id = window.setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [phase, endsAtMs]);

  const startContest = () => {
    const pool =
      difficulty === "mixed"
        ? SEED_CANONICAL_PROBLEMS
        : SEED_CANONICAL_PROBLEMS.filter((p) => p.difficulty === difficulty);
    const chosen = pool.slice(0, Math.max(1, Math.min(4, problemCount))).map((p) => ({
      slug: p.slug,
      title: p.title,
      difficulty: p.difficulty,
      topic: p.topic,
      bookmarked: false,
      completed: false,
    }));
    const now = Date.now();
    setProblems(chosen);
    setActiveProblemIdx(0);
    setStartedAtMs(now);
    setEndsAtMs(now + duration * 60_000);
    setSecondsLeft(duration * 60);
    setContestSavedId(null);
    setPhase("active");
  };

  const solvedCount = problems.filter((p) => p.completed).length;

  const saveContestResult = () => {
    // Idempotent guard — prevents duplicate rewards for the same contest session
    if (contestSavedId) return;
    const existing = readContestHistory();
    const priorSolvedSlugs = new Set(existing.flatMap((c) => c.problemSlugs));
    const newlyCompleted = problems.filter((p) => p.completed && !priorSolvedSlugs.has(p.slug));
    const xpAwarded = newlyCompleted.reduce(
      (sum, p) => sum + (p.difficulty === "hard" ? 30 : p.difficulty === "medium" ? 20 : 10),
      0
    );
    const elapsedSeconds =
      startedAtMs !== null
        ? Math.min(duration * 60, Math.max(0, Math.round((Date.now() - startedAtMs) / 1000)))
        : duration * 60 - secondsLeft;
    const rec: ContestHistoryRecord = {
      id: `vc-${Date.now()}`,
      completedAt: new Date().toISOString(),
      durationMinutes: duration,
      elapsedSeconds,
      solvedCount,
      totalProblems: problems.length,
      xpAwarded,
      problemSlugs: problems.filter((p) => p.completed).map((p) => p.slug),
    };
    const next = [rec, ...existing].slice(0, MAX_CONTESTS);
    if (safeSetStorageItem(getScopedKey(CONTEST_HISTORY_BASE_KEY), JSON.stringify(next)).ok) {
      setContestSavedId(rec.id);
      window.dispatchEvent(new Event(CONTEST_EVENT));
    }
  };

  if (phase === "setup") {
    return (
      <div className="flex flex-col gap-6">
        <Card className="max-w-2xl bg-[var(--bg-surface)]">
          <CardHeader>
            <CardTitle as="h2" className="text-lg">
              Configure Virtual Practice Contest
            </CardTitle>
            <p className="text-xs text-[var(--text-muted)]">
              Self-reported virtual practice only — never presented as an official Codeforces or
              LeetCode contest rating. Duplicate completions never award repeat XP.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-xs">
            <div className="flex flex-wrap gap-2">
              {([45, 90, 120] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={`focus-ring cursor-pointer rounded-[var(--radius-md)] border px-4 py-2 font-mono font-semibold ${
                    duration === d
                      ? "border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {d} min
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="font-medium text-[var(--text-secondary)]">Difficulty Set</span>
                <select
                  value={difficulty}
                  onChange={(e) =>
                    setDifficulty(e.target.value as "mixed" | "easy" | "medium" | "hard")
                  }
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-[var(--text-primary)]"
                >
                  <option value="mixed">Mixed</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-[var(--text-secondary)]">Problem Count</span>
                <select
                  value={problemCount}
                  onChange={(e) => setProblemCount(Number(e.target.value))}
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-[var(--text-primary)]"
                >
                  <option value={2}>2 problems</option>
                  <option value={3}>3 problems</option>
                  <option value={4}>4 problems</option>
                </select>
              </label>
            </div>
            <Button onClick={startContest} className="w-fit">
              Start {duration}-Min Contest
            </Button>
          </CardContent>
        </Card>

        {history.length > 0 && (
          <Card className="bg-[var(--bg-surface)]">
            <CardHeader>
              <CardTitle as="h2" className="text-base">
                Contest History ({history.length}) — Self-Reported
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-xs">
              {history.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] px-3 py-2.5"
                >
                  <span className="font-semibold text-[var(--text-primary)]">
                    {c.solvedCount}/{c.totalProblems} completed · +{c.xpAwarded} unique XP
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {formatSec(c.elapsedSeconds)} / {c.durationMinutes}m · {c.completedAt.slice(0, 10)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  const active = problems[activeProblemIdx];

  return (
    <div className="flex flex-col gap-6">
      <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <TimerIcon size={20} className="text-[var(--brand-accent)]" />
            <div>
              <span className="text-xs text-[var(--text-muted)]">
                {phase === "active" ? "Contest Countdown (Wall-Clock)" : "Contest Finished"}
              </span>
              <p className="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {formatSec(secondsLeft)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {phase === "active" ? (
              <Button size="sm" variant="outline" onClick={() => setPhase("review")}>
                Finish &amp; Review
              </Button>
            ) : (
              <>
                <Button size="sm" disabled={Boolean(contestSavedId)} onClick={saveContestResult}>
                  {contestSavedId ? "Result Saved" : "Save Contest Result"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setPhase("setup")}>
                  New Contest
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="mt-4">
          <Progress
            value={solvedCount}
            max={Math.max(1, problems.length)}
            label={`Contest Progress (${solvedCount}/${problems.length})`}
            showPercent
          />
        </div>
      </Card>

      {/* Question Navigator */}
      <div className="flex flex-wrap gap-2">
        {problems.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setActiveProblemIdx(i)}
            className={`focus-ring cursor-pointer rounded-[var(--radius-md)] border px-3 py-1.5 font-mono text-xs font-semibold ${
              i === activeProblemIdx
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                : p.completed
                  ? "border-[var(--status-success)]/40 bg-[var(--status-success-subtle)] text-[var(--status-success)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            Q{i + 1} · {p.title}
          </button>
        ))}
      </div>

      {active && (
        <Card className="bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">{active.title}</h3>
                <Badge variant={active.difficulty} size="sm">
                  {active.difficulty.toUpperCase()}
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{active.topic}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={active.bookmarked ? "secondary" : "outline"}
                leadingIcon={<BookmarkIcon size={14} />}
                onClick={() =>
                  setProblems((prev) =>
                    prev.map((x, idx) =>
                      idx === activeProblemIdx ? { ...x, bookmarked: !x.bookmarked } : x
                    )
                  )
                }
              >
                {active.bookmarked ? "Bookmarked" : "Bookmark"}
              </Button>
              <Button
                size="sm"
                variant={active.completed ? "secondary" : "primary"}
                leadingIcon={<CheckCircleIcon size={14} />}
                onClick={() =>
                  setProblems((prev) =>
                    prev.map((x, idx) =>
                      idx === activeProblemIdx ? { ...x, completed: !x.completed } : x
                    )
                  )
                }
              >
                {active.completed ? "Completed (Self-Reported)" : "Mark Completed"}
              </Button>
              <Link
                href={`/problems/${active.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--brand-accent)] hover:border-[var(--brand-border)]"
              >
                Open Problem ↗
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
