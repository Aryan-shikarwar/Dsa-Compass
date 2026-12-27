"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";

export interface DailyCodeSnippet {
  slug: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  lines: Array<{
    indent?: number;
    tokens: Array<{ text: string; tone: "kw" | "fn" | "str" | "hi" | "base" | "muted" | "type" }>;
  }>;
  syncedSheets: string[];
}

export const DAILY_HERO_SNIPPETS: DailyCodeSnippet[] = [
  {
    slug: "two-sum",
    difficulty: "EASY",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "twoSum", tone: "fn" }, { text: "(nums, target) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "const ", tone: "kw" }, { text: "seen = ", tone: "base" }, { text: "new Map", tone: "type" }, { text: "();", tone: "base" }] },
      { indent: 4, tokens: [{ text: "for ", tone: "kw" }, { text: "(let i = 0; i < nums.length; i++) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];", tone: "hi" }] },
      { indent: 8, tokens: [{ text: "seen.set(nums[i], i);", tone: "base" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "best-time-to-buy-and-sell-stock",
    difficulty: "EASY",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "maxProfit", tone: "fn" }, { text: "(prices) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "let ", tone: "kw" }, { text: "minP = Infinity, best = 0;", tone: "base" }] },
      { indent: 4, tokens: [{ text: "for ", tone: "kw" }, { text: "(const p of prices) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "minP = Math.min(minP, p);", tone: "base" }] },
      { indent: 8, tokens: [{ text: "best = Math.max(best, p - minP);", tone: "hi" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "best;", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "contains-duplicate",
    difficulty: "EASY",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "containsDuplicate", tone: "fn" }, { text: "(nums) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "const ", tone: "kw" }, { text: "seen = ", tone: "base" }, { text: "new Set", tone: "type" }, { text: "();", tone: "base" }] },
      { indent: 4, tokens: [{ text: "for ", tone: "kw" }, { text: "(const n of nums) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "if (seen.has(n)) return true;", tone: "hi" }] },
      { indent: 8, tokens: [{ text: "seen.add(n);", tone: "base" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "false;", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "valid-parentheses",
    difficulty: "EASY",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "isValid", tone: "fn" }, { text: "(s) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "const ", tone: "kw" }, { text: "st = [], pair = { ')':'(', ']':'[', '}':'{' };", tone: "base" }] },
      { indent: 4, tokens: [{ text: "for ", tone: "kw" }, { text: "(const ch of s) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "if (pair[ch]) { if (st.pop() !== pair[ch]) return false; }", tone: "hi" }] },
      { indent: 8, tokens: [{ text: "else st.push(ch);", tone: "base" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "st.length === 0;", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "binary-search",
    difficulty: "EASY",
    syncedSheets: ["neetcode-150", "striver-sde", "striver-a2z"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "search", tone: "fn" }, { text: "(nums, target) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "let ", tone: "kw" }, { text: "lo = 0, hi = nums.length - 1;", tone: "base" }] },
      { indent: 4, tokens: [{ text: "while ", tone: "kw" }, { text: "(lo <= hi) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "const mid = lo + ((hi - lo) >> 1);", tone: "hi" }] },
      { indent: 8, tokens: [{ text: "if (nums[mid] === target) return mid;", tone: "base" }] },
      { indent: 8, tokens: [{ text: "nums[mid] < target ? (lo = mid + 1) : (hi = mid - 1);", tone: "base" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "-1;", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "climbing-stairs",
    difficulty: "EASY",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "climbStairs", tone: "fn" }, { text: "(n) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "let ", tone: "kw" }, { text: "prev = 1, curr = 1;", tone: "base" }] },
      { indent: 4, tokens: [{ text: "for ", tone: "kw" }, { text: "(let i = 2; i <= n; i++) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "[prev, curr] = [curr, prev + curr];", tone: "hi" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "curr;", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "merge-intervals",
    difficulty: "MEDIUM",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "merge", tone: "fn" }, { text: "(intervals) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "intervals.sort((a, b) => a[0] - b[0]);", tone: "base" }] },
      { indent: 4, tokens: [{ text: "const ", tone: "kw" }, { text: "res = [intervals[0]];", tone: "base" }] },
      { indent: 4, tokens: [{ text: "for ", tone: "kw" }, { text: "(const [s, e] of intervals.slice(1)) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "const last = res[res.length - 1];", tone: "base" }] },
      { indent: 8, tokens: [{ text: "s <= last[1] ? (last[1] = Math.max(last[1], e)) : res.push([s, e]);", tone: "hi" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "res;", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "longest-substring-without-repeating-characters",
    difficulty: "MEDIUM",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "lengthOfLongestSubstring", tone: "fn" }, { text: "(s) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "const ", tone: "kw" }, { text: "idx = ", tone: "base" }, { text: "new Map", tone: "type" }, { text: "(); let l = 0, best = 0;", tone: "base" }] },
      { indent: 4, tokens: [{ text: "for ", tone: "kw" }, { text: "(let r = 0; r < s.length; r++) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "if (idx.has(s[r])) l = Math.max(l, idx.get(s[r]) + 1);", tone: "hi" }] },
      { indent: 8, tokens: [{ text: "idx.set(s[r], r); best = Math.max(best, r - l + 1);", tone: "base" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "best;", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "coin-change",
    difficulty: "MEDIUM",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "coinChange", tone: "fn" }, { text: "(coins, amount) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "const ", tone: "kw" }, { text: "dp = Array(amount + 1).fill(Infinity); dp[0] = 0;", tone: "base" }] },
      { indent: 4, tokens: [{ text: "for ", tone: "kw" }, { text: "(let a = 1; a <= amount; a++) {", tone: "base" }] },
      { indent: 8, tokens: [{ text: "for (const c of coins) if (a >= c) dp[a] = Math.min(dp[a], dp[a - c] + 1);", tone: "hi" }] },
      { indent: 4, tokens: [{ text: "}", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "dp[amount] === Infinity ? -1 : dp[amount];", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
  {
    slug: "product-of-array-except-self",
    difficulty: "MEDIUM",
    syncedSheets: ["blind-75", "neetcode-150", "striver-sde"],
    lines: [
      { tokens: [{ text: "function ", tone: "kw" }, { text: "productExceptSelf", tone: "fn" }, { text: "(nums) {", tone: "base" }] },
      { indent: 4, tokens: [{ text: "const ", tone: "kw" }, { text: "res = Array(nums.length).fill(1);", tone: "base" }] },
      { indent: 4, tokens: [{ text: "let ", tone: "kw" }, { text: "p = 1; for (let i = 0; i < nums.length; i++) { res[i] = p; p *= nums[i]; }", tone: "hi" }] },
      { indent: 4, tokens: [{ text: "let ", tone: "kw" }, { text: "s = 1; for (let i = nums.length - 1; i >= 0; i--) { res[i] *= s; s *= nums[i]; }", tone: "base" }] },
      { indent: 4, tokens: [{ text: "return ", tone: "kw" }, { text: "res;", tone: "base" }] },
      { tokens: [{ text: "}", tone: "muted" }] },
    ],
  },
];

const TONE_CLASS: Record<DailyCodeSnippet["lines"][number]["tokens"][number]["tone"], string> = {
  kw: "text-[#df8262]",
  fn: "text-[#f3ede2]",
  type: "text-[#68c4a7]",
  str: "text-[#e0ad5f]",
  hi: "text-[#e0ad5f]",
  base: "text-[#cfc9be]",
  muted: "text-[#8e8679]",
};

const DIFF_CLASS: Record<DailyCodeSnippet["difficulty"], string> = {
  EASY: "text-[#79cfa0]",
  MEDIUM: "text-[#e0ad5f]",
  HARD: "text-[#e38268]",
};

/** Deterministic daily index computed from a YYYY-MM-DD key so every new day shows a new question. */
export function getDailySnippetIndex(dateKey: string, length: number): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % length;
}

function getLocalDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function getDateSnapshot(): string {
  return getLocalDateKey();
}

function getServerDateSnapshot(): string {
  return "2026-12-27";
}

function noopSubscribe() {
  return () => {};
}

export function DailyProblemCard() {
  const dateKey = useSyncExternalStore(noopSubscribe, getDateSnapshot, getServerDateSnapshot);
  const snippet = DAILY_HERO_SNIPPETS[getDailySnippetIndex(dateKey, DAILY_HERO_SNIPPETS.length)]!;

  return (
    <div className="card-elevate card-dark-surface animate-float-gentle rounded-[16px] border border-[#302d26] p-5 shadow-xl">
      <div className="flex items-center justify-between gap-2 border-b border-[#2b2822] pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="size-2.5 shrink-0 rounded-full bg-[#c86649]" aria-hidden="true" />
          <span className="size-2.5 shrink-0 rounded-full bg-[#d89a4b]" aria-hidden="true" />
          <span className="size-2.5 shrink-0 rounded-full bg-[#4ba58b]" aria-hidden="true" />
          <span className="ml-2 truncate font-mono text-[11px] text-[#9a9284]">
            notes / {snippet.slug}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden font-mono text-[10px] text-[#847c6f] sm:inline">{dateKey}</span>
          <span className={`font-mono text-[11px] ${DIFF_CLASS[snippet.difficulty]}`}>
            {snippet.difficulty}
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-2.5 overflow-x-auto font-mono text-xs leading-relaxed">
        {snippet.lines.map((line, i) => (
          <div
            key={i}
            style={line.indent ? { paddingLeft: `${line.indent * 4}px` } : undefined}
            className="whitespace-pre-wrap sm:whitespace-pre"
          >
            {line.tokens.map((tok, j) => (
              <span key={j} className={TONE_CLASS[tok.tone]}>
                {tok.text}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#2b2822] pt-3">
        <span className="font-mono text-[11px] text-[#9a9284]">
          Also in {snippet.syncedSheets.join(", ")}
        </span>
        <Link
          href={`/problems/${snippet.slug}`}
          className="ink-link font-mono text-[11px] font-semibold text-[#e0ad5f]"
        >
          Open →
        </Link>
      </div>
    </div>
  );
}
