"use client";

import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  SparklesIcon,
  XIcon,
  ArrowRightIcon,
  RotateCcwIcon,
  BookOpenIcon,
  TerminalIcon,
} from "@/components/ui/icons";
import {
  generateAiRecommendation,
  type ExperienceLevel,
  type GoalPreference,
  type RecommendationResult,
} from "@/lib/ai/recommender";
import { useModalFocus } from "@/lib/hooks/use-modal-focus";

interface AiGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const LEVEL_OPTIONS: Array<{
  id: ExperienceLevel;
  title: string;
  subtitle: string;
}> = [
  {
    id: "beginner",
    title: "Beginner",
    subtitle: "Just starting DSA or brushing up arrays, loops, and basic patterns",
  },
  {
    id: "intermediate",
    title: "Intermediate",
    subtitle: "Know core structures; preparing for internships or campus placements",
  },
  {
    id: "advanced",
    title: "Advanced",
    subtitle: "Comfortable with mediums; targeting FAANG, systems, or hard problems",
  },
];

const GOAL_OPTIONS: Array<{ id: GoalPreference; label: string }> = [
  { id: "balanced", label: "Best Overall Fit" },
  { id: "striver", label: "Striver Roadmap" },
  { id: "neetcode", label: "NeetCode Visuals" },
  { id: "faang", label: "FAANG / Big Tech" },
  { id: "backend", label: "Backend & Systems" },
  { id: "fast-sprint", label: "2-Week Fast Sprint" },
  { id: "campus-oa", label: "Campus / OA Prep" },
  { id: "comprehensive", label: "Deep 450 Practice" },
];

const TOPIC_OPTIONS = [
  "balanced",
  "Arrays & Hashing",
  "Sliding Window",
  "Two Pointers",
  "Binary Search",
  "Linked List",
  "Trees",
  "Graphs",
  "Dynamic Programming",
];

