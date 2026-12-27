import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowRightIcon,
  CalendarIcon,
  CodeIcon,
  ExternalLinkIcon,
  HistoryIcon,
  LayersIcon,
  RotateCwIcon,
  TargetIcon,
  TimerIcon,
} from "@/components/ui/icons";
import { AlgorithmGraphCanvas } from "@/components/home/algorithm-graph-canvas";
import { DailyProblemCard } from "@/components/home/daily-problem-card";
import { TraversalPreview } from "@/components/home/traversal-preview";
import { AiGuideButton } from "@/components/ai/ai-guide-modal";
import { getManifestSummary, getRoadmapManifestById } from "@/lib/data/roadmap-manifest";

const manifestSummary = getManifestSummary();
const blind75 = getRoadmapManifestById("blind-75")!;
const neetcode = getRoadmapManifestById("neetcode-150")!;
const striver = getRoadmapManifestById("striver-sde")!;
const lb450 = getRoadmapManifestById("love-babbar-450")!;

const JOURNEY_STEPS = [
  { num: "01", title: "Discover", desc: "Pick a curated roadmap with transparent source coverage." },
  { num: "02", title: "Understand", desc: "Read concise mental models, examples, and edge cases." },
  { num: "03", title: "Practise", desc: "Run JS, TS, or Python 3 inside browser practice sandboxes." },
  { num: "04", title: "Review", desc: "Schedule SM-2 recall across 1, 3, 7, 21, and 60 days." },
  { num: "05", title: "Master", desc: "Spot weak topics only once real attempt evidence exists." },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      {/* SECTION 1 — Warm Studio Hero with Animated Graph */}
      <section
        aria-labelledby="hero-heading"
        className="animate-fade-up relative overflow-hidden rounded-[var(--radius-xl)] border border-[#2f2b24] bg-[#1a1815] px-6 py-12 text-[#f3ede2] shadow-[0_20px_50px_-20px_rgba(23,22,19,0.45)] sm:px-12 sm:py-16"
      >
        <AlgorithmGraphCanvas />

        <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[#3d382f] bg-[#24211c] px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-[#e0ad5f] sm:text-xs">
                <span className="animate-pulse-soft size-1.5 rounded-full bg-[#e0ad5f]" aria-hidden="true" />
                Student Study Workbench
              </span>
              <span className="font-mono text-xs text-[#b5ad9e]">
                {manifestSummary.totalCanonicalProblems} problems · {manifestSummary.totalRoadmaps}{" "}
                roadmaps
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-[family-name:var(--font-display)] text-[clamp(2.6rem,5.4vw,4.7rem)] leading-[1.03] font-bold tracking-[-0.03em] text-[#faf7f1]"
            >
              Think in patterns.{" "}
              <span className="font-[family-name:var(--font-serif)] text-[1.12em] font-normal italic text-[#e0ad5f]">
                Solve with purpose.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#c9c1b2] sm:text-lg">
              One place to work through overlapping interview sheets without ticking the same
              problem twice. Run real code, write down your approach, and review before you forget.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/problems"
                className="focus-ring btn-interactive group inline-flex h-12 items-center gap-2 rounded-[var(--radius-md)] bg-[#1f6f5b] px-6 text-base font-medium text-[#faf8f4] hover:bg-[#175949]"
              >
                <span>Start Practising</span>
                <ArrowRightIcon size={17} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/sheets"
                className="focus-ring btn-interactive inline-flex h-12 items-center justify-center rounded-[var(--radius-md)] border border-[#4a4439] bg-[#24211c] px-6 text-base font-medium text-[#f3ede2] hover:border-[#6e6555] hover:bg-[#2c2822]"
              >
                Browse Roadmaps
              </Link>
              <AiGuideButton label="Study Guide" size="lg" variant="outline" />
            </div>
          </div>

          {/* Right: Daily Rotating Canonical Problem Preview */}
          <div className="lg:col-span-5">
            <DailyProblemCard />
          </div>
        </div>
      </section>

      {/* Live Marquee Strip — Languages & Curated Tracks */}
      <div
        aria-label="Supported languages and roadmaps"
        className="marquee-mask animate-fade-up delay-75 -my-8 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 py-2.5 backdrop-blur-md"
      >
        <div className="marquee-track flex items-center gap-6 font-mono text-xs text-[var(--text-secondary)]">
          {[
            "JavaScript",
            "TypeScript",
            "Python 3",
            "C++17 / 20",
            "Java",
            "C (GCC)",
            "Go",
            "Rust",
            "C# (.NET)",
            "Kotlin",
            "Swift",
            "Ruby",
            "Blind 75",
            "NeetCode 150",
            "Striver SDE",
            "Love Babbar 450",
            "SM-2 Recall",
            "FAANG Mock Interviews",
            "JavaScript",
            "TypeScript",
            "Python 3",
            "C++17 / 20",
            "Java",
            "C (GCC)",
            "Go",
            "Rust",
            "C# (.NET)",
            "Kotlin",
            "Swift",
            "Ruby",
            "Blind 75",
            "NeetCode 150",
            "Striver SDE",
            "Love Babbar 450",
            "SM-2 Recall",
            "FAANG Mock Interviews",
          ].map((label, idx) => (
            <span key={`${label}-${idx}`} className="inline-flex shrink-0 items-center gap-6">
              <span className="transition-colors hover:text-[var(--brand-accent)]">{label}</span>
              <span aria-hidden="true" className="size-1 rounded-full bg-[var(--brand-accent)]/60" />
            </span>
          ))}
        </div>
      </div>

      {/* SECTION 2 — Learning Journey Horizontal Rail */}
      <section aria-labelledby="journey-heading" className="scroll-reveal">
        <div className="mb-6 flex flex-col gap-1 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="journey-heading"
            className="font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            A Deliberate Five-Stage Learning Loop
          </h2>
          <span className="font-[family-name:var(--font-serif)] text-base italic text-[var(--text-muted)]">
            No fabricated streaks · Honest progress states
          </span>
        </div>

        <ol className="card-interactive grid grid-cols-1 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] md:grid-cols-5 md:divide-x md:divide-y-0">
          {JOURNEY_STEPS.map((step) => (
            <li key={step.num} className="journey-step group flex flex-col gap-2.5 p-5">
              <span className="inline-flex w-fit items-center rounded-[var(--radius-sm)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--brand-accent)] transition-transform duration-200 group-hover:translate-x-0.5">
                {step.num}
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* SECTION 3 — Asymmetric Curated Roadmaps (Manifest-Derived) */}
      <section aria-labelledby="roadmaps-heading" className="scroll-reveal">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
              Authoritative Manifest · Checked {manifestSummary.sourceCheckedAt}
            </span>
            <h2
              id="roadmaps-heading"
              className="mt-1 font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-[var(--text-primary)] sm:text-3xl"
            >
              Curated Roadmaps with Transparent Coverage
            </h2>
          </div>
          <Link
            href="/sheets"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-accent)] hover:underline"
          >
            View all {manifestSummary.totalRoadmaps} roadmaps <ArrowRightIcon size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Featured Blind 75 Asymmetric Block */}
          <div className="card-interactive card-featured flex flex-col justify-between rounded-[16px] border border-[var(--brand-border)] p-7 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand" size="sm">
                  {blind75.included_problem_count} / {blind75.expected_source_count} Included
                </Badge>
                <Badge
                  variant={blind75.coverage_status === "COMPLETE" ? "success" : "warning"}
                  size="sm"
                >
                  {blind75.coverage_status}
                </Badge>
              </div>
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-medium text-[var(--text-primary)] sm:text-3xl">
                {blind75.title}
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {blind75.notes} Progress denominators reflect only the{" "}
                {blind75.included_problem_count} problems currently mapped inside DSA Compass.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <Progress
                value={0}
                max={blind75.included_problem_count}
                label={`Blind 75 Mapped Selection (${blind75.included_problem_count} / ${blind75.expected_source_count})`}
                showPercent
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  Author: {blind75.author}
                </span>
                <Link href="/sheets/blind-75">
                  <Button size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
                    Open Blind 75
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Stacked Editorial Rows */}
          <div className="card-interactive flex flex-col divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-5">
            {[neetcode, striver, lb450].map((sheet) => (
              <Link
                key={sheet.roadmap_id}
                href={`/sheets/${sheet.roadmap_id}`}
                className="sheet-row-slide focus-ring group flex flex-1 flex-col justify-between gap-2 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-accent)]">
                    {sheet.title}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--brand-accent)]">
                    {sheet.included_problem_count}/{sheet.expected_source_count}
                    <ArrowRightIcon
                      size={12}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {sheet.notes}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — Canonical Problem Database Sync Strip */}
      <section
        aria-labelledby="canonical-heading"
        className="card-interactive scroll-reveal rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--brand-accent)] uppercase">
              <LayersIcon size={15} /> Canonical Deduplication
            </div>
            <h2
              id="canonical-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-2xl font-medium text-[var(--text-primary)] sm:text-3xl"
            >
              Solve once. Sync across every sheet.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Every problem exists once in the canonical catalog. Updating Two Sum propagates its
              status across Blind 75, NeetCode 150, Striver SDE, and Love Babbar 450 automatically.
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-[var(--radius-md)] bg-[#171613] font-mono text-xs font-semibold text-[#e0ad5f]">
                  #1
                </span>
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">Two Sum (LC-001)</div>
                  <div className="text-xs text-[var(--text-muted)]">Arrays &amp; Hashing</div>
                </div>
              </div>
              <Badge variant="easy" size="sm">
                EASY
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Blind 75", "NeetCode 150", "Striver SDE", "Love Babbar 450"].map((name, i) => (
                <span
                  key={name}
                  style={{ animationDelay: `${i * 420}ms` }}
                  className="animate-sync-chip rounded-[var(--radius-sm)] border border-[var(--brand-border)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)] transition-transform duration-200 hover:-translate-y-0.5 hover:text-[var(--brand-accent)]"
                >
                  ✓ {name}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <Link
                href="/problems/two-sum"
                className="text-sm font-semibold text-[var(--brand-accent)] hover:underline"
              >
                Open workspace →
              </Link>
              <a
                href="https://leetcode.com/problems/two-sum/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
              >
                Practice on LeetCode <ExternalLinkIcon size={13} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — Interactive Algorithm Visualization Preview */}
      <section
        aria-labelledby="lab-heading"
        className="scroll-reveal grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <span className="font-mono text-xs font-semibold tracking-wider text-[var(--editorial-teal,#3ba99c)] uppercase">
            Interactive Learning Lab
          </span>
          <h2
            id="lab-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-2xl font-medium text-[var(--text-primary)] sm:text-3xl"
          >
            See how state moves before writing code.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Step through breadth-first layer expansion and observe how queue ordering guarantees
            shortest paths on unweighted graphs.
          </p>
          <Link href="/competitive" className="mt-5 inline-flex">
            <Button variant="outline" size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
              Explore Graph &amp; CP Ladder
            </Button>
          </Link>
        </div>
        <div className="lg:col-span-7">
          <TraversalPreview />
        </div>
      </section>

      {/* SECTION 6 & 8 — Editorial Split: Revision / Insights + Planner / Interviews */}
      <section aria-labelledby="tools-heading" className="scroll-reveal grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card-interactive group flex flex-col justify-between gap-5 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--brand-accent)] uppercase">
              <RotateCwIcon
                size={15}
                className="transition-transform duration-500 group-hover:rotate-180"
              />{" "}
              SM-2 Revision &amp; Insights
            </div>
            <h2
              id="tools-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-2xl font-medium text-[var(--text-primary)]"
            >
              Recall-driven scheduling and evidence-gated weak topics.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Review with Again, Hard, Good, and Easy across canonical 1, 3, 7, 21, and 60-day
              intervals. Insights refuse to invent priority scores without real attempt evidence.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/revision">
              <Button size="sm" variant="outline" leadingIcon={<RotateCwIcon size={14} />}>
                Revision Queue
              </Button>
            </Link>
            <Link href="/insights">
              <Button size="sm" variant="outline" leadingIcon={<TargetIcon size={14} />}>
                Learning Insights
              </Button>
            </Link>
          </div>
        </div>

        <div className="card-interactive group flex flex-col justify-between gap-5 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--editorial-teal,#3ba99c)] uppercase">
              <CalendarIcon
                size={15}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110"
              />{" "}
              Planner &amp; Mock Interviews
            </div>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-medium text-[var(--text-primary)]">
              Realistic weekly plans and wall-clock timed sessions.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Flag impossible deadlines before you burn out, keep completed tasks when regenerating,
              and practice with accurate countdown timers that survive tab sleep.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/planner">
              <Button size="sm" variant="outline" leadingIcon={<CalendarIcon size={14} />}>
                Study Planner
              </Button>
            </Link>
            <Link href="/interviews">
              <Button size="sm" variant="outline" leadingIcon={<TimerIcon size={14} />}>
                Mock Interviews
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 7 — Honest Coding Workspace Strip */}
      <section className="card-interactive card-dark-surface scroll-reveal rounded-[16px] border border-[#2f2b24] p-7 text-[#f3ede2] sm:p-9">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 font-mono text-xs text-[#e0ad5f] uppercase">
              <CodeIcon size={15} /> Coding Workspace
            </div>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-normal text-[#faf7f1] sm:text-3xl">
              Real feedback. Clear states. No fake passes.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#c9c1b2]">
              Run JavaScript, TypeScript, and Python 3 in your browser—plus C++, Java, C, Go, Rust,
              C#, Kotlin, Swift, and Ruby through our isolated remote sandbox. Save solution drafts
              and compare approaches as you learn.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/problems/two-sum"
              className="focus-ring btn-interactive inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[#e0ad5f] px-4 text-sm font-semibold text-[#171613] hover:bg-[#d19c4d]"
            >
              <span>Try Code Notebook</span>
              <HistoryIcon size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 9 — Final Editorial CTA */}
      <section className="scroll-reveal border-t border-[var(--border-subtle)] pt-10 pb-4 text-center">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Built for quiet, focused engineering study.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--text-secondary)] sm:text-base">
          No pop-up hype, no inflated problem counts, and no fake competitive ratings. Start with a
          single canonical problem today.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/sheets">
            <Button size="lg" trailingIcon={<ArrowRightIcon size={16} />}>
              Explore All Roadmaps
            </Button>
          </Link>
          <Link href="/competitive">
            <Button size="lg" variant="outline">
              Open Competitive Ladder
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
