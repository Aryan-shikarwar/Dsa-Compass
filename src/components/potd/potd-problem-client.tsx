"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircleIcon, FlameIcon } from "@/components/ui/icons";
import { ProblemTerminal } from "@/components/problems/problem-terminal";
import {
  calculatePotdStreak,
  getLocalDateKey,
  getPotdHistorySnapshot,
  markPotdItemSolved,
  parsePotdHistory,
  subscribePotdStorage,
  togglePotdItemSolved,
} from "@/lib/potd/streak";
import { getDailyPotdItems, POTD_PLATFORMS } from "@/lib/data/potd-catalog";

export interface PotdProblemClientDto {
  id: string;
  platform: "geeksforgeeks" | "codechef";
  title: string;
}

interface PotdProblemClientProps {
  problem: PotdProblemClientDto;
}

export function PotdProblemClient({ problem }: PotdProblemClientProps) {
  const historySnapshot = useSyncExternalStore(
    subscribePotdStorage,
    getPotdHistorySnapshot,
    () => "{}"
  );
  const todayKey = getLocalDateKey();
  const streak = useMemo(
    () => calculatePotdStreak(parsePotdHistory(historySnapshot), todayKey),
    [historySnapshot, todayKey]
  );

  const dailyMatch = useMemo(() => {
    return getDailyPotdItems(todayKey).find((item) => item.targetSlug === problem.id) ?? null;
  }, [todayKey, problem.id]);

  const potdItemId = dailyMatch?.id ?? `potd-${problem.platform}-${problem.id}`;
  const isSolvedToday = streak.solvedTodayIds.includes(potdItemId);
  const platformMeta = POTD_PLATFORMS[problem.platform];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <ProblemTerminal
          problemId={problem.id}
          problemSlug={problem.id}
          problemTitle={problem.title}
          onCompiledComplete={() => markPotdItemSolved(potdItemId, todayKey)}
        />
      </div>

      <div className="flex flex-col gap-6">
        <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-400">
                <FlameIcon size={18} />
                <CardTitle as="h3" className="text-base">
                  POTD Streak Tracker
                </CardTitle>
              </div>
              <Badge variant={platformMeta.badgeTone} size="sm">
                {platformMeta.shortLabel}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 px-4 py-3">
              <div>
                <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  Active Streak
                </span>
                <p className="font-mono text-2xl font-bold text-amber-400">
                  {streak.currentStreak} day{streak.currentStreak === 1 ? "" : "s"}
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  Today ({todayKey})
                </span>
                <p className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {streak.todayCompletedCount} / 4 Solved
                </p>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              variant={isSolvedToday ? "secondary" : "primary"}
              onClick={() => togglePotdItemSolved(potdItemId, todayKey)}
              leadingIcon={<CheckCircleIcon size={15} />}
              className="w-full"
            >
              {isSolvedToday ? "Solved Today · Unmark" : "Mark Today's POTD Solved"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
