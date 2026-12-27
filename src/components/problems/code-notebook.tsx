"use client";

import React, { useState, useMemo, useSyncExternalStore } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HistoryIcon, StarIcon, CheckCircleIcon, AlertCircleIcon } from "@/components/ui/icons";
import {
  listNotebookEntries,
  saveNotebookEntry,
  togglePreferredNotebookEntry,
  deleteNotebookEntry,
  diffCodeVersions,
  type NotebookEntry,
  type NotebookOutcome,
} from "@/lib/storage/notebook-storage";
import { STORAGE_SCOPE_EVENT } from "@/lib/storage/account-storage";

interface CodeNotebookProps {
  problemSlug: string;
}

const NOTEBOOK_EVENT = "dsa-compass-notebook-change";

function subscribeNotebook(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(NOTEBOOK_EVENT, cb);
  window.addEventListener(STORAGE_SCOPE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(NOTEBOOK_EVENT, cb);
    window.removeEventListener(STORAGE_SCOPE_EVENT, cb);
  };
}

export function CodeNotebook({ problemSlug }: CodeNotebookProps) {
  const entriesSnapshot = useSyncExternalStore(
    subscribeNotebook,
    () => JSON.stringify(listNotebookEntries(problemSlug)),
    () => "[]"
  );

  const entries = useMemo<NotebookEntry[]>(() => {
    try {
      return JSON.parse(entriesSnapshot) as NotebookEntry[];
    } catch {
      return [];
    }
  }, [entriesSnapshot]);

  const [language, setLanguage] = useState("javascript");
  const [outcome, setOutcome] = useState<NotebookOutcome>("manual");
  const [code, setCode] = useState("");
  const [timeComplexity, setTimeComplexity] = useState("");
  const [spaceComplexity, setSpaceComplexity] = useState("");
  const [explanation, setExplanation] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [compareA, setCompareA] = useState<string>("");
  const [compareB, setCompareB] = useState<string>("");

  const notify = () => window.dispatchEvent(new Event(NOTEBOOK_EVENT));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveNotebookEntry({
      problemSlug,
      language,
      outcome,
      code,
      timeComplexity: timeComplexity.trim() || undefined,
      spaceComplexity: spaceComplexity.trim() || undefined,
      explanation: explanation.trim() || undefined,
    });
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setCode("");
    setExplanation("");
    setTimeComplexity("");
    setSpaceComplexity("");
    setFeedback({ type: "success", text: "Code snapshot saved to your local notebook." });
    notify();
  };

  const diffRows = useMemo(() => {
    if (!compareA || !compareB || compareA === compareB) return null;
    const entryA = entries.find((e) => e.id === compareA);
    const entryB = entries.find((e) => e.id === compareB);
    if (!entryA || !entryB) return null;
    return diffCodeVersions(entryA.code, entryB.code);
  }, [compareA, compareB, entries]);

  return (
    <Card className="bg-[var(--bg-surface)]">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HistoryIcon size={17} className="text-[var(--brand-accent)]" />
            <CardTitle as="h3" className="text-base">
              Code Notebook &amp; Attempt History
            </CardTitle>
          </div>
          <Badge variant="neutral" size="sm">
            {entries.length} / 25 saved locally
          </Badge>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Save explicit code versions with complexity notes and compare diffs. Stored locally in
          your account scope (not server-verified acceptance).
        </p>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {feedback && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs ${
              feedback.type === "success"
                ? "border-[var(--status-success)]/40 bg-[var(--status-success-subtle)] text-[var(--status-success)]"
                : "border-[var(--status-error)]/40 bg-[var(--status-error-subtle)] text-[var(--status-error)]"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircleIcon size={14} />
            ) : (
              <AlertCircleIcon size={14} />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <select
              aria-label="Notebook language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python 3</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="other">Other</option>
            </select>
            <select
              aria-label="Attempt outcome"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value as NotebookOutcome)}
              className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="manual">Manual Snapshot</option>
              <option value="practice-pass">Practice Tests Passed</option>
              <option value="practice-fail">Practice Tests Failed</option>
              <option value="compile-only">Compile Only (Unverified)</option>
            </select>
            <input
              type="text"
              value={timeComplexity}
              onChange={(e) => setTimeComplexity(e.target.value)}
              placeholder="Time e.g. O(n)"
              aria-label="Time complexity note"
              className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            <input
              type="text"
              value={spaceComplexity}
              onChange={(e) => setSpaceComplexity(e.target.value)}
              placeholder="Space e.g. O(1)"
              aria-label="Space complexity note"
              className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={4}
            placeholder="Paste your code snapshot here to archive it in your problem notebook..."
            aria-label="Code snapshot"
            className="focus-ring w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />

          <input
            type="text"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Key observation or approach summary (optional)"
            aria-label="Approach observation"
            className="focus-ring w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />

          <div className="flex justify-end">
            <Button type="submit" size="sm">
              Save Snapshot
            </Button>
          </div>
        </form>

        {entries.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4">
            {entries.length >= 2 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-[var(--text-secondary)]">Compare versions:</span>
                <select
                  aria-label="Base version to compare"
                  value={compareA}
                  onChange={(e) => setCompareA(e.target.value)}
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1 text-xs"
                >
                  <option value="">Select older...</option>
                  {entries.map((e, i) => (
                    <option key={e.id} value={e.id}>
                      v{entries.length - i} · {e.language}
                    </option>
                  ))}
                </select>
                <span className="text-[var(--text-muted)]">vs</span>
                <select
                  aria-label="Newer version to compare"
                  value={compareB}
                  onChange={(e) => setCompareB(e.target.value)}
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1 text-xs"
                >
                  <option value="">Select newer...</option>
                  {entries.map((e, i) => (
                    <option key={e.id} value={e.id}>
                      v{entries.length - i} · {e.language}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {diffRows && (
              <div className="flex flex-col gap-3">
                {(() => {
                  const entryA = entries.find((e) => e.id === compareA);
                  const entryB = entries.find((e) => e.id === compareB);
                  if (!entryA || !entryB) return null;
                  return (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {[
                        { label: "Older Snapshot", e: entryA },
                        { label: "Newer Snapshot", e: entryB },
                      ].map(({ label, e }) => (
                        <div
                          key={label}
                          className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-[11px]"
                        >
                          <div className="font-mono font-semibold text-[var(--brand-accent)]">
                            {label} · {e.language}
                          </div>
                          <div className="mt-1 font-mono text-[var(--text-secondary)]">
                            Time: {e.timeComplexity || "Not noted"} · Space:{" "}
                            {e.spaceComplexity || "Not noted"}
                          </div>
                          <div className="mt-0.5 text-[var(--text-muted)]">
                            Outcome: {e.outcome} (self-reported / local practice)
                          </div>
                          {e.explanation && (
                            <p className="mt-1 text-[var(--text-secondary)]">{e.explanation}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })()}
                <div className="max-h-56 overflow-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2 font-mono text-[11px]">
                  {diffRows.map((row, idx) => (
                    <div
                      key={idx}
                      className={`px-2 py-0.5 whitespace-pre ${
                        row.kind === "added"
                          ? "bg-[var(--status-success-subtle)] text-[var(--status-success)]"
                          : row.kind === "removed"
                            ? "bg-[var(--status-error-subtle)] text-[var(--status-error)]"
                            : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {row.kind === "added" ? "+ " : row.kind === "removed" ? "- " : "  "}
                      {row.text}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {entries.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[var(--text-primary)]">
                        v{entries.length - idx}
                      </span>
                      <Badge variant="neutral" size="sm">
                        {entry.language}
                      </Badge>
                      <Badge
                        variant={entry.outcome === "practice-pass" ? "success" : "neutral"}
                        size="sm"
                      >
                        {entry.outcome}
                      </Badge>
                      {entry.timeComplexity && (
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          T: {entry.timeComplexity}
                        </span>
                      )}
                      {entry.spaceComplexity && (
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          S: {entry.spaceComplexity}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          togglePreferredNotebookEntry(problemSlug, entry.id);
                          notify();
                        }}
                        aria-label="Mark version as preferred"
                        className={`focus-ring inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
                          entry.isPreferred
                            ? "text-[var(--accent-amber)]"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <StarIcon size={13} />
                        {entry.isPreferred ? "Preferred" : "Pin"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCode(entry.code);
                          setLanguage(entry.language);
                          setFeedback({ type: "success", text: `Loaded v${entries.length - idx} into editor.` });
                        }}
                        className="focus-ring cursor-pointer text-[11px] text-[var(--brand-accent)] hover:underline"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteNotebookEntry(problemSlug, entry.id);
                          notify();
                        }}
                        className="focus-ring cursor-pointer text-[11px] text-[var(--status-error)] hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  {entry.explanation && (
                    <p className="mt-1.5 text-[var(--text-secondary)]">{entry.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
