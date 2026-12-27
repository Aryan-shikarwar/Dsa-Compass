"use client";

import React, { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircleIcon,
  CodeIcon,
  ExternalLinkIcon,
  FlameIcon,
  PlayIcon,
  XIcon,
} from "@/components/ui/icons";
import { getDailyPotdItems, POTD_PLATFORMS } from "@/lib/data/potd-catalog";
import {
  calculatePotdStreak,
  getLocalDateKey,
  getPotdHistorySnapshot,
  parsePotdHistory,
  subscribePotdStorage,
  togglePotdItemSolved,
} from "@/lib/potd/streak";
import { useModalFocus } from "@/lib/hooks/use-modal-focus";

interface PotdModalProps {
  open: boolean;
  onClose: () => void;
}

const EMPTY_SUBSCRIBE = () => () => {};

function useTodayKey(): string {
  return useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => getLocalDateKey(),
    () => ""
  );
}

export function PotdModal({ open, onClose }: PotdModalProps) {
  const historySnapshot = useSyncExternalStore(
    subscribePotdStorage,
    getPotdHistorySnapshot,
    () => "{}"
  );

  const todayKey = useTodayKey();
  const todaysItems = useMemo(() => (todayKey ? getDailyPotdItems(todayKey) : []), [todayKey]);
  const streak = useMemo(
    () =>
      todayKey
        ? calculatePotdStreak(parsePotdHistory(historySnapshot), todayKey)
        : {
            currentStreak: 0,
            bestStreak: 0,
            totalDaysActive: 0,
            solvedTodayIds: [],
            todayCompletedCount: 0,
            isStreakAliveToday: false,
          },
    [historySnapshot, todayKey]
  );

  const dialogRef = useRef<HTMLDivElement | null>(null);
  useModalFocus(open, dialogRef, onClose);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="potd-hub-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-scale-in relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[var(--radius-xl)] border border-amber-400/35 bg-[var(--bg-surface-elevated)] shadow-[0_0_40px_rgba(251,146,60,0.2)] backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-gradient-to-r from-amber-500/12 via-orange-500/10 to-rose-500/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-sm">
              <FlameIcon size={20} />
            </div>
            <div>
              <h2
                id="potd-hub-title"
                className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--text-primary)] sm:text-lg"
              >
                Curated Daily Challenge
              </h2>
              <p className="font-mono text-xs text-[var(--text-muted)]">
                Static Daily Rotation · {todayKey} · Self-Reported Practice Streak
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Problem of the Day modal"
            className="focus-ring cursor-pointer rounded-full p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex flex-col gap-5 overflow-y-auto p-5">
          {/* Live POTD Streak Scorecard */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[var(--radius-lg)] border border-amber-400/30 bg-amber-500/10 px-3.5 py-3">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                Active Streak
              </span>
              <p className="mt-1 font-mono text-xl font-bold text-amber-400 sm:text-2xl">
                {streak.currentStreak}d
              </p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/80 px-3.5 py-3">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Best Streak
              </span>
              <p className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                {streak.bestStreak}d
              </p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/80 px-3.5 py-3">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Today&apos;s Picks
              </span>
              <p className="mt-1 font-mono text-xl font-bold text-[var(--status-success)] sm:text-2xl">
                {streak.todayCompletedCount}/{todaysItems.length}
              </p>
            </div>
          </div>

          <p className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 px-3.5 py-2 text-xs text-[var(--text-secondary)]">
            {streak.isStreakAliveToday
              ? "Nice! Today's daily streak is secured. Solve more platforms below to push your daily clear count!"
              : streak.currentStreak > 0
                ? "Your streak is alive from yesterday — solve any 1 problem below today to extend it!"
                : "Solve any 1 daily problem below (directly in our terminal or mark done) to ignite your streak!"}
          </p>

          {/* Multi-Platform POTD Cards */}
          <div className="flex flex-col gap-3">
            {todaysItems.map((item) => {
              const platformMeta = POTD_PLATFORMS[item.platform];
              const isDoneToday = streak.solvedTodayIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border p-4 transition-colors sm:flex-row sm:items-center ${
                    isDoneToday
                      ? "border-[var(--status-success)]/45 bg-[var(--status-success-subtle)]/25"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 hover:border-[var(--brand-border)]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => togglePotdItemSolved(item.id, todayKey)}
                      aria-label={
                        isDoneToday ? `Unmark ${item.title} for today` : `Mark ${item.title} solved`
                      }
                      className={`focus-ring mt-0.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all ${
                        isDoneToday
                          ? "border-[var(--status-success)] bg-[var(--status-success)] text-white"
                          : "border-[var(--border-strong)] text-transparent hover:border-amber-400"
                      }`}
                    >
                      <CheckCircleIcon size={15} />
                    </button>

                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={platformMeta.badgeTone} size="sm">
                          {platformMeta.label}
                        </Badge>
                        <Badge variant={item.difficulty} size="sm">
                          {item.difficulty.toUpperCase()}
                        </Badge>
                        {isDoneToday && (
                          <Badge variant="success" size="sm">
                            Solved Today
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                        {item.title}
                      </h3>
                      <p className="font-mono text-xs text-[var(--text-muted)]">{item.topic}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open on ${platformMeta.shortLabel}`}
                      aria-label={`Open ${item.title} on ${platformMeta.shortLabel}`}
                      className="focus-ring inline-flex size-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--brand-border)] hover:text-[var(--text-primary)]"
                    >
                      <ExternalLinkIcon size={13} />
                    </a>
                    <Link
                      href={item.internalHref}
                      onClick={onClose}
                      className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-1.5 font-mono text-xs font-semibold text-white shadow-xs transition-all hover:brightness-110"
                    >
                      <CodeIcon size={12} />
                      <span>Solve Here</span>
                      <PlayIcon size={10} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface PotdFireButtonProps {
  compact?: boolean;
}

export function PotdFireButton({ compact = false }: PotdFireButtonProps) {
  const [open, setOpen] = useState(false);
  const historySnapshot = useSyncExternalStore(
    subscribePotdStorage,
    getPotdHistorySnapshot,
    () => "{}"
  );

  const todayKey = useTodayKey();
  const streak = useMemo(
    () =>
      todayKey
        ? calculatePotdStreak(parsePotdHistory(historySnapshot), todayKey)
        : {
            currentStreak: 0,
            bestStreak: 0,
            totalDaysActive: 0,
            solvedTodayIds: [],
            todayCompletedCount: 0,
            isStreakAliveToday: false,
          },
    [historySnapshot, todayKey]
  );

  const isActive = streak.currentStreak > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open Problems of the Day (${streak.currentStreak} day streak)`}
        title="Multi-Platform Problem of the Day & Streak"
        className={`focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-full border font-mono font-semibold whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 ${
          compact ? "px-2 py-1 text-xs" : "px-2.5 py-1 text-xs xl:px-3 xl:py-1.5"
        } ${
          streak.isStreakAliveToday
            ? "border-amber-400/55 bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 shadow-[0_0_16px_rgba(251,146,60,0.22)]"
            : isActive
              ? "border-amber-400/40 bg-amber-500/12 text-amber-300"
              : "liquid-pill-action text-[var(--text-primary)]"
        }`}
      >
        <FlameIcon size={15} className={isActive ? "text-amber-400" : "text-orange-400"} />
        {!compact && <span className="hidden xl:inline">POTD</span>}
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums ${
            isActive ? "bg-amber-400/25 text-amber-200" : "bg-white/10 text-[var(--text-secondary)]"
          }`}
        >
          {streak.currentStreak}d
        </span>
      </button>

      <PotdModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
