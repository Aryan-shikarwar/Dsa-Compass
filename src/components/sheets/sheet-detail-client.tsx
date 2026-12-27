"use client";

import React, { useState, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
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
import type { SheetDetail } from "@/lib/db/catalog";

interface SheetDetailClientProps {
  sheet: SheetDetail;
}

export function SheetDetailClient({ sheet }: SheetDetailClientProps) {
  const localCompletedIds = useSyncExternalStore(
    subscribeActiveStorageScope,
    () => {
      const done: string[] = [];
      for (const p of sheet.problems) {
        if (safeGetStorageItem(getLocalCompletedKey(p.problemId)) === "true") {
          done.push(p.problemId);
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
  const [selectedSection, setSelectedSection] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [page, setPage] = useState<number>(1);
  const [showAllRows, setShowAllRows] = useState<boolean>(false);
  const PAGE_SIZE = 50;
  const [bookmarkStates, setBookmarkStates] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const p of sheet.problems) {
      init[p.problemId] = p.isBookmarked;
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
      // Revert if error
      setBookmarkStates((prev) => ({ ...prev, [problemId]: current }));
    }
    setPendingBookmarks((prev) => ({ ...prev, [problemId]: false }));
  };

  // Filter problems
  const filteredProblems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return sheet.problems.filter((p) => {
      // Search
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        (p.subtopic?.toLowerCase().includes(q) ?? false) ||
        p.sectionName.toLowerCase().includes(q);

      // Difficulty
      const matchDiff = selectedDifficulty === "all" || p.difficulty === selectedDifficulty;

      // Section
      const matchSection = selectedSection === "all" || p.sectionName === selectedSection;

      // Status
      let matchStatus = true;
      if (selectedStatus === "solved") {
        matchStatus =
          p.solveStatus === "solved_independent" ||
          p.solveStatus === "solved_with_hints" ||
          localCompletedSet.has(p.problemId);
      } else if (selectedStatus === "attempted") {
        matchStatus = p.solveStatus === "attempted";
      } else if (selectedStatus === "unattempted") {
        matchStatus = p.solveStatus === null && !localCompletedSet.has(p.problemId);
      }

      return matchSearch && matchDiff && matchSection && matchStatus;
    });
  }, [sheet.problems, searchQuery, selectedDifficulty, selectedSection, selectedStatus, localCompletedSet]);

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const displayedProblems = showAllRows
    ? filteredProblems
    : filteredProblems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Group by section for clean structured learning path
  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of sheet.problems) {
      counts[p.sectionName] = (counts[p.sectionName] ?? 0) + 1;
    }
    return counts;
  }, [sheet.problems]);

  return (
    <div className="flex flex-col gap-8">
      {/* Real-time Completion Progress Banner */}
      <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-subtle)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-primary)] uppercase">
              Curated Roadmap Progress
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {sheet.solvedCount} of {sheet.totalProblems} Solved
              </span>
              <span className="font-mono text-sm font-medium text-[var(--text-muted)]">
                ({sheet.completionPercentage}%)
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {sheet.remainingCount === 0 && sheet.totalProblems > 0
                ? "Congratulations! You have completed every canonical problem in this sheet."
                : `${sheet.remainingCount} questions remaining to complete this sheet.`}
            </p>
          </div>

          <div className="w-full sm:w-64">
            <Progress
              value={sheet.solvedCount}
              max={sheet.totalProblems}
              variant={sheet.completionPercentage === 100 ? "easy" : "brand"}
              size="md"
            />
          </div>
        </div>
      </div>

      {/* Self-Description & Attribution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-1 rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] p-4 text-sm">
          <span className="font-mono text-xs font-bold tracking-wider text-[var(--brand-accent)] uppercase">
            Who Is This Sheet For?
          </span>
          <p className="leading-relaxed text-[var(--text-primary)]">{sheet.targetAudience}</p>
        </div>

        <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-4 text-sm text-[var(--text-secondary)]">
          <LayersIcon size={18} className="mt-0.5 shrink-0 text-[var(--brand-accent)]" />
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-[var(--text-primary)]">
              Source &amp; Attribution
            </span>
            <p className="leading-relaxed">{sheet.verificationNote}</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <div className="w-full max-w-md">
            <Input
              id="sheet-problem-search"
              placeholder="Search problems in this sheet by title or pattern..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leadingIcon={<SearchIcon size={16} />}
              aria-label="Filter problems in sheet"
            />
          </div>

          {/* Quick Difficulty Pills */}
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

        {/* Section and Solve Status Secondary Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="font-medium text-[var(--text-muted)]">
            {sheet.sections.length} Sections · Filter:
          </span>
          <select
            value={selectedSection}
            onChange={(e) => {
              setSelectedSection(e.target.value);
              setPage(1);
            }}
            className="focus-ring cursor-pointer rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
            aria-label="Filter by section"
          >
            <option value="all">All Sections ({sheet.problems.length} questions)</option>
            {sheet.sections.map((sec) => (
              <option key={sec} value={sec}>
                {sec} ({sectionCounts[sec] ?? 0})
              </option>
            ))}
          </select>
          <span className="ml-auto font-mono text-[11px] text-[var(--text-muted)]">
            Showing {displayedProblems.length} of {filteredProblems.length} matching ({sheet.totalProblems} total)
          </span>

          <span className="ml-3 font-medium text-[var(--text-muted)]">Status:</span>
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
      </div>

      {/* Ordered Problem List Table */}
      {filteredProblems.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={20} className="text-[var(--text-muted)]" />}
          title="No problems match your filters"
          description="Try broadening your search or resetting the difficulty and section filters."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedDifficulty("all");
                setSelectedSection("all");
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
                  <th scope="col" className="w-12 px-3 py-3 text-center font-medium">
                    #
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Problem Title
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
                    Section
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Difficulty
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="w-32 px-2 py-3 text-center font-medium">
                    Guides &amp; Video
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
                {displayedProblems.map((prob) => {
                  const isBookmarked = bookmarkStates[prob.problemId] ?? false;
                  const isPending = pendingBookmarks[prob.problemId] ?? false;
                  const videoLink = getSheetOwnerVideoLink(prob.title, sheet.creatorId, prob.slug);

                  return (
                    <tr
                      key={prob.problemId}
                      className="transition-all duration-200 hover:bg-[var(--brand-subtle)]/45"
                    >
                      <td className="px-3 py-3.5 text-center font-mono text-xs text-[var(--text-muted)]">
                        {prob.sortOrder}
                      </td>

                      <td className="px-4 py-3.5 font-medium text-[var(--text-primary)]">
                        <div className="flex flex-col gap-0.5">
                          <Link
                            href={`/problems/${prob.slug}?sheet=${sheet.slug}`}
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

                      <td className="hidden px-4 py-3.5 font-mono text-xs text-[var(--text-secondary)] md:table-cell">
                        {prob.sectionName}
                      </td>

                      <td className="px-3 py-3.5">
                        <Badge variant={prob.difficulty} size="sm">
                          {prob.difficulty.toUpperCase()}
                        </Badge>
                      </td>

                      <td className="px-3 py-3.5">
                        {prob.solveStatus === "solved_independent" ||
                        localCompletedSet.has(prob.problemId) ? (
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
                            href={videoLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Watch ${videoLink.creatorLabel} YouTube explanation for ${prob.title}`}
                            aria-label={`Watch ${videoLink.creatorLabel} video for ${prob.title}`}
                            className="focus-ring inline-flex size-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--status-info)]/35 bg-[var(--status-info-subtle)] text-[var(--status-info)] transition-transform hover:scale-105 hover:brightness-110"
                          >
                            <VideoIcon size={16} />
                          </a>
                        </div>
                      </td>

                      <td className="px-2 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(prob.problemId)}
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
                          <Link href={`/problems/${prob.slug}?sheet=${sheet.slug}`}>
                            <Button
                              size="sm"
                              variant={prob.hasInAppRunner ? "primary" : "secondary"}
                              className="h-7 px-2.5 text-xs"
                              leadingIcon={<TerminalIcon size={12} />}
                            >
                              {prob.hasInAppRunner ? "Solve" : "Track"}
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
          {filteredProblems.length > PAGE_SIZE && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 px-4 py-3 text-xs">
              <span className="font-mono text-[var(--text-muted)]">
                {showAllRows
                  ? `Showing all ${filteredProblems.length} questions`
                  : `Page ${safePage} of ${totalPages} (${filteredProblems.length} total questions)`}
              </span>
              <div className="flex items-center gap-2">
                {!showAllRows && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowAllRows((prev) => !prev)}
                >
                  {showAllRows ? `Paginate (${PAGE_SIZE}/page)` : `Show All (${filteredProblems.length})`}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
