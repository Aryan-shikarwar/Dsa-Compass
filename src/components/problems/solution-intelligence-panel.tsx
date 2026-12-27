"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircleIcon, CheckCircleIcon, LightbulbIcon, SparklesIcon } from "@/components/ui/icons";
import type {
  SolutionIntelligenceReport,
  SolutionQualityState,
} from "@/lib/runner/solution-intelligence";

const STATE_STYLES: Record<
  SolutionQualityState,
  {
    bar: string;
    fillWidth: string;
    badgeVariant: "success" | "brand" | "warning" | "danger" | "neutral";
    border: string;
    dot: string;
  }
> = {
  excellent: {
    bar: "bg-emerald-500",
    fillWidth: "100%",
    badgeVariant: "success",
    border: "border-emerald-500/35",
    dot: "bg-emerald-500",
  },
  good: {
    bar: "bg-teal-500",
    fillWidth: "78%",
    badgeVariant: "brand",
    border: "border-teal-500/35",
    dot: "bg-teal-500",
  },
  "can-improve": {
    bar: "bg-amber-500",
    fillWidth: "54%",
    badgeVariant: "warning",
    border: "border-amber-500/35",
    dot: "bg-amber-500",
  },
  inefficient: {
    bar: "bg-[#ea856f]",
    fillWidth: "28%",
    badgeVariant: "danger",
    border: "border-[#ea856f]/45",
    dot: "bg-[#ea856f]",
  },
  "cannot-determine": {
    bar: "bg-slate-400",
    fillWidth: "16%",
    badgeVariant: "neutral",
    border: "border-[var(--border-subtle)]",
    dot: "bg-slate-400",
  },
};

interface SolutionIntelligencePanelProps {
  report: SolutionIntelligenceReport;
  onDismiss?: () => void;
}

