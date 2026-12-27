"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DownloadIcon, TargetIcon, ArrowRightIcon } from "@/components/ui/icons";
import {
  getPotdHistorySnapshot,
  parsePotdHistory,
  subscribePotdStorage,
  getLocalDateKey,
} from "@/lib/potd/streak";
import {
  buildWorkspaceExportPayload,
  buildWorkspaceExportCsv,
  importWorkspaceExportPayload,
} from "@/lib/storage/data-export";
import { buildWeeklyLearningReview } from "@/lib/learning/weekly-review";
import type { WeakTopicRecommendation } from "@/lib/learning/weak-topics";
import type { TopicMasteryItem } from "@/lib/db/catalog";

interface InsightsClientProps {
  weakTopics: WeakTopicRecommendation[];
  topicMastery: TopicMasteryItem[];
  difficultyCounts: { easy: number; medium: number; hard: number };
}

function addDays(dateKey: string, delta: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y!, m! - 1, d!, 12, 0, 0);
  dt.setDate(dt.getDate() + delta);
  return getLocalDateKey(dt);
}

const EMPTY_SUB = () => () => {};

export function InsightsClient({
  weakTopics,
  topicMastery,
  difficultyCounts,
}: InsightsClientProps) {
  const todayKey = useSyncExternalStore(
    EMPTY_SUB,
    () => getLocalDateKey(),
    () => ""
  );

  const historyRaw = useSyncExternalStore(
    subscribePotdStorage,
    getPotdHistorySnapshot,
    () => "{}"
  );

  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const history = useMemo(() => parsePotdHistory(historyRaw), [historyRaw]);

  // Weekly activity & 30-day consistency derived strictly from real local log records
  const weeklyMetrics = useMemo(() => {
    if (!todayKey) {
      return { last7DaysCompletions: 0, activeDaysLast30: 0 };
    }
    let last7 = 0;
    let active30 = 0;
    for (let offset = 0; offset < 30; offset++) {
      const dk = addDays(todayKey, -offset);
      const count = Array.isArray(history[dk]) ? history[dk]!.length : 0;
      if (offset < 7) last7 += count;
      if (count > 0) active30++;
    }
    return { last7DaysCompletions: last7, activeDaysLast30: active30 };
  }, [todayKey, history]);

  // Last 12 weeks (84 days) contribution heatmap
  const heatmapDays = useMemo(() => {
    if (!todayKey) return [];
    const days: Array<{ dateKey: string; count: number }> = [];
    for (let offset = 83; offset >= 0; offset--) {
      const dk = addDays(todayKey, -offset);
      const count = Array.isArray(history[dk]) ? history[dk]!.length : 0;
      days.push({ dateKey: dk, count });
    }
    return days;
  }, [todayKey, history]);

  const totalCatalog = difficultyCounts.easy + difficultyCounts.medium + difficultyCounts.hard;

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const payload = buildWorkspaceExportPayload();
    downloadFile(
      JSON.stringify(payload, null, 2),
      `dsa-compass-export-${todayKey || "workspace"}.json`,
      "application/json"
    );
  };

  const handleExportCsv = () => {
    const payload = buildWorkspaceExportPayload();
    downloadFile(
      buildWorkspaceExportCsv(payload),
      `dsa-compass-export-${todayKey || "workspace"}.csv`,
      "text/csv;charset=utf-8"
    );
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const res = importWorkspaceExportPayload(text);
      if (res.ok) {
        setImportFeedback({
          type: "success",
          text: `Imported ${res.importedItems} new item(s) into your active local scope (existing records preserved).`,
        });
      } else {
        setImportFeedback({ type: "error", text: res.error || "Import failed." });
      }
    } catch {
      setImportFeedback({ type: "error", text: "Unable to read the selected file." });
    }
  };

  const weeklyReview = useMemo(() => {
    if (!todayKey) return null;
    const payload = buildWorkspaceExportPayload();
    return buildWeeklyLearningReview({
      todayKey,
      dailyHistory: history,
      localCompletedIds: payload.localCompletedProblemIds,
      overdueRevisions: weakTopics.reduce((sum, w) => sum + w.overdueRevisions, 0),
    });
  }, [todayKey, history, weakTopics]);

  const selectedCount = selectedDay ? (history[selectedDay]?.length ?? 0) : 0;

  return (
    <div className="flex flex-col gap-8">
      {/* Honest Storage Scope Notice */}
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 px-4 py-3 text-xs text-[var(--text-secondary)]">
        <strong className="text-[var(--text-primary)]">Storage mode:</strong> Unless Neon Postgres
        and Better Auth are configured, activity, notebook entries, and study plans are stored{" "}
        <strong>locally in this browser only</strong> and are not synced across devices. Use Export /
        Import JSON below for backups.
      </div>

      {/* Real Weekly Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="bg-[var(--bg-surface)] p-4">
          <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
            Last 7 Days (Self-Reported)
          </span>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)]">
            {weeklyMetrics.last7DaysCompletions}
          </p>
          <p className="text-xs text-[var(--text-muted)]">Daily challenge check-ins</p>
        </Card>
        <Card className="bg-[var(--bg-surface)] p-4">
          <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
            30-Day Consistency
          </span>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)]">
            {weeklyMetrics.activeDaysLast30} / 30 days
          </p>
          <p className="text-xs text-[var(--text-muted)]">Active days recorded locally</p>
        </Card>
        <Card className="bg-[var(--bg-surface)] p-4">
          <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
            Topics Meeting Evidence Gate
          </span>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)]">
            {weakTopics.filter((t) => t.minimumEvidenceMet).length} / {weakTopics.length}
          </p>
          <p className="text-xs text-[var(--text-muted)]">Requires ≥2 attempts per topic</p>
        </Card>
      </div>
      {/* Contribution Heatmap */}
      <Card className="bg-[var(--bg-surface)]">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle as="h2" className="text-lg">
              Self-Reported Daily Activity Heatmap (12 Weeks)
            </CardTitle>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <span>Less</span>
              <span className="size-3 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]" />
              <span className="size-3 rounded-[2px] bg-[var(--brand-primary)]/35" />
              <span className="size-3 rounded-[2px] bg-[var(--brand-primary)]/70" />
              <span className="size-3 rounded-[2px] bg-[var(--brand-primary)]" />
              <span>More</span>
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Derived from your local self-reported daily challenge log. Click any cell to inspect.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="overflow-x-auto pb-1">
            <div className="grid grid-flow-col grid-rows-7 gap-1.5" style={{ width: "fit-content" }}>
              {heatmapDays.map((day) => {
                const intensity =
                  day.count === 0
                    ? "border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
                    : day.count === 1
                      ? "bg-[var(--brand-primary)]/35"
                      : day.count === 2
                        ? "bg-[var(--brand-primary)]/70"
                        : "bg-[var(--brand-primary)]";
                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    onClick={() => setSelectedDay(day.dateKey)}
                    title={`${day.dateKey}: ${day.count} self-reported completion(s)`}
                    aria-label={`${day.dateKey}: ${day.count} completions`}
                    className={`focus-ring size-3.5 cursor-pointer rounded-[2px] transition-transform hover:scale-125 sm:size-4 ${intensity} ${
                      selectedDay === day.dateKey ? "ring-2 ring-[var(--accent-amber)]" : ""
                    }`}
                  />
                );
              })}
            </div>
          </div>
          {selectedDay && (
            <div className="font-mono text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{selectedDay}:</strong> {selectedCount}{" "}
              self-reported daily challenge completion{selectedCount === 1 ? "" : "s"}.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Difficulty Distribution & Weak Topic Detection */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="bg-[var(--bg-surface)]">
          <CardHeader>
            <CardTitle as="h2" className="text-lg">
              Catalog Difficulty Mix
            </CardTitle>
            <p className="text-xs text-[var(--text-muted)]">
              {totalCatalog} canonical problems currently mapped in this repository.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-3.5">
            <Progress value={difficultyCounts.easy} max={totalCatalog} variant="easy" label={`Easy (${difficultyCounts.easy})`} showPercent />
            <Progress value={difficultyCounts.medium} max={totalCatalog} variant="medium" label={`Medium (${difficultyCounts.medium})`} showPercent />
            <Progress value={difficultyCounts.hard} max={totalCatalog} variant="hard" label={`Hard (${difficultyCounts.hard})`} showPercent />
          </CardContent>
        </Card>

        <Card className="bg-[var(--bg-surface)] lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TargetIcon size={17} className="text-[var(--brand-accent)]" />
                <CardTitle as="h2" className="text-lg">
                  Weak Topic Detection (Rule-Based)
                </CardTitle>
              </div>
              <Badge variant="neutral" size="sm">
                Deterministic Scoring
              </Badge>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Scored 0–100 from incomplete ratio (35 pts), low confidence (30 pts), overdue
              revisions (20 pts), and recency decay (15 pts). Never invents mastery from 1 solve.
            </p>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {weakTopics.slice(0, 6).map((item) => (
              <div
                key={item.topic}
                className="flex flex-col justify-between gap-2.5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3.5"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.topic}
                    </span>
                    <Badge
                      variant={
                        item.masteryLabel === "Needs Attention"
                          ? "warning"
                          : item.masteryLabel === "Strong"
                            ? "success"
                            : "neutral"
                      }
                      size="sm"
                    >
                      {item.masteryLabel}
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.reasons[0]}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2">
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {item.minimumEvidenceMet && item.priorityScore !== null
                      ? `Priority ${item.priorityScore}/100 · ${item.dataSource}`
                      : `Insufficient evidence (${item.distinctProblems}/2)`}
                  </span>
                  {item.recommendedProblems[0] && (
                    <Link
                      href={`/problems/${item.recommendedProblems[0].slug}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-accent)] hover:underline"
                    >
                      Practice <ArrowRightIcon size={12} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Topic Breakdown */}
      <Card className="bg-[var(--bg-surface)]">
        <CardHeader>
          <CardTitle as="h2" className="text-lg">
            Topic Coverage
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {topicMastery.map((t) => (
            <div key={t.topic} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--text-primary)]">{t.topic}</span>
                <span className="font-mono text-[var(--text-muted)]">
                  {t.solvedCount}/{t.totalCount}
                </span>
              </div>
              <Progress value={t.solvedCount} max={t.totalCount} size="sm" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Weekly Learning Review */}
      {weeklyReview && (
        <Card className="bg-[var(--bg-surface)]">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle as="h2" className="text-lg">
                Weekly Learning Review ({weeklyReview.weekStartKey} → {weeklyReview.weekEndKey})
              </CardTitle>
              <Badge variant="neutral" size="sm">
                Trend: {weeklyReview.confidenceTrend} · Local
              </Badge>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Derived strictly from recorded local activity — no fabricated streaks or scores.
            </p>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3 text-xs">
              <div className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                Completed (Self-Reported)
              </div>
              <p className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)]">
                {weeklyReview.problemsCompleted}
              </p>
              <p className="mt-1 text-[var(--text-muted)]">
                E:{weeklyReview.difficultyMix.easy} · M:{weeklyReview.difficultyMix.medium} · H:
                {weeklyReview.difficultyMix.hard}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3 text-xs">
              <div className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                Overdue Reviews
              </div>
              <p className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)]">
                {weeklyReview.revisionsMissed}
              </p>
              <p className="mt-1 text-[var(--text-muted)]">
                {weeklyReview.topicsPracticed.length} topic(s) practiced
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3 text-xs">
              <div className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                Next-Week Guidance
              </div>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                {weeklyReview.recommendations.slice(0, 2).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personal Data Export & Import */}
      <Card id="data-export" className="border-[var(--brand-border)] bg-[var(--bg-surface)]">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle as="h2" className="text-lg">
                Export &amp; Import Local Workspace Data
              </CardTitle>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Download or restore your scoped code notebook, study plan, practice completions,
                daily challenge log, and preferences. Imports validate schema strictly and preserve
                existing records. No tokens or credentials are ever included.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="sr-only"
                aria-label="Import workspace JSON backup"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Import JSON
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleExportJson}
                leadingIcon={<DownloadIcon size={14} />}
              >
                Export JSON
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleExportCsv}
                leadingIcon={<DownloadIcon size={14} />}
              >
                Export CSV
              </Button>
            </div>
          </div>
          {importFeedback && (
            <p
              role="status"
              className={`mt-2 text-xs font-medium ${
                importFeedback.type === "success"
                  ? "text-[var(--status-success)]"
                  : "text-[var(--status-error)]"
              }`}
            >
              {importFeedback.text}
            </p>
          )}
        </CardHeader>
      </Card>
    </div>
  );
}
