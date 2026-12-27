"use client";

import React, { useState, useRef, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  BookmarkIcon,
  CheckCircleIcon,
  RotateCwIcon,
  AlertCircleIcon,
  SpinnerIcon,
} from "@/components/ui/icons";
import {
  updateProgressAction,
  scheduleRevisionAction,
  completeRevisionAction,
  toggleBookmarkAction,
} from "@/lib/actions/progress";
import type { SolveStatus } from "@/types/database";

interface ProblemSolverProps {
  problemId: string;
  problemSlug: string;
  initialSolveStatus: SolveStatus | null;
  initialIsBookmarked: boolean;
  initialConfidence: number | null;
  initialNotes: string | null;
  initialNextRevisionAt: string | null;
  initialRevisionCount: number;
  initialLastReviewedAt: string | null;
  initialIsRevisionDue: boolean;
  isDatabaseConnected: boolean;
  externalSolvedTick?: number;
}

export function ProblemSolver({
  problemId,
  initialSolveStatus,
  initialIsBookmarked,
  initialConfidence,
  initialNotes,
  initialNextRevisionAt,
  initialRevisionCount,
  initialLastReviewedAt,
  initialIsRevisionDue,
  isDatabaseConnected,
  externalSolvedTick = 0,
}: ProblemSolverProps) {
  const [solveStatus, setSolveStatus] = useState<SolveStatus | null>(initialSolveStatus);
  const [prevExternalTick, setPrevExternalTick] = useState<number>(externalSolvedTick);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(initialIsBookmarked);
  const [confidence, setConfidence] = useState<number | null>(initialConfidence);
  const [notes, setNotes] = useState<string>(initialNotes ?? "");
  const [nextRevisionAt, setNextRevisionAt] = useState<string | null>(initialNextRevisionAt);
  const [revisionCount, setRevisionCount] = useState<number>(initialRevisionCount);
  const [lastReviewedAt, setLastReviewedAt] = useState<string | null>(initialLastReviewedAt);
  const [isRevisionDue, setIsRevisionDue] = useState<boolean>(initialIsRevisionDue);

  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (externalSolvedTick !== prevExternalTick) {
    setPrevExternalTick(externalSolvedTick);
    if (externalSolvedTick > 0) {
      setSolveStatus("solved_independent");
      setStatusMessage({
        type: "success",
        text: "Code compiled & verified in terminal — marked as Solved Independently!",
      });
    }
  }

  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const showFeedback = (type: "success" | "error", text: string) => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    setStatusMessage({ type, text });
    feedbackTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      feedbackTimerRef.current = null;
    }, 4000);
  };

  // Solve status mutation (partial update — never overwrites unrelated fields)
  const handleSolveStatusChange = async (targetStatus: SolveStatus | null) => {
    if (isSaving || targetStatus === null) return;
    setIsSaving(true);
    const previousStatus = solveStatus;
    setSolveStatus(targetStatus);

    try {
      const res = await updateProgressAction({
        problemId,
        solveStatus: targetStatus,
      });

      if (res.success && res.data) {
        setSolveStatus(res.data.solve_status);
        if (res.data.next_revision_at) {
          setNextRevisionAt(res.data.next_revision_at);
        }
        showFeedback("success", `Progress recorded: ${targetStatus.replace(/_/g, " ")}`);
      } else {
        setSolveStatus(previousStatus);
        showFeedback(
          "error",
          res.error || "Failed to update solve status. Sign in to persist solves."
        );
      }
    } catch {
      setSolveStatus(previousStatus);
      showFeedback("error", "Network error while saving solve status. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Bookmark toggle
  const handleToggleBookmark = async () => {
    if (isSaving) return;
    setIsSaving(true);
    const prevBookmark = isBookmarked;
    const nextBookmark = !isBookmarked;
    setIsBookmarked(nextBookmark);

    try {
      const res = await toggleBookmarkAction(problemId, nextBookmark);
      if (res.success) {
        showFeedback(
          "success",
          nextBookmark ? "Problem saved to bookmarks" : "Problem removed from bookmarks"
        );
      } else {
        setIsBookmarked(prevBookmark);
        showFeedback("error", res.error || "Failed to toggle bookmark.");
      }
    } catch {
      setIsBookmarked(prevBookmark);
      showFeedback("error", "Network error while toggling bookmark. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Confidence rating change
  const handleConfidenceChange = async (val: number) => {
    if (isSaving) return;
    setIsSaving(true);
    const prevConfidence = confidence;
    setConfidence(val);

    try {
      const res = await updateProgressAction({
        problemId,
        confidence: val,
      });

      if (res.success) {
        showFeedback("success", `Confidence set to ${val}/5`);
      } else {
        setConfidence(prevConfidence);
        showFeedback("error", res.error || "Failed to save confidence rating.");
      }
    } catch {
      setConfidence(prevConfidence);
      showFeedback("error", "Network error while saving confidence rating. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Notes save
  const handleSaveNotes = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const res = await updateProgressAction({
        problemId,
        notes: notes.trim() || null,
      });

      if (res.success) {
        showFeedback("success", "Personal notes saved successfully");
      } else {
        showFeedback("error", res.error || "Failed to save notes. Sign in to save study notes.");
      }
    } catch {
      showFeedback("error", "Network error while saving notes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Schedule revision
  const handleScheduleRevision = async (intervalDays: number) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const res = await scheduleRevisionAction({
        problemId,
        intervalDays,
        confidence: confidence ?? undefined,
      });

      if (res.success && res.data) {
        setNextRevisionAt(res.data.next_revision_at);
        setIsRevisionDue(false);
        showFeedback("success", `Revision scheduled (${intervalDays}d interval)`);
      } else {
        showFeedback("error", res.error || "Failed to schedule revision.");
      }
    } catch {
      showFeedback("error", "Network error while scheduling revision. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Complete revision review
  const handleCompleteRevision = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const res = await completeRevisionAction({
        problemId,
        confidence: confidence ?? undefined,
      });

      if (res.success && res.data) {
        setNextRevisionAt(res.data.next_revision_at);
        setRevisionCount(res.data.revision_count);
        setLastReviewedAt(res.data.last_reviewed_at);
        setIsRevisionDue(false);
        showFeedback(
          "success",
          `Revision completed! Next interval: ${res.data.revision_interval_days} days`
        );
      } else {
        showFeedback("error", res.error || "Failed to complete revision.");
      }
    } catch {
      showFeedback("error", "Network error while completing revision. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Database Connection Notice if offline */}
      {!isDatabaseConnected && (
        <div className="flex items-center gap-2 rounded-[var(--radius-lg)] border border-[var(--brand-border)]/50 bg-[var(--brand-subtle)]/40 p-3 text-xs text-[var(--text-secondary)]">
          <AlertCircleIcon size={14} className="shrink-0 text-[var(--brand-primary)]" />
          <span>
            Database preview mode: Configure Neon Postgres &amp; Better Auth in .env.local to
            persist personal solves and revision history.
          </span>
        </div>
      )}

      {/* Status Feedback Toast */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2 rounded-[var(--radius-lg)] p-3 text-xs font-medium transition-all ${
            statusMessage.type === "success"
              ? "border border-[var(--status-success)]/30 bg-[var(--status-success)]/10 text-[var(--status-success)]"
              : "border border-[var(--status-error)]/30 bg-[var(--status-error)]/10 text-[var(--status-error)]"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircleIcon size={16} className="shrink-0" />
          ) : (
            <AlertCircleIcon size={16} className="shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main Solving Status Control */}
      <Card className="bg-[var(--bg-surface)]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              Solving Progress &amp; Bookmark
            </span>
            <div className="flex items-center gap-2">
              {isSaving && <SpinnerIcon size={14} className="text-[var(--text-muted)]" />}
              <button
                type="button"
                disabled={isSaving}
                onClick={handleToggleBookmark}
                className={`focus-ring inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                  isBookmarked
                    ? "border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 text-[var(--status-warning)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
                aria-label={isBookmarked ? "Remove bookmark" : "Bookmark this problem"}
              >
                <BookmarkIcon
                  size={13}
                  className={isBookmarked ? "fill-[var(--status-warning)]" : ""}
                />
                <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
              </button>
            </div>
          </div>
          <CardTitle as="h3" className="text-base">
            Solve Status
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              {
                id: "attempted" as SolveStatus,
                label: "Attempted",
                desc: "Work in progress or partial solution",
              },
              {
                id: "solved_with_hints" as SolveStatus,
                label: "Solved with Hints",
                desc: "Solved using editorial or discussion hints",
              },
              {
                id: "solved_independent" as SolveStatus,
                label: "Solved Independently",
                desc: "Solved cleanly without assistance",
              },
            ].map((option) => {
              const isSelected = solveStatus === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSolveStatusChange(option.id)}
                  className={`focus-ring flex flex-col items-start gap-1 rounded-[var(--radius-lg)] border p-3.5 text-left transition-all disabled:opacity-50 ${
                    isSelected
                      ? "border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-primary)] shadow-xs"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-xs font-semibold sm:text-sm">{option.label}</span>
                    {isSelected && (
                      <CheckCircleIcon size={16} className="text-[var(--brand-primary)]" />
                    )}
                  </div>
                  <span className="text-[11px] leading-tight opacity-80">{option.desc}</span>
                </button>
              );
            })}
          </div>

          {/* Algorithmic Confidence Rating */}
          <div className="flex flex-col gap-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--text-primary)]">
                Algorithmic Confidence (1 to 5)
              </span>
              <span className="font-mono text-[var(--text-muted)]">
                {confidence ? `${confidence} / 5` : "Unrated"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleConfidenceChange(num)}
                  className={`focus-ring flex size-8 items-center justify-center rounded-[var(--radius-md)] font-mono text-xs font-semibold transition-colors disabled:opacity-50 ${
                    confidence === num
                      ? "bg-[var(--brand-primary)] text-white shadow-xs"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                  aria-label={`Rate confidence ${num} out of 5`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Spaced Repetition & Revision Management */}
      <Card className="bg-[var(--bg-surface)]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              Retention Engine
            </span>
            <RotateCwIcon size={16} className="text-[var(--brand-primary)]" />
          </div>
          <CardTitle as="h3" className="text-base">
            Spaced Revision Queue
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--text-secondary)]">Current Status</span>
              {isRevisionDue ? (
                <Badge variant="warning" size="sm" dot>
                  Due Today
                </Badge>
              ) : nextRevisionAt ? (
                <Badge variant="info" size="sm">
                  Scheduled for {new Date(nextRevisionAt).toLocaleDateString()}
                </Badge>
              ) : (
                <span className="font-mono text-xs text-[var(--text-muted)]">Not Scheduled</span>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Completed Reviews: {revisionCount}</span>
              {lastReviewedAt && (
                <span>Last reviewed: {new Date(lastReviewedAt).toLocaleDateString()}</span>
              )}
            </div>

            {isRevisionDue && (
              <Button
                size="sm"
                variant="primary"
                onClick={handleCompleteRevision}
                className="mt-2 w-full"
                leadingIcon={<CheckCircleIcon size={14} />}
              >
                Complete Review Session
              </Button>
            )}
          </div>

          {/* Schedule Revision Presets */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Schedule Next Review In:
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { days: 1, label: "24 Hours" },
                { days: 3, label: "3 Days" },
                { days: 7, label: "7 Days" },
                { days: 21, label: "21 Days" },
                { days: 60, label: "60 Days" },
              ].map((item) => (
                <Button
                  key={item.days}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => handleScheduleRevision(item.days)}
                  className="w-full text-xs"
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Study Notes */}
      <Card className="bg-[var(--bg-surface)]">
        <CardHeader>
          <CardTitle as="h3" className="text-base">
            Personal Study Notes
          </CardTitle>
          <span className="text-xs text-[var(--text-muted)]">
            Record edge cases, key insights, and time/space complexity notes for your interview
            revision.
          </span>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="E.g., Time: O(N), Space: O(1). Watch out for negative numbers and integer overflow when calculating mid..."
            rows={4}
            className="focus-ring w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            aria-label="Personal study notes for this problem"
          />
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {notes.length} / 5000 characters
            </span>
            <Button size="sm" variant="outline" onClick={handleSaveNotes} disabled={isSaving}>
              Save Notes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
