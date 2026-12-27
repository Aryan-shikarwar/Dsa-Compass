"use client";

import React, { useState, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import {
  SearchIcon,
  ExternalLinkIcon,
  BookmarkIcon,
  CodeIcon,
  LayersIcon,
  TerminalIcon,
  VideoIcon,
} from "@/components/ui/icons";
import { toggleBookmarkAction } from "@/lib/actions/progress";
import { ProblemHintButton } from "@/components/problems/problem-hint-modal";
import { ProblemEdgeCasesButton } from "@/components/problems/problem-edge-cases-modal";
import { getSheetOwnerVideoLink } from "@/lib/data/youtube-links";
import {
  getLocalCompletedKey,
  safeGetStorageItem,
  subscribeActiveStorageScope,
} from "@/lib/storage/account-storage";
import type { ProblemSummary } from "@/lib/db/catalog";

interface ProblemCatalogClientProps {
  problems: ProblemSummary[];
}

export function ProblemCatalogClient({ problems }: ProblemCatalogClientProps) {
  const localCompletedIds = useSyncExternalStore(
    subscribeActiveStorageScope,
    () => {
      const done: string[] = [];
      for (const p of problems) {
        if (safeGetStorageItem(getLocalCompletedKey(p.id)) === "true") {
          done.push(p.id);
        }
      }
      return done.join(",");
    },
    () => ""
  );

  const localCompletedSet = useMemo(
    () => new Set(localCompletedIds ? localCompletedIds.split(",") : []),
    [localCompletedIds]
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [bookmarkStates, setBookmarkStates] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const p of problems) {
      init[p.id] = p.isBookmarked;
    }
    return init;
  });
  const [pendingBookmarks, setPendingBookmarks] = useState<Record<string, boolean>>({});

  const handleToggleBookmark = async (problemId: string) => {
    const current = bookmarkStates[problemId] ?? false;
    const next = !current;

    // Optimistic update
    setBookmarkStates((prev) => ({ ...prev, [problemId]: next }));
    setPendingBookmarks((prev) => ({ ...prev, [problemId]: true }));

    const res = await toggleBookmarkAction(problemId, next);
    if (!res.success) {
      setBookmarkStates((prev) => ({ ...prev, [problemId]: current }));
    }
    setPendingBookmarks((prev) => ({ ...prev, [problemId]: false }));
  };

  // Collect unique topics
  const allTopics = useMemo(() => {
    const set = new Set<string>();
    for (const p of problems) {
      set.add(p.topic);
    }
    return Array.from(set).sort();
  }, [problems]);

  // Filter problems
  const filteredProblems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return problems.filter((p) => {
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        (p.subtopic?.toLowerCase().includes(q) ?? false);

      const matchDiff = selectedDifficulty === "all" || p.difficulty === selectedDifficulty;

      const matchTopic =
        selectedTopic === "all" || p.topic.toLowerCase() === selectedTopic.toLowerCase();

      let matchStatus = true;
      if (selectedStatus === "solved") {
        matchStatus =
          p.solveStatus === "solved_independent" || p.solveStatus === "solved_with_hints";
      } else if (selectedStatus === "attempted") {
        matchStatus = p.solveStatus === "attempted";
      } else if (selectedStatus === "unattempted") {
        matchStatus = p.solveStatus === null;
      }

      return matchSearch && matchDiff && matchTopic && matchStatus;
    });
  }, [problems, searchQuery, selectedDifficulty, selectedTopic, selectedStatus]);

  return (
    <div className="flex flex-col gap-6">
      {/* Search and Filters Bar */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <div className="w-full max-w-md">
            <Input
              id="catalog-search"
              placeholder="Search 50+ canonical problems by title, topic, or pattern..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leadingIcon={<SearchIcon size={16} />}
              aria-label="Search canonical problems"
            />
          </div>

          {/* Difficulty pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {["all", "easy", "medium", "hard"].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={`focus-ring cursor-pointer rounded-full px-3 py-1 font-mono text-xs font-medium uppercase transition-colors ${
                  selectedDifficulty === diff
                    ? "bg-[var(--brand-primary)] text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {diff === "all" ? "All Difficulties" : diff}
              </button>
            ))}
          </div>
        </div>

        {/* Topic and Status Selectors */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-[var(--text-muted)]">Topic:</span>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="focus-ring cursor-pointer rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
              aria-label="Filter by topic"
            >
              <option value="all">All Topics ({problems.length})</option>
              {allTopics.map((t) => (
                <option key={t} value={t.toLowerCase()}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-medium text-[var(--text-muted)]">Status:</span>
            <div className="flex items-center gap-1">
              {[
                { id: "all", label: "All" },
                { id: "solved", label: "Solved" },
                { id: "attempted", label: "Attempted" },
                { id: "unattempted", label: "Unattempted" },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStatus(st.id)}
                  className={`focus-ring cursor-pointer rounded px-2 py-0.5 text-xs transition-colors ${
                    selectedStatus === st.id
                      ? "bg-[var(--bg-surface-subtle)] font-semibold text-[var(--brand-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <span className="ml-auto font-mono text-[11px] text-[var(--text-muted)]">
            Showing {filteredProblems.length} of {problems.length} canonical problems
          </span>
        </div>
      </div>

      {/* Problems Table */}
      {filteredProblems.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={20} className="text-[var(--text-muted)]" />}
          title="No problems found"
          description="Try modifying your search keywords or switching filters to view other algorithmic questions."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedDifficulty("all");
                setSelectedTopic("all");
                setSelectedStatus("all");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm sm:text-base">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 font-mono text-xs tracking-wider text-[var(--text-muted)] uppercase sm:text-sm">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Problem
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Topic
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Difficulty
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">
                    Sheets Included
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="w-24 px-2 py-3 text-center font-medium">
                    Guides
                  </th>
                  <th scope="col" className="w-16 px-2 py-3 text-center font-medium">
                    Save
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Practice
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredProblems.map((prob) => {
                  const isBookmarked = bookmarkStates[prob.id] ?? false;
                  const isPending = pendingBookmarks[prob.id] ?? false;
                  const defaultVideo = getSheetOwnerVideoLink(prob.title, "neetcode", prob.slug);

                  return (
                    <tr
                      key={prob.id}
                      className="transition-all duration-200 hover:bg-[var(--brand-subtle)]/45"
                    >
                      <td className="px-4 py-3.5 font-medium text-[var(--text-primary)]">
                        <div className="flex flex-col gap-0.5">
                          <Link
                            href={`/problems/${prob.slug}`}
                            className="focus-ring inline-flex items-center gap-1.5 rounded hover:text-[var(--brand-primary)]"
                          >
                            <CodeIcon size={14} className="shrink-0 text-[var(--text-muted)]" />
                            <span className="font-medium">{prob.title}</span>
                          </Link>
                          {prob.subtopic && (
                            <span className="font-mono text-xs text-[var(--text-muted)] sm:text-sm">
                              {prob.subtopic}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs text-[var(--text-secondary)]">
                        {prob.topic}
                      </td>

                      <td className="px-3 py-3.5">
                        <Badge variant={prob.difficulty} size="sm">
                          {prob.difficulty.toUpperCase()}
                        </Badge>
                      </td>

                      <td className="hidden px-4 py-3.5 font-mono text-xs text-[var(--text-muted)] lg:table-cell">
                        <span
                          className="inline-flex items-center gap-1.5"
                          title={prob.sheets.map((s) => s.title).join(", ")}
                        >
                          <LayersIcon size={12} className="text-[var(--brand-primary)]" />
                          <span>{prob.sheetsCount} sheets</span>
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        {prob.solveStatus === "solved_independent" ||
                        localCompletedSet.has(prob.id) ? (
                          <Badge variant="success" size="sm" dot>
                            Solved
                          </Badge>
                        ) : prob.solveStatus === "solved_with_hints" ? (
                          <Badge variant="info" size="sm" dot>
                            With Hints
                          </Badge>
                        ) : prob.solveStatus === "attempted" ? (
                          <Badge variant="warning" size="sm" dot>
                            Attempted
                          </Badge>
                        ) : (
                          <span className="font-mono text-xs text-[var(--text-muted)]">—</span>
                        )}
                      </td>

                      <td className="px-2 py-3.5 text-center">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <ProblemHintButton problemTitle={prob.title} problemSlug={prob.slug} />
                          <ProblemEdgeCasesButton
                            problemTitle={prob.title}
                            problemSlug={prob.slug}
                            variant="icon"
                          />
                          <a
                            href={defaultVideo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Watch ${defaultVideo.creatorLabel} YouTube video for ${prob.title}`}
                            aria-label={`Watch YouTube video for ${prob.title}`}
                            className="focus-ring inline-flex size-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--status-info)]/35 bg-[var(--status-info-subtle)] text-[var(--status-info)] transition-transform hover:scale-105 hover:brightness-110"
                          >
                            <VideoIcon size={16} />
                          </a>
                        </div>
                      </td>

                      <td className="px-2 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(prob.id)}
                          disabled={isPending}
                          className={`focus-ring inline-flex size-7 items-center justify-center rounded transition-colors ${
                            isBookmarked
                              ? "text-[var(--status-warning)] hover:bg-[var(--bg-surface-subtle)]"
                              : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                          }`}
                          aria-label={
                            isBookmarked
                              ? `Remove bookmark for ${prob.title}`
                              : `Bookmark ${prob.title}`
                          }
                        >
                          <BookmarkIcon
                            size={14}
                            className={isBookmarked ? "fill-[var(--status-warning)]" : ""}
                          />
                        </button>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Link href={`/problems/${prob.slug}`}>
                            <Button
                              size="sm"
                              className="h-7 px-2.5 text-xs"
                              leadingIcon={<TerminalIcon size={12} />}
                            >
                              Solve
                            </Button>
                          </Link>
                          <a
                            href={prob.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="focus-ring inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs font-medium text-[var(--brand-accent)] hover:underline"
                            aria-label={`Practice ${prob.title} on ${prob.platform} (opens in new tab)`}
                          >
                            <span className="hidden sm:inline">{prob.platform}</span>
                            <ExternalLinkIcon size={12} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
