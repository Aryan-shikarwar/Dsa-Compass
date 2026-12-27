"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import {
  CheckCircleIcon,
  CodeIcon,
  LightbulbIcon,
  PlayIcon,
  SearchIcon,
  TrophyIcon,
} from "@/components/ui/icons";
import {
  COMPETITIVE_LEVELS,
  COMPETITIVE_PROBLEMS,
  type CompetitivePlatform,
  type CompetitiveProblem,
} from "@/lib/data/competitive-catalog";
import {
  computeCompetitiveRatingProfile,
  formatOfficialRating,
  getCpSolvedSnapshot,
  getQuestionRatingDelta,
  parseCpSolvedSet,
  subscribeCpStorage,
  toggleCpProblemSolved,
} from "@/lib/data/competitive-rating";

export function CompetitiveArenaClient() {
  const solvedSnapshot = useSyncExternalStore(subscribeCpStorage, getCpSolvedSnapshot, () => "[]");

  const solvedSet = useMemo(() => parseCpSolvedSet(solvedSnapshot), [solvedSnapshot]);

  const [selectedLevel, setSelectedLevel] = useState<number | "all">("all");
  const [selectedPlatform, setSelectedPlatform] = useState<CompetitivePlatform | "all">("all");
  const [selectedStatus, setSelectedStatus] = useState<"all" | "solved" | "unsolved">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});

  const ratingProfile = useMemo(() => computeCompetitiveRatingProfile(solvedSet), [solvedSet]);

  const toggleHint = (problemId: string) => {
    setExpandedHints((prev) => ({ ...prev, [problemId]: !prev[problemId] }));
  };

  const levelProgressMap = useMemo(() => {
    const map = new Map<number, { solved: number; total: number }>();
    for (const lvl of COMPETITIVE_LEVELS) {
      map.set(lvl.level, { solved: 0, total: 0 });
    }
    for (const prob of COMPETITIVE_PROBLEMS) {
      const entry = map.get(prob.level);
      if (entry) {
        entry.total += 1;
        if (solvedSet.has(prob.id)) {
          entry.solved += 1;
        }
      }
    }
    return map;
  }, [solvedSet]);

  const totalSolved = solvedSet.size;
  const totalCount = COMPETITIVE_PROBLEMS.length;

  const filteredProblems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return COMPETITIVE_PROBLEMS.filter((prob) => {
      if (selectedLevel !== "all" && prob.level !== selectedLevel) return false;
      if (selectedPlatform !== "all" && prob.platform !== selectedPlatform) return false;
      const isSolved = solvedSet.has(prob.id);
      if (selectedStatus === "solved" && !isSolved) return false;
      if (selectedStatus === "unsolved" && isSolved) return false;

      if (!q) return true;
      return (
        prob.title.toLowerCase().includes(q) ||
        prob.code.toLowerCase().includes(q) ||
        prob.tags.some((t) => t.toLowerCase().includes(q)) ||
        String(prob.rating).includes(q)
      );
    });
  }, [selectedLevel, selectedPlatform, selectedStatus, searchQuery, solvedSet]);

  const groupedByLevel = useMemo(() => {
    const groups: Array<{
      levelMeta: (typeof COMPETITIVE_LEVELS)[number];
      problems: CompetitiveProblem[];
    }> = [];

    for (const lvl of COMPETITIVE_LEVELS) {
      const items = filteredProblems.filter((p) => p.level === lvl.level);
      if (items.length > 0) {
        groups.push({ levelMeta: lvl, problems: items });
      }
    }

    return groups;
  }, [filteredProblems]);

  return (
    <div className="flex flex-col gap-8">
      {/* Overall Ladder Progress & Independent CP Rating Banner */}
      <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-elevated)] backdrop-blur-xl sm:p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand-primary)] text-[var(--brand-text)] shadow-[var(--shadow-subtle)]">
              <TrophyIcon size={22} />
            </div>
            <div>
              <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                DSA Compass Arena XP · Practice Ladder
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                7-Tier Practice Ladder ({totalSolved} / {totalCount} Completed)
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                Codeforces problems display official ratings verified via the Codeforces API; CSES
                tasks are shown as Not rated. Arena XP is a platform-specific practice score, not an
                official competitive programming rating.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:w-[460px] lg:shrink-0">
            {/* Independent DSA Compass Arena XP Card */}
            <div className="flex flex-col justify-between gap-2 rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--bg-surface-subtle)]/80 px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                  Arena XP
                </span>
                <Badge variant={ratingProfile.badgeVariant} size="sm">
                  {ratingProfile.rankTitle}
                </Badge>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-mono text-2xl font-bold ${ratingProfile.rankColorClass}`}>
                  {ratingProfile.rating}
                </span>
                <span className="font-mono text-xs font-semibold text-[var(--status-success)]">
                  +{ratingProfile.ratingGained} XP
                </span>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {ratingProfile.nextRankTitle
                  ? `+${ratingProfile.pointsToNextRank} XP to ${ratingProfile.nextRankTitle}`
                  : `Max tier · Top CF solved: ${ratingProfile.maxSolvedRating ?? "—"}`}
              </span>
            </div>

            {/* Overall Ladder Completion */}
            <div className="flex flex-col justify-between gap-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 px-4 py-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[var(--text-muted)]">Ladder Progress</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {Math.round((totalSolved / totalCount) * 100)}%
                </span>
              </div>
              <Progress value={totalSolved} max={totalCount} size="md" variant="brand" />
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Highest official CF solved:{" "}
                {ratingProfile.maxSolvedRating
                  ? `CF ${ratingProfile.maxSolvedRating}`
                  : "None yet"}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Level Selector Cards (7 Tiers, 10 Questions Each) */}
      <section aria-label="Difficulty Ladder Levels" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
            Select Toughness Level (10 Questions Each)
          </h3>
          {selectedLevel !== "all" && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedLevel("all")}>
              Show All 7 Levels
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setSelectedLevel("all")}
            className={`focus-ring flex cursor-pointer flex-col justify-between gap-2 rounded-[var(--radius-lg)] border p-3.5 text-left transition-all duration-200 ${
              selectedLevel === "all"
                ? "border-[var(--brand-primary)] bg-[var(--brand-subtle)] shadow-[var(--shadow-subtle)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-border)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <Badge variant="brand" size="sm">
                All Levels
              </Badge>
              <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                {totalSolved} / {totalCount}
              </span>
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Complete CP Ladder</p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                All 70 questions from 800 to 1400+
              </p>
            </div>
          </button>

          {COMPETITIVE_LEVELS.map((lvl) => {
            const stats = levelProgressMap.get(lvl.level) ?? { solved: 0, total: 10 };
            const isSelected = selectedLevel === lvl.level;

            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setSelectedLevel(isSelected ? "all" : lvl.level)}
                className={`focus-ring flex cursor-pointer flex-col justify-between gap-2 rounded-[var(--radius-lg)] border p-3.5 text-left transition-all duration-200 ${
                  isSelected
                    ? "border-[var(--brand-primary)] bg-[var(--brand-subtle)] shadow-[var(--shadow-subtle)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-border)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={lvl.badgeTone} size="sm">
                    {lvl.ratingLabel}
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                    {stats.solved} / {stats.total}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">Level {lvl.level}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                    {lvl.title.replace(/^Level \d+ · /, "")}
                  </p>
                </div>
                <Progress
                  value={stats.solved}
                  max={stats.total}
                  size="sm"
                  variant={stats.solved === stats.total ? "easy" : "brand"}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Filters Bar */}
      <div className="flex flex-col items-stretch justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)] sm:flex-row sm:items-center">
        <div className="w-full max-w-md">
          <Input
            id="competitive-search"
            placeholder="Search by code (e.g. 4A, 1520D), title, rating, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leadingIcon={<SearchIcon size={16} />}
            aria-label="Search competitive coding problems"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Platform Filter */}
          {(["all", "codeforces", "cses"] as const).map((plat) => (
            <button
              key={plat}
              type="button"
              onClick={() => setSelectedPlatform(plat)}
              className={`focus-ring cursor-pointer rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                selectedPlatform === plat
                  ? "bg-[var(--brand-primary)] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {plat === "all" ? "All Platforms" : plat === "cses" ? "CSES" : "Codeforces"}
            </button>
          ))}

          <span className="mx-1 hidden h-4 w-px bg-[var(--border-subtle)] sm:inline-block" />

          {/* Status Filter */}
          {(["all", "unsolved", "solved"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              className={`focus-ring cursor-pointer rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                selectedStatus === st
                  ? "bg-[var(--accent-violet)] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Progressive Question Sections */}
      {groupedByLevel.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={20} className="text-[var(--text-muted)]" />}
          title="No competitive problems match your filters"
          description="Try clearing your search query or switching level and platform filters."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedLevel("all");
                setSelectedPlatform("all");
                setSelectedStatus("all");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-8">
          {groupedByLevel.map(({ levelMeta, problems }) => {
            const stats = levelProgressMap.get(levelMeta.level) ?? { solved: 0, total: 10 };

            return (
              <section key={levelMeta.level} className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/80 px-4 py-3">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={levelMeta.badgeTone} size="sm">
                        {levelMeta.ratingLabel}
                      </Badge>
                      <h3 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">
                        {levelMeta.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                      {levelMeta.subtitle}
                    </p>
                  </div>

                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
                    {stats.solved} / {stats.total} Solved
                  </span>
                </div>

                <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 font-mono text-xs tracking-wider text-[var(--text-muted)] uppercase">
                          <th className="w-12 px-3 py-3 text-center">Done</th>
                          <th className="w-12 px-2 py-3 text-center">#</th>
                          <th className="px-4 py-3">Problem</th>
                          <th className="hidden px-3 py-3 md:table-cell">Platform &amp; Level</th>
                          <th className="hidden px-3 py-3 lg:table-cell">Topics</th>
                          <th className="w-20 px-3 py-3 text-center">Idea</th>
                          <th className="w-32 px-4 py-3 text-right">Solve Here</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {problems.map((prob) => {
                          const isSolved = solvedSet.has(prob.id);
                          const isHintOpen = Boolean(expandedHints[prob.id]);
                          const officialRatingLabel = formatOfficialRating(prob);
                          const ratingDelta = getQuestionRatingDelta(prob);

                          return (
                            <React.Fragment key={prob.id}>
                              <tr
                                className={`transition-colors duration-150 hover:bg-[var(--brand-subtle)]/40 ${
                                  isSolved ? "bg-[var(--status-success-subtle)]/25" : ""
                                }`}
                              >
                                <td className="px-3 py-3.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => toggleCpProblemSolved(prob.id)}
                                    aria-label={
                                      isSolved
                                        ? `Mark ${prob.title} as unsolved`
                                        : `Mark ${prob.title} as solved`
                                    }
                                    className={`focus-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-full border transition-all ${
                                      isSolved
                                        ? "border-[var(--status-success)] bg-[var(--status-success)] text-white"
                                        : "border-[var(--border-strong)] text-transparent hover:border-[var(--brand-primary)]"
                                    }`}
                                  >
                                    <CheckCircleIcon size={15} />
                                  </button>
                                </td>

                                <td className="px-2 py-3.5 text-center font-mono text-xs text-[var(--text-muted)]">
                                  {prob.order}
                                </td>

                                <td className="px-4 py-3.5">
                                  <div className="flex flex-col gap-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="rounded bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--brand-accent)]">
                                        {prob.code}
                                      </span>
                                      <Link
                                        href={`/competitive/${prob.id}`}
                                        className="focus-ring font-semibold text-[var(--text-primary)] hover:text-[var(--brand-accent)] hover:underline"
                                      >
                                        {prob.title}
                                      </Link>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5 md:hidden">
                                      <Badge variant="neutral" size="sm">
                                        {prob.platform === "cses" ? "CSES" : "Codeforces"}
                                      </Badge>
                                      <Badge variant={levelMeta.badgeTone} size="sm">
                                        {officialRatingLabel}
                                      </Badge>
                                      <span className="font-mono text-[11px] font-semibold text-[var(--status-success)]">
                                        +{ratingDelta} XP
                                      </span>
                                    </div>
                                  </div>
                                </td>

                                <td className="hidden px-3 py-3.5 md:table-cell">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <Badge variant="neutral" size="sm">
                                      {prob.platform === "cses" ? "CSES" : "Codeforces"}
                                    </Badge>
                                    <Badge variant={levelMeta.badgeTone} size="sm">
                                      {officialRatingLabel}
                                    </Badge>
                                    <span className="font-mono text-[11px] font-semibold text-[var(--status-success)]">
                                      +{ratingDelta} XP
                                    </span>
                                  </div>
                                </td>

                                <td className="hidden px-3 py-3.5 lg:table-cell">
                                  <div className="flex flex-wrap gap-1.5">
                                    {prob.tags.map((tag) => (
                                      <span
                                        key={tag}
                                        className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </td>

                                <td className="px-3 py-3.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => toggleHint(prob.id)}
                                    aria-expanded={isHintOpen}
                                    title="Toggle approach hint"
                                    className={`focus-ring inline-flex size-8 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border transition-all ${
                                      isHintOpen
                                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                                        : "border-[var(--status-warning)]/35 bg-[var(--status-warning-subtle)] text-[var(--status-warning)] hover:brightness-110"
                                    }`}
                                  >
                                    <LightbulbIcon size={16} />
                                  </button>
                                </td>

                                <td className="px-4 py-3.5 text-right">
                                  <Link
                                    href={`/competitive/${prob.id}`}
                                    className="focus-ring inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--brand-border)] bg-[var(--brand-primary)] px-3.5 py-1 font-mono text-xs font-semibold text-[var(--brand-text)] shadow-xs transition-colors hover:bg-[var(--brand-hover)]"
                                  >
                                    <CodeIcon size={12} />
                                    <span>Solve</span>
                                    <PlayIcon size={10} />
                                  </Link>
                                </td>
                              </tr>

                              {isHintOpen && (
                                <tr className="bg-[var(--brand-subtle)]/35">
                                  <td colSpan={7} className="px-5 py-3 text-xs sm:text-sm">
                                    <div className="flex items-start gap-2.5 text-[var(--text-primary)]">
                                      <LightbulbIcon
                                        size={16}
                                        className="mt-0.5 shrink-0 text-[var(--status-warning)]"
                                      />
                                      <div>
                                        <span className="font-mono text-xs font-bold text-[var(--brand-accent)] uppercase">
                                          Approach Intuition:{" "}
                                        </span>
                                        <span className="text-[var(--text-secondary)]">
                                          {prob.hint}
                                        </span>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