export function AiGuideModal({ open, onClose }: AiGuideModalProps) {
  const [step, setStep] = useState<"level" | "preferences" | "result">("level");
  const [level, setLevel] = useState<ExperienceLevel | null>(null);
  const [goal, setGoal] = useState<GoalPreference>("balanced");
  const [topic, setTopic] = useState<string>("balanced");
  const [freeText, setFreeText] = useState("");
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  useModalFocus(open, dialogRef, onClose);

  if (!open || typeof document === "undefined") return null;

  const handleReset = () => {
    setStep("level");
    setLevel(null);
    setGoal("balanced");
    setTopic("balanced");
    setFreeText("");
    setRecommendation(null);
  };

  const handleSelectLevel = (selected: ExperienceLevel) => {
    setLevel(selected);
    setStep("preferences");
  };

  const handleGenerate = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!level) return;
    const res = generateAiRecommendation({
      level,
      goal,
      topic,
      freeText: freeText.trim(),
    });
    setRecommendation(res);
    setStep("result");
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-guide-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-scale-in relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-xl)] border border-[var(--brand-border)] bg-[var(--bg-surface-elevated)] p-6 text-[var(--text-primary)] shadow-[var(--shadow-glow)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand-primary)] text-[var(--brand-text)] shadow-[var(--shadow-subtle)]">
              <SparklesIcon size={20} />
            </div>
            <div>
              <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                DSA Compass Roadmap Guide (Rule-Based)
              </span>
              <h2 id="ai-guide-title" className="text-xl font-bold text-[var(--text-primary)]">
                Personal Sheet &amp; Question Recommender
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI study advisor"
            className="focus-ring rounded-[var(--radius-md)] p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
          >
            <XIcon size={20} />
          </button>
        </div>

        {/* AI Introduction Bubble */}
        <div className="mb-5 rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] p-4">
          <p className="text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
            {step === "level" && (
              <>
                <strong>Confused about what to solve or which sheet to pick?</strong> Tell me your
                experience level and goal, and I&apos;ll recommend the best sheet and starter
                questions for you. First, are you a <strong>Beginner</strong>,{" "}
                <strong>Intermediate</strong>, or <strong>Advanced</strong> solver?
              </>
            )}
            {step === "preferences" && (
              <>
                Got it—you&apos;re at the{" "}
                <strong className="text-[var(--brand-accent)] uppercase">{level}</strong> level! Now
                tell me your preferred creator, job target, or weak topic (or type anything below),
                and I&apos;ll tailor your roadmap.
              </>
            )}
            {step === "result" && recommendation && (
              <>
                Here is your personalized roadmap for the{" "}
                <strong className="text-[var(--brand-accent)] uppercase">{level}</strong> track:{" "}
                {recommendation.primarySheet.reason}
              </>
            )}
          </p>
        </div>

        {/* Step 1: Level Picker */}
        {step === "level" && (
          <div className="flex flex-col gap-3">
            {LEVEL_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectLevel(opt.id)}
                className="focus-ring flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--brand-border)] hover:bg-[var(--brand-subtle)]/40 hover:shadow-[var(--shadow-subtle)]"
              >
                <div>
                  <div className="text-base font-bold text-[var(--text-primary)]">{opt.title}</div>
                  <div className="mt-0.5 text-sm text-[var(--text-secondary)]">{opt.subtitle}</div>
                </div>
                <ArrowRightIcon size={18} className="shrink-0 text-[var(--brand-accent)]" />
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Preferences & Free-Text Input */}
        {step === "preferences" && (
          <form onSubmit={handleGenerate} className="flex flex-col gap-5">
            <div>
              <span className="mb-2 block font-mono text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                1. Preferred Style / Job Goal
              </span>
              <div className="flex flex-wrap gap-2">
                {GOAL_OPTIONS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.id)}
                    className={`focus-ring cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                      goal === g.id
                        ? "border-[var(--brand-border)] bg-[var(--brand-primary)] text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block font-mono text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                2. Topic Focus (Optional)
              </span>
              <div className="flex flex-wrap gap-2">
                {TOPIC_OPTIONS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`focus-ring cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-all sm:text-sm ${
                      topic === t
                        ? "border-[var(--brand-border)] bg-[var(--brand-subtle)] font-semibold text-[var(--brand-accent)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {t === "balanced" ? "Any / Balanced" : t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="ai-custom-preference"
                className="mb-2 block font-mono text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
              >
                3. Or describe your goal in your own words (Optional)
              </label>
              <input
                id="ai-custom-preference"
                type="text"
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                placeholder='e.g. "I struggle with trees and have a backend interview in 2 weeks"'
                className="focus-ring h-11 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
              <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
                Back
              </Button>
              <Button type="submit" size="md" leadingIcon={<SparklesIcon size={16} />}>
                Suggest Sheet &amp; Questions
              </Button>
            </div>
          </form>
        )}

        {/* Step 3: Recommendation Output */}
        {step === "result" && recommendation && (
          <div className="flex flex-col gap-5">
            {/* Primary Recommended Sheet */}
            <div className="rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)]">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <Badge variant="brand" size="sm">
                  Best Sheet Match
                </Badge>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  By {recommendation.primarySheet.author}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                {recommendation.primarySheet.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {recommendation.primarySheet.targetAudience}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <Link
                  href={`/sheets/${recommendation.secondarySheet.slug}`}
                  onClick={onClose}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--brand-accent)] hover:underline sm:text-sm"
                >
                  Alternative: {recommendation.secondarySheet.title}
                </Link>
                <Link href={`/sheets/${recommendation.primarySheet.slug}`} onClick={onClose}>
                  <Button
                    size="sm"
                    leadingIcon={<BookOpenIcon size={14} />}
                    trailingIcon={<ArrowRightIcon size={14} />}
                  >
                    Open Sheet
                  </Button>
                </Link>
              </div>
            </div>

            {/* 3 Starter Questions */}
            <div>
              <h3 className="mb-2.5 font-mono text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                Start With These 3 Questions Today
              </h3>
              <div className="flex flex-col gap-2.5">
                {recommendation.starterProblems.map((prob, idx) => (
                  <div
                    key={prob.slug}
                    className="flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--brand-accent)]">
                          #{idx + 1}
                        </span>
                        <span className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                          {prob.title}
                        </span>
                        <Badge variant={prob.difficulty} size="sm">
                          {prob.difficulty.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                        {prob.whyThisProblem}
                      </p>
                    </div>
                    <Link
                      href={`/problems/${prob.slug}?sheet=${recommendation.primarySheet.slug}`}
                      onClick={onClose}
                      className="shrink-0"
                    >
                      <Button size="sm" leadingIcon={<TerminalIcon size={13} />}>
                        Solve Now
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <p className="rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] sm:text-sm">
              {recommendation.coachingNote}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                leadingIcon={<RotateCcwIcon size={14} />}
              >
                Ask Again / Change Level
              </Button>
              <Button type="button" size="sm" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

interface AiGuideButtonProps {
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "outline" | "pill";
}

export function AiGuideButton({
  label = "Ask AI",
  size = "sm",
  variant = "pill",
}: AiGuideButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {variant === "pill" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Sheet and Question Advisor"
          className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--brand-border)] bg-[var(--brand-subtle)] px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-[var(--brand-accent)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--brand-primary)] hover:text-white hover:shadow-[var(--shadow-glow)]"
        >
          <SparklesIcon size={14} />
          <span>{label}</span>
        </button>
      ) : (
        <Button
          type="button"
          variant={variant}
          size={size}
          onClick={() => setOpen(true)}
          leadingIcon={<SparklesIcon size={16} />}
        >
          {label}
        </Button>
      )}

      <AiGuideModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
