"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CalendarIcon, CheckCircleIcon, ArrowRightIcon } from "@/components/ui/icons";
import {
  generateStudyPlan,
  loadStudyPlan,
  recommendNextProblem,
  saveStudyPlan,
  type StudyPlan,
} from "@/lib/learning/study-planner";
import { STORAGE_SCOPE_EVENT } from "@/lib/storage/account-storage";

const ALL_TOPICS = [
  "Arrays & Hashing",
  "Two Pointers",
  "Sliding Window",
  "Stack",
  "Binary Search",
  "Linked List",
  "Trees",
  "Graphs",
  "Dynamic Programming",
  "Intervals",
];

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PLAN_EVENT = "dsa-compass-planner-change";

function subscribePlan(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(PLAN_EVENT, cb);
  window.addEventListener(STORAGE_SCOPE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(PLAN_EVENT, cb);
    window.removeEventListener(STORAGE_SCOPE_EVENT, cb);
  };
}

export function PlannerClient() {
  const planSnapshot = useSyncExternalStore(
    subscribePlan,
    () => JSON.stringify(loadStudyPlan()),
    () => "null"
  );

  const activePlan = useMemo<StudyPlan | null>(() => {
    try {
      return JSON.parse(planSnapshot) as StudyPlan | null;
    } catch {
      return null;
    }
  }, [planSnapshot]);

  const [targetDate, setTargetDate] = useState("2027-02-15");
  const [dailyMinutes, setDailyMinutes] = useState(60);
  const [targetProblems, setTargetProblems] = useState(15);
  const [skillLevel, setSkillLevel] = useState<"beginner" | "intermediate" | "advanced">(
    "intermediate"
  );
  const [preferredDays, setPreferredDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [priorityTopics, setPriorityTopics] = useState<string[]>([
    "Arrays & Hashing",
    "Sliding Window",
  ]);
  const [skippedSlugs, setSkippedSlugs] = useState<string[]>([]);

  const nextRecommendation = useMemo(
    () => recommendNextProblem(activePlan, new Set(skippedSlugs)),
    [activePlan, skippedSlugs]
  );

  const toggleDay = (d: number) => {
    setPreferredDays((prev) =>
      prev.includes(d) ? (prev.length > 1 ? prev.filter((x) => x !== d) : prev) : [...prev, d]
    );
  };

  const toggleTopic = (t: string) => {
    setPriorityTopics((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const nextPlan = generateStudyPlan(
      {
        targetDate,
        dailyMinutes,
        preferredDays,
        priorityTopics,
        skillLevel,
        targetProblems,
      },
      activePlan
    );
    saveStudyPlan(nextPlan);
    window.dispatchEvent(new Event(PLAN_EVENT));
  };

  const handleToggleTask = (taskId: string) => {
    if (!activePlan) return;
    const nextPlan: StudyPlan = {
      ...activePlan,
      tasks: activePlan.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    };
    saveStudyPlan(nextPlan);
    window.dispatchEvent(new Event(PLAN_EVENT));
  };

  const groupedByDate = useMemo(() => {
    if (!activePlan) return [];
    const map = new Map<string, StudyPlan["tasks"]>();
    for (const t of activePlan.tasks) {
      const list = map.get(t.dateKey) ?? [];
      list.push(t);
      map.set(t.dateKey, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [activePlan]);

  const completedCount = activePlan?.tasks.filter((t) => t.completed).length ?? 0;
  const totalTasks = activePlan?.tasks.length ?? 0;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Configuration Panel */}
      <Card className="h-fit bg-[var(--bg-surface)]">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CalendarIcon size={17} className="text-[var(--brand-accent)]" />
            <CardTitle as="h2" className="text-lg">
              Configure Schedule
            </CardTitle>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Regenerating preserves tasks you already marked completed.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="flex flex-col gap-4 text-xs">
            <label className="flex flex-col gap-1">
              <span className="font-medium text-[var(--text-secondary)]">Target Date</span>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-[var(--text-primary)]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-medium text-[var(--text-secondary)]">Daily Minutes</span>
                <input
                  type="number"
                  min={20}
                  max={240}
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 font-mono text-[var(--text-primary)]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-[var(--text-secondary)]">Target Problems</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={targetProblems}
                  onChange={(e) => setTargetProblems(Number(e.target.value))}
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 font-mono text-[var(--text-primary)]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-medium text-[var(--text-secondary)]">Skill Level</span>
              <select
                value={skillLevel}
                onChange={(e) =>
                  setSkillLevel(e.target.value as "beginner" | "intermediate" | "advanced")
                }
                className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-[var(--text-primary)]"
              >
                <option value="beginner">Beginner (Easy first)</option>
                <option value="intermediate">Intermediate (Medium first)</option>
                <option value="advanced">Advanced (Hard first)</option>
              </select>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="font-medium text-[var(--text-secondary)]">Preferred Days</span>
              <div className="flex flex-wrap gap-1.5">
                {DAY_LABELS.map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`focus-ring cursor-pointer rounded-[var(--radius-sm)] border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                      preferredDays.includes(idx)
                        ? "border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-accent)]"
                        : "border-[var(--border-subtle)] text-[var(--text-muted)]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-medium text-[var(--text-secondary)]">Priority Topics</span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTopic(t)}
                    className={`focus-ring cursor-pointer rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] transition-colors ${
                      priorityTopics.includes(t)
                        ? "border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-accent)]"
                        : "border-[var(--border-subtle)] text-[var(--text-muted)]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" size="sm" className="w-full">
              {activePlan ? "Regenerate Study Plan" : "Generate Study Plan"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Schedule Board */}
      <div className="flex flex-col gap-5 lg:col-span-2">
        {nextRecommendation && (
          <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                  Personalized Next Problem
                </span>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {nextRecommendation.title}
                  </h3>
                  <Badge variant={nextRecommendation.difficulty} size="sm">
                    {nextRecommendation.difficulty.toUpperCase()}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {nextRecommendation.reason}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSkippedSlugs((prev) => [...prev, nextRecommendation.slug])}
                >
                  Skip / Override
                </Button>
                <Link href={`/problems/${nextRecommendation.slug}`}>
                  <Button size="sm" trailingIcon={<ArrowRightIcon size={13} />}>
                    Start
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        )}

        {!activePlan ? (
          <Card className="bg-[var(--bg-surface)] p-8 text-center">
            <p className="text-base font-semibold text-[var(--text-primary)]">
              No active study plan yet
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Choose your daily available time, preferred days, and priority topics on the left to
              generate a realistic schedule.
            </p>
          </Card>
        ) : (
          <>
            <Card className="bg-[var(--bg-surface)] p-5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">Plan Progress</span>
                <span className="font-mono text-[var(--text-muted)]">
                  {completedCount} / {totalTasks} tasks completed
                </span>
              </div>
              <Progress value={completedCount} max={Math.max(1, totalTasks)} showPercent />
              {activePlan.feasibility?.warning && (
                <div
                  role="alert"
                  className="mt-3 rounded-[var(--radius-md)] border border-[var(--status-warning)]/40 bg-[var(--status-warning-subtle)] px-3 py-2 text-xs text-[var(--status-warning)]"
                >
                  {activePlan.feasibility.warning}
                </div>
              )}
            </Card>

            <div className="flex flex-col gap-4">
              {groupedByDate.map(([dateKey, tasks]) => (
                <Card key={dateKey} className="bg-[var(--bg-surface)]">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[var(--brand-accent)]">
                        {dateKey}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {tasks.reduce((acc, t) => acc + t.estimatedMinutes, 0)} min est.
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border px-3 py-2.5 text-xs ${
                          task.completed
                            ? "border-[var(--status-success)]/30 bg-[var(--status-success-subtle)]/50"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task.id)}
                          className="focus-ring flex cursor-pointer items-center gap-2.5 text-left"
                        >
                          <CheckCircleIcon
                            size={16}
                            className={
                              task.completed
                                ? "text-[var(--status-success)]"
                                : "text-[var(--text-muted)]"
                            }
                          />
                          <div>
                            <div
                              className={`font-semibold ${
                                task.completed
                                  ? "text-[var(--text-muted)] line-through"
                                  : "text-[var(--text-primary)]"
                              }`}
                            >
                              {task.problemTitle}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {task.topic} · ~{task.estimatedMinutes} min
                              {task.reason ? ` · ${task.reason}` : ""}
                            </div>
                          </div>
                        </button>
                        <div className="flex items-center gap-2">
                          <Badge variant={task.difficulty} size="sm">
                            {task.difficulty.toUpperCase()}
                          </Badge>
                          <Link
                            href={`/problems/${task.problemSlug}`}
                            className="inline-flex items-center gap-1 font-medium text-[var(--brand-accent)] hover:underline"
                          >
                            Open <ArrowRightIcon size={12} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