export function SolutionIntelligencePanel({
  report,
  onDismiss,
}: SolutionIntelligencePanelProps) {
  const [expanded, setExpanded] = useState(true);
  const [hintRevealed, setHintRevealed] = useState(false);

  const style = STATE_STYLES[report.qualityState];

  return (
    <section
      aria-label="Solution Intelligence Assessment"
      className={`border-b bg-[var(--bg-surface-subtle)]/90 px-4 py-3.5 transition-colors sm:px-5 ${style.border}`}
    >
      {/* Compact Slim Horizontal Quality Indicator (No arbitrary percentage score) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="focus-ring flex min-w-0 cursor-pointer items-center gap-2 rounded-md text-left"
        >
          <span
            aria-hidden="true"
            className={`inline-block size-2.5 shrink-0 rounded-full ${style.dot}`}
          />
          <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
            Solution Intelligence
          </span>
          <Badge variant={style.badgeVariant} size="sm">
            {report.qualityLabel}
          </Badge>
          <Badge variant="neutral" size="sm">
            {report.optimalityVerdict}
          </Badge>
          <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
            {report.time.estimated} time · {report.space.auxiliary} aux space
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="focus-ring cursor-pointer rounded px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
          >
            {expanded ? "Hide Details" : "Show Details"}
          </button>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss solution analysis"
              className="focus-ring cursor-pointer rounded px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>

      {/* Slim Horizontal Bar — Color + Text Semantics */}
      <div
        role="img"
        aria-label={`Solution quality indicator: ${report.qualityLabel}. Optimality: ${report.optimalityVerdict}.`}
        className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]/70"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${style.bar}`}
          style={{ width: style.fillWidth }}
        />
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--text-primary)] sm:text-[13px]">
        {report.qualitySummary}
      </p>

      {expanded && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {/* Correctness */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                {report.correctness.judgeVerdict === "ACCEPTED" ? (
                  <CheckCircleIcon size={13} className="text-emerald-500" />
                ) : (
                  <AlertCircleIcon size={13} className="text-amber-500" />
                )}
                <span>Correctness</span>
              </div>
              <p className="font-semibold text-[var(--text-primary)]">
                {report.correctness.judgeVerdict}
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">
                Compile: <strong>{report.correctness.compilationStatus}</strong>
                {report.correctness.testsTotal !== null && (
                  <>
                    {" "}
                    · Tests: <strong>{report.correctness.testsPassed}</strong>/
                    {report.correctness.testsTotal} passed
                    {report.correctness.testsFailed! > 0
                      ? ` (${report.correctness.testsFailed} failed)`
                      : ""}
                  </>
                )}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {report.correctness.boundaryStatus}
              </p>
            </div>

            {/* Time Complexity */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              <p className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Time Complexity
              </p>
              <p className="font-mono text-sm font-bold text-[var(--text-primary)]">
                {report.time.estimated}
                {report.time.referenceTime && (
                  <span className="ml-1.5 text-[11px] font-normal text-[var(--text-muted)]">
                    (ref: {report.time.referenceTime})
                  </span>
                )}
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">{report.time.dominantOperations}</p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {report.time.inputImplications}
              </p>
            </div>

            {/* Space Complexity */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              <p className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Space Complexity
              </p>
              <p className="font-mono text-sm font-bold text-[var(--text-primary)]">
                {report.space.auxiliary}
                {report.referenceSpace && (
                  <span className="ml-1.5 text-[11px] font-normal text-[var(--text-muted)]">
                    (ref: {report.referenceSpace})
                  </span>
                )}
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">{report.space.recursionStack}</p>
              {report.space.dataStructures.length > 0 && (
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Extra: {report.space.dataStructures.join(", ")}
                </p>
              )}
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {report.space.inputOutputNote}
              </p>
            </div>

            {/* Optimality & Benchmark */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              <p className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Optimality & Runtime
              </p>
              <p className="font-semibold text-[var(--text-primary)]">{report.optimalityVerdict}</p>
              <p className="mt-1 text-[var(--text-secondary)]">{report.optimalityReason}</p>
              <p className="mt-1.5 border-t border-[var(--border-subtle)] pt-1.5 text-[11px] text-[var(--text-muted)]">
                Runtime:{" "}
                {report.benchmark.measuredRuntimeMs !== null
                  ? `${report.benchmark.measuredRuntimeMs} ms (${report.benchmark.environmentLabel})`
                  : "Not measured yet"}{" "}
                · Memory: {report.benchmark.memoryUsage}
              </p>
            </div>
          </div>

          {/* Spoiler-Gated Optimization Suggestions */}
          {report.improvement && (
            <div className="rounded-[var(--radius-md)] border border-amber-500/30 bg-[var(--bg-surface)] p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                  <LightbulbIcon size={14} className="text-amber-500" />
                  <span>Optimization Opportunity Available ({report.improvement.timeBeforeAfter})</span>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setHintRevealed((prev) => !prev)}
                  leadingIcon={<SparklesIcon size={13} />}
                >
                  {hintRevealed ? "Hide Hint" : "Reveal Optimization Hint"}
                </Button>
              </div>

              {hintRevealed && (
                <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-3 text-[var(--text-secondary)]">
                  <p>
                    <strong className="text-[var(--text-primary)]">Inefficiency:</strong>{" "}
                    {report.improvement.whatIsInefficient}
                  </p>
                  <p>
                    <strong className="text-[var(--text-primary)]">Why it happens:</strong>{" "}
                    {report.improvement.whyItHappens}
                  </p>
                  <p>
                    <strong className="text-[var(--text-primary)]">Suggested Pattern:</strong>{" "}
                    {report.improvement.suggestedPattern}
                  </p>
                  <p>
                    <strong className="text-[var(--text-primary)]">Time / Space:</strong>{" "}
                    <span className="font-mono">{report.improvement.timeBeforeAfter}</span> time ·{" "}
                    <span className="font-mono">{report.improvement.spaceBeforeAfter}</span> space
                  </p>
                  <p>{report.improvement.reasoning}</p>
                  {report.improvement.relatedResources.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {report.improvement.relatedResources.map((res) => (
                        <Link
                          key={res.href}
                          href={res.href}
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1 font-mono text-[11px] font-medium text-[var(--brand-primary)] hover:underline"
                        >
                          {res.label} →
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <p className="text-[11px] text-[var(--text-muted)]">
            Method: {report.analysisMethod} · {report.benchmark.note}
          </p>
        </div>
      )}
    </section>
  );
}
