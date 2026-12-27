"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import {
  SearchIcon,
  ExternalLinkIcon,
  ArrowRightIcon,
  ChevronLeftIcon,
  LayersIcon,
  RotateCwIcon,
  UsersIcon,
  VideoIcon,
} from "@/components/ui/icons";
import { AiGuideButton } from "@/components/ai/ai-guide-modal";
import type { SheetSummary } from "@/lib/db/catalog";

interface SheetLibraryClientProps {
  sheets: SheetSummary[];
  recentProblem?: {
    slug: string;
    title: string;
    difficulty: "easy" | "medium" | "hard";
    solveStatus: string | null;
  } | null;
}

interface CreatorGroup {
  creatorId: string;
  creatorName: string;
  creatorTagline: string;
  youtubeChannelUrl: string | null;
  sheets: SheetSummary[];
  totalProblems: number;
}

const CREATOR_DISPLAY_ORDER = ["striver", "neetcode", "yangshun", "love-babbar", "dsa-compass"];

export function SheetLibraryClient({ sheets, recentProblem }: SheetLibraryClientProps) {
  // null = Step 1 (Ask user whose sheet they want to solve); string = creatorId or "all"
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("all");

  // Group sheets by creator/person
  const creatorGroups = useMemo<CreatorGroup[]>(() => {
    const map = new Map<string, CreatorGroup>();
    for (const sheet of sheets) {
      const existing = map.get(sheet.creatorId);
      if (existing) {
        existing.sheets.push(sheet);
        existing.totalProblems += sheet.totalProblems;
      } else {
        map.set(sheet.creatorId, {
          creatorId: sheet.creatorId,
          creatorName: sheet.creatorName,
          creatorTagline: sheet.creatorTagline,
          youtubeChannelUrl: sheet.youtubeChannelUrl,
          sheets: [sheet],
          totalProblems: sheet.totalProblems,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      const ia = CREATOR_DISPLAY_ORDER.indexOf(a.creatorId);
      const ib = CREATOR_DISPLAY_ORDER.indexOf(b.creatorId);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [sheets]);

  const activeCreator = useMemo(
    () => creatorGroups.find((g) => g.creatorId === selectedCreatorId) ?? null,
    [creatorGroups, selectedCreatorId]
  );

  // Scope sheets to selected creator (or all)
  const scopedSheets = useMemo(() => {
    if (!selectedCreatorId || selectedCreatorId === "all") return sheets;
    return sheets.filter((s) => s.creatorId === selectedCreatorId);
  }, [sheets, selectedCreatorId]);

  // Collect unique topics for scoped sheets
  const allTopics = useMemo(() => {
    const set = new Set<string>();
    for (const s of scopedSheets) {
      for (const t of s.topics) {
        set.add(t);
      }
    }
    return Array.from(set);
  }, [scopedSheets]);

  // Filter sheets
  const filteredSheets = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return scopedSheets.filter((sheet) => {
      const matchSearch =
        !q ||
        sheet.title.toLowerCase().includes(q) ||
        sheet.author.toLowerCase().includes(q) ||
        sheet.targetAudience.toLowerCase().includes(q) ||
        (sheet.description?.toLowerCase().includes(q) ?? false);

      const matchTopic =
        selectedTopic === "all" ||
        sheet.topics.some((t) => t.toLowerCase() === selectedTopic.toLowerCase());

      return matchSearch && matchTopic;
    });
  }, [scopedSheets, searchQuery, selectedTopic]);

  const handleSelectCreator = (creatorId: string) => {
    setSelectedCreatorId(creatorId);
    setSearchQuery("");
    setSelectedTopic("all");
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Continue Preparation Banner if student has a recent problem */}
      {recentProblem && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-white">
              <RotateCwIcon size={16} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                Resume Preparation
              </span>
              <p className="text-base font-medium text-[var(--text-primary)]">
                {recentProblem.title}{" "}
                <Badge variant={recentProblem.difficulty} size="sm" className="ml-1">
                  {recentProblem.difficulty.toUpperCase()}
                </Badge>
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                Status:{" "}
                {recentProblem.solveStatus
                  ? recentProblem.solveStatus.replace(/_/g, " ")
                  : "attempted"}
              </p>
            </div>
          </div>
          <Link href={`/problems/${recentProblem.slug}`} className="shrink-0">
            <Button size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
              Continue Solving
            </Button>
          </Link>
        </div>
      )}

      {/* Step 1: Creator / Person Selector */}
      {selectedCreatorId === null ? (
        <section
          aria-labelledby="creator-picker-heading"
          className="animate-fade-up flex flex-col gap-6"
        >
          <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--brand-border)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)] backdrop-blur-xl sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand-primary)] text-[var(--brand-text)] shadow-[var(--shadow-subtle)]">
                <UsersIcon size={22} />
              </div>
              <div>
                <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                  Step 1 · Choose Your Mentor &amp; Roadmap
                </span>
                <h2
                  id="creator-picker-heading"
                  className="mt-0.5 text-xl font-bold text-[var(--text-primary)] sm:text-2xl"
                >
                  Whose sheet would you like to solve?
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)] sm:text-base">
                  Pick a creator or career track below to see all of their sheets, who each sheet is
                  built for, and direct video explanations.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <AiGuideButton label="Confused? Ask AI" size="sm" variant="primary" />
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => handleSelectCreator("all")}
                trailingIcon={<ArrowRightIcon size={14} />}
              >
                Browse All {sheets.length} Sheets
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {creatorGroups.map((group, idx) => (
              <Card
                key={group.creatorId}
                interactive
                role="button"
                tabIndex={0}
                onClick={() => handleSelectCreator(group.creatorId)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectCreator(group.creatorId);
                  }
                }}
                style={{ animationDelay: `${idx * 60}ms` }}
                className="animate-fade-up flex flex-col justify-between"
              >
                <CardHeader>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="brand" size="sm">
                      {group.sheets.length} {group.sheets.length === 1 ? "Sheet" : "Sheets"}
                    </Badge>
                    {group.youtubeChannelUrl && (
                      <Badge variant="info" size="sm">
                        <span className="inline-flex items-center gap-1">
                          <VideoIcon size={12} />
                          YouTube Explanations
                        </span>
                      </Badge>
                    )}
                  </div>
                  <CardTitle as="h3">{group.creatorName}</CardTitle>
                  <CardDescription>{group.creatorTagline}</CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-2.5">
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm">
                    <span className="font-mono text-xs font-semibold text-[var(--text-muted)] uppercase">
                      Included Sheets &amp; Who They Are Suitable For:
                    </span>
                    <ul className="mt-2 space-y-2.5 text-sm text-[var(--text-primary)]">
                      {group.sheets.map((s) => (
                        <li
                          key={s.slug}
                          className="border-b border-[var(--border-subtle)] pb-2 last:border-b-0 last:pb-0"
                        >
                          <div className="flex items-center justify-between gap-2 font-medium">
                            <span className="truncate">{s.title}</span>
                            <span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
                              {s.totalProblems} Qs
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {s.targetAudience}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>

                <CardFooter>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    Canonical Sync Enabled
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-accent)]">
                    <span>Open Sheets</span>
                    <ArrowRightIcon size={14} />
                  </span>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      ) : (
        /* Step 2: Sheets for Selected Creator (or All) */
        <div className="animate-fade-up flex flex-col gap-6">
          {/* Creator Context Bar with Back Button */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--brand-border)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-subtle)] backdrop-blur-xl">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedCreatorId(null)}
                leadingIcon={<ChevronLeftIcon size={15} />}
              >
                Choose Another Person
              </Button>
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                  {activeCreator
                    ? activeCreator.creatorName
                    : `All Curated Sheets (${sheets.length})`}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  {activeCreator
                    ? activeCreator.creatorTagline
                    : "Showing every classic and job-focused DSA sheet with canonical deduplication."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeCreator?.youtubeChannelUrl && (
                <a
                  href={activeCreator.youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring"
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<VideoIcon size={15} className="text-[var(--diff-hard)]" />}
                    trailingIcon={<ExternalLinkIcon size={12} />}
                  >
                    Creator YouTube Channel
                  </Button>
                </a>
              )}
              {selectedCreatorId !== "all" && (
                <Button variant="ghost" size="sm" onClick={() => handleSelectCreator("all")}>
                  Show All Sheets
                </Button>
              )}
            </div>
          </div>

          {/* Deduplication Callout */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface)] text-[var(--brand-accent)] shadow-xs">
                <LayersIcon size={15} />
              </div>
              <div className="flex flex-col gap-0.5">
                <h3 className="font-mono text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
                  Cross-Sheet Deduplication Engine
                </h3>
                <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                  Problems exist once canonically. Solving a question here automatically marks it
                  completed across every overlapping sheet.
                </p>
              </div>
            </div>
          </div>

          {/* Search and Filters Bar */}
          <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
            <div className="w-full max-w-md">
              <Input
                id="sheet-search"
                placeholder="Search sheets by title, audience, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leadingIcon={<SearchIcon size={16} />}
                aria-label="Search sheets"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setSelectedTopic("all")}
                className={`focus-ring cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors sm:text-sm ${
                  selectedTopic === "all"
                    ? "bg-[var(--brand-primary)] text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                All Topics
              </button>
              {allTopics.slice(0, 5).map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className={`focus-ring cursor-pointer rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm ${
                    selectedTopic === topic
                      ? "bg-[var(--brand-primary)] text-white"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {/* Sheets Grid */}
          {filteredSheets.length === 0 ? (
            <EmptyState
              icon={<SearchIcon size={20} className="text-[var(--text-muted)]" />}
              title="No sheets match your search"
              description={`No DSA sheets found matching "${searchQuery}".`}
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedTopic("all");
                  }}
                >
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredSheets.map((sheet, index) => (
                <Card
                  key={sheet.id}
                  style={{ animationDelay: `${Math.min(index, 6) * 65}ms` }}
                  className="card-elevate animate-fade-up flex flex-col justify-between"
                >
                  <CardHeader>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="brand" size="sm">
                          {sheet.includedProblemCount} / {sheet.expectedSourceCount} Included
                        </Badge>
                        <Badge
                          variant={sheet.coverageStatus === "COMPLETE" ? "success" : "warning"}
                          size="sm"
                        >
                          {sheet.coverageStatus}
                        </Badge>
                      </div>
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        By {sheet.author}
                      </span>
                    </div>
                    <CardTitle as="h3">
                      <Link
                        href={`/sheets/${sheet.slug}`}
                        className="transition-colors hover:text-[var(--brand-accent)] focus:outline-hidden"
                      >
                        {sheet.title}
                      </Link>
                    </CardTitle>
                    <CardDescription>{sheet.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="flex flex-col gap-4">
                    {/* Completion Progress Bar */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium text-[var(--text-secondary)]">Completion</span>
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                          {sheet.solvedCount} / {sheet.totalProblems} ({sheet.completionPercentage}
                          %)
                        </span>
                      </div>
                      <Progress
                        value={sheet.solvedCount}
                        max={sheet.totalProblems}
                        size="sm"
                        variant={sheet.completionPercentage === 100 ? "easy" : "brand"}
                      />
                    </div>

                    {/* Topics Preview */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {sheet.topics.slice(0, 4).map((topic) => (
                        <span
                          key={topic}
                          className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-secondary)]"
                        >
                          {topic}
                        </span>
                      ))}
                      {sheet.topics.length > 4 && (
                        <span className="rounded-[var(--radius-sm)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                          +{sheet.topics.length - 4} more
                        </span>
                      )}
                    </div>

                    {/* Suitable For Description placed right below each sheet */}
                    <div className="rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] p-3.5 text-sm">
                      <span className="font-mono text-xs font-bold tracking-wider text-[var(--brand-accent)] uppercase">
                        Who Is This Sheet Suitable For?
                      </span>
                      <p className="mt-1 leading-relaxed text-[var(--text-primary)]">
                        {sheet.targetAudience}
                      </p>
                    </div>
                  </CardContent>

                  <CardFooter className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs sm:text-sm">
                    {sheet.source_url ? (
                      <a
                        href={sheet.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring inline-flex items-center gap-1 font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--brand-accent)]"
                        aria-label={`Official source link for ${sheet.title} (opens in new tab)`}
                      >
                        <span>Official Source</span>
                        <ExternalLinkIcon size={12} />
                      </a>
                    ) : (
                      <span className="text-[var(--text-muted)]">Verified Sheet</span>
                    )}

                    <Link href={`/sheets/${sheet.slug}`}>
                      <Button size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
                        Open Sheet
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
