"use client";

import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldAlertIcon, XIcon, CheckCircleIcon } from "@/components/ui/icons";
import { getProblemEdgeCases } from "@/lib/data/problem-edge-cases";
import { useModalFocus } from "@/lib/hooks/use-modal-focus";

interface ProblemEdgeCasesModalProps {
  open: boolean;
  onClose: () => void;
  problemTitle: string;
  problemSlug: string;
}

export function ProblemEdgeCasesModal({
  open,
  onClose,
  problemTitle,
  problemSlug,
}: ProblemEdgeCasesModalProps) {
  const guide = getProblemEdgeCases(problemSlug);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  useModalFocus(open, dialogRef, onClose);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edge-cases-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-scale-in relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-xl)] border border-[var(--diff-hard-border)] bg-[var(--bg-surface-elevated)] p-6 text-[var(--text-primary)] shadow-[var(--shadow-elevated)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--diff-hard-border)] bg-[var(--diff-hard-subtle)] text-[var(--diff-hard)]">
              <ShieldAlertIcon size={20} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold tracking-wider text-[var(--diff-hard)] uppercase">
                  Failure Traps &amp; Boundary Checklist
                </span>
                <Badge variant="neutral" size="sm">
                  No Spoilers · Conceptual Only
                </Badge>
              </div>
              <h2
                id="edge-cases-modal-title"
                className="mt-0.5 text-xl font-bold text-[var(--text-primary)]"
              >
                Edge Cases: {problemTitle}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close edge cases dialog"
            className="focus-ring rounded-[var(--radius-md)] p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
          >
            <XIcon size={20} />
          </button>
        </div>

        {guide ? (
          <div className="flex flex-col gap-5">
            <div className="rounded-[var(--radius-lg)] border border-[var(--status-warning)]/30 bg-[var(--status-warning-subtle)] p-4">
              <p className="text-sm leading-relaxed font-medium text-[var(--text-primary)]">
                {guide.summary}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {guide.pitfalls.map((pitfall, idx) => (
                <div
                  key={pitfall.title}
                  className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--diff-hard-subtle)] font-mono text-xs font-bold text-[var(--diff-hard)]">
                      {idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                      {pitfall.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    <strong className="font-semibold text-[var(--text-primary)]">
                      Where it fails:{" "}
                    </strong>
                    {pitfall.whyItFails}
                  </p>
                  <div className="mt-2.5 flex items-start gap-2 rounded-[var(--radius-md)] bg-[var(--status-success-subtle)] px-3 py-2 text-xs text-[var(--status-success)] sm:text-sm">
                    <CheckCircleIcon size={15} className="mt-0.5 shrink-0" />
                    <span>
                      <strong>How to guard: </strong>
                      {pitfall.whatToGuard}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">
            No edge case guide is available for this problem yet.
          </p>
        )}

        <div className="mt-6 flex justify-end border-t border-[var(--border-subtle)] pt-4">
          <Button size="sm" onClick={onClose}>
            Got It — Check My Logic
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface ProblemEdgeCasesButtonProps {
  problemTitle: string;
  problemSlug: string;
  variant?: "icon" | "button";
}

export function ProblemEdgeCasesButton({
  problemTitle,
  problemSlug,
  variant = "button",
}: ProblemEdgeCasesButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title={`View common edge-case failures for ${problemTitle}`}
          aria-label={`View edge cases for ${problemTitle}`}
          className="focus-ring inline-flex size-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--diff-hard-border)] bg-[var(--diff-hard-subtle)] text-[var(--diff-hard)] transition-transform hover:scale-105 hover:brightness-110"
        >
          <ShieldAlertIcon size={16} />
        </button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setOpen(true)}
          leadingIcon={<ShieldAlertIcon size={15} className="text-[var(--diff-hard)]" />}
        >
          Edge Cases
        </Button>
      )}

      <ProblemEdgeCasesModal
        open={open}
        onClose={() => setOpen(false)}
        problemTitle={problemTitle}
        problemSlug={problemSlug}
      />
    </>
  );
}
