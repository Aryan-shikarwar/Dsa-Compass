"use client";

import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LightbulbIcon, XIcon, CheckCircleIcon } from "@/components/ui/icons";
import { getProblemHint } from "@/lib/data/problem-hints";
import type { ProblemHintGuide } from "@/lib/data/problem-guides-types";
import { useModalFocus } from "@/lib/hooks/use-modal-focus";

interface ProblemHintModalProps {
  open: boolean;
  onClose: () => void;
  problemTitle: string;
  problemSlug: string;
}

export function ProblemHintModal({
  open,
  onClose,
  problemTitle,
  problemSlug,
}: ProblemHintModalProps) {
  const hint: ProblemHintGuide | null = getProblemHint(problemSlug);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  useModalFocus(open, dialogRef, onClose);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hint-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-scale-in relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-xl)] border border-[var(--brand-border)] bg-[var(--bg-surface-elevated)] p-6 text-[var(--text-primary)] shadow-[var(--shadow-elevated)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--status-warning)]/40 bg-[var(--status-warning-subtle)] text-[var(--status-warning)]">
              <LightbulbIcon size={20} />
            </div>
            <div>
              <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                Plain-English Intuition · Zero Code
              </span>
              <h2 id="hint-modal-title" className="text-xl font-bold text-[var(--text-primary)]">
                {problemTitle}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close hint dialog"
            className="focus-ring rounded-[var(--radius-md)] p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
          >
            <XIcon size={20} />
          </button>
        </div>

        {hint ? (
          <div className="flex flex-col gap-6">
            {/* Mental Model */}
            <div className="rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] p-4">
              <h3 className="mb-1.5 text-sm font-bold tracking-wide text-[var(--brand-accent)] uppercase">
                Core Idea (One-Read Intuition)
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
                {hint.mentalModel}
              </p>
            </div>

            {/* Step-by-Step Thinking */}
            <div>
              <h3 className="mb-2.5 text-sm font-bold tracking-wide text-[var(--text-secondary)] uppercase">
                How to Think Through It Step by Step
              </h3>
              <ol className="flex flex-col gap-2">
                {hint.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  >
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-subtle)] font-mono text-xs font-bold text-[var(--brand-accent)]">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* 3 Worked Examples (Easy, Medium, Hard) */}
            <div>
              <h3 className="mb-3 text-sm font-bold tracking-wide text-[var(--text-secondary)] uppercase">
                3 Walkthrough Examples (Easy · Medium · Hard)
              </h3>
              <div className="flex flex-col gap-3">
                {hint.examples.map((ex) => (
                  <div
                    key={ex.level}
                    className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={ex.level} size="sm">
                          {ex.level.toUpperCase()}
                        </Badge>
                        <span className="text-sm font-bold text-[var(--text-primary)]">
                          {ex.title}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        {ex.inputSummary}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {ex.walkthrough}
                    </p>
                    <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--status-success)] sm:text-sm">
                      <CheckCircleIcon size={14} />
                      <span>Result: {ex.answer}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">
            No walkthrough hint is available for this problem yet.
          </p>
        )}

        <div className="mt-6 flex justify-end border-t border-[var(--border-subtle)] pt-4">
          <Button size="sm" onClick={onClose}>
            Got It — Ready to Solve
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface ProblemHintButtonProps {
  problemTitle: string;
  problemSlug: string;
  variant?: "icon" | "button";
  onOpen?: () => void;
}

export function ProblemHintButton({
  problemTitle,
  problemSlug,
  variant = "icon",
  onOpen,
}: ProblemHintButtonProps) {
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    setOpen(true);
    onOpen?.();
  };

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={handleOpen}
          title={`View plain-English hint & 3 examples for ${problemTitle}`}
          aria-label={`View hint for ${problemTitle}`}
          className="focus-ring inline-flex size-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--status-warning)]/30 bg-[var(--status-warning-subtle)] text-[var(--status-warning)] transition-transform hover:scale-105 hover:brightness-110"
        >
          <LightbulbIcon size={16} />
        </button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleOpen}
          leadingIcon={<LightbulbIcon size={15} className="text-[var(--status-warning)]" />}
        >
          Hint &amp; 3 Examples
        </Button>
      )}

      <ProblemHintModal
        open={open}
        onClose={() => setOpen(false)}
        problemTitle={problemTitle}
        problemSlug={problemSlug}
      />
    </>
  );
}
