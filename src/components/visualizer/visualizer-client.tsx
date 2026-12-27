"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ALGORITHMS,
  generateAlgorithmSteps,
  type AlgorithmId,
} from "@/lib/visualizer/algorithms";

export function VisualizerClient() {
  const [selectedId, setSelectedId] = useState<AlgorithmId>("binary-search");
  const meta = useMemo(
    () => ALGORITHMS.find((a) => a.id === selectedId) ?? ALGORITHMS[0]!,
    [selectedId]
  );

  const [inputDraft, setInputDraft] = useState<Record<string, string>>({});
  const activeInput = inputDraft[selectedId] ?? meta.defaultInput;

  const steps = useMemo(
    () => generateAlgorithmSteps(selectedId, activeInput),
    [selectedId, activeInput]
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      const t = window.setTimeout(() => setIsPlaying(false), 0);
      return () => window.clearTimeout(t);
    }
    const id = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, speedMs);
    return () => window.clearTimeout(id);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  const handleSelectAlgorithm = (id: AlgorithmId) => {
    setSelectedId(id);
    setStepIdx(0);
    setIsPlaying(false);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Algorithm Selector Sidebar */}
      <aside className="flex flex-col gap-2 lg:col-span-3">
        <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <p className="px-2 pb-2 font-mono text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
            15 Algorithms
          </p>
          <div className="flex max-h-[540px] flex-col gap-1 overflow-y-auto">
            {ALGORITHMS.map((algo) => (
              <button
                key={algo.id}
                type="button"
                onClick={() => handleSelectAlgorithm(algo.id)}
                className={`focus-ring flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                  algo.id === selectedId
                    ? "bg-[var(--brand-primary)] text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span>{algo.name}</span>
                <span className="font-mono text-[10px] opacity-75">{algo.category}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Visualization Canvas */}
      <div className="flex flex-col gap-5 lg:col-span-9">
        <Card className="bg-[var(--bg-surface)]">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle as="h2" className="text-xl">
                  {meta.name}
                </CardTitle>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{meta.summary}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="brand" size="sm">
                  Time: {meta.timeComplexity}
                </Badge>
                <Badge variant="neutral" size="sm">
                  Space: {meta.spaceComplexity}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* Input Editor */}
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex min-w-[240px] flex-1 flex-col gap-1 text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Input ({meta.inputHint})
                </span>
                <input
                  type="text"
                  value={activeInput}
                  onChange={(e) => {
                    setInputDraft((prev) => ({ ...prev, [selectedId]: e.target.value }));
                    setStepIdx(0);
                    setIsPlaying(false);
                  }}
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-[var(--text-secondary)]">Speed</span>
                <select
                  value={speedMs}
                  onChange={(e) => setSpeedMs(Number(e.target.value))}
                  className="focus-ring rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-2 font-mono text-xs text-[var(--text-primary)]"
                >
                  <option value={1200}>0.5×</option>
                  <option value={750}>1×</option>
                  <option value={350}>2×</option>
                </select>
              </label>
            </div>

            {/* Playback Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  size="sm"
                  onClick={() => {
                    if (safeIdx >= steps.length - 1) setStepIdx(0);
                    setIsPlaying((p) => !p);
                  }}
                >
                  {isPlaying ? "Pause" : "Play"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={safeIdx <= 0}
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((s) => Math.max(0, s - 1));
                  }}
                >
                  Step Back
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={safeIdx >= steps.length - 1}
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((s) => Math.min(steps.length - 1, s + 1));
                  }}
                >
                  Step Forward
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                >
                  Reset
                </Button>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Step {safeIdx + 1} / {steps.length}
              </span>
            </div>

            {/* Warm Carbon Visualization Stage */}
            <div className="flex min-h-[240px] flex-col justify-between gap-5 rounded-[var(--radius-xl)] border border-[#2f2b24] bg-[#1a1815] p-5 text-[#f3ede2]">
              {/* Operation Banner */}
              <div className="rounded-[var(--radius-md)] border border-[#3d382f] bg-[#24211c] px-3.5 py-2 font-mono text-xs text-[#e0ad5f]">
                {currentStep?.operation ?? "Ready."}
              </div>

              {/* Array View */}
              {currentStep?.array && (
                <div className="flex flex-wrap items-end justify-center gap-2.5 py-2">
                  {currentStep.array.map((val, idx) => {
                    const isFound = currentStep.foundIndices?.includes(idx);
                    const isActive = currentStep.activeIndices?.includes(idx);
                    const isSorted = currentStep.sortedIndices?.includes(idx);
                    const pointerLabels = Object.entries(currentStep.pointers ?? {})
                      .filter(([, pIdx]) => pIdx === idx)
                      .map(([k]) => k);

                    return (
                      <div key={`${idx}-${val}`} className="flex flex-col items-center gap-1">
                        <div className="flex h-4 gap-1 font-mono text-[10px] font-semibold text-[#e0ad5f]">
                          {pointerLabels.map((lbl) => (
                            <span key={lbl}>{lbl}</span>
                          ))}
                        </div>
                        <div
                          className={`flex size-12 items-center justify-center rounded-[var(--radius-md)] border font-mono text-sm font-bold transition-all duration-200 ${
                            isFound
                              ? "border-[#e0ad5f] bg-[#e0ad5f] text-[#171613]"
                              : isActive
                                ? "border-[#56b89a] bg-[#1f6f5b] text-[#faf8f4]"
                                : isSorted
                                  ? "border-[#4b8d79] bg-[#1b362f] text-[#79cfa0]"
                                  : "border-[#3d382f] bg-[#24211c] text-[#f3ede2]"
                          }`}
                        >
                          {val}
                        </div>
                        <span className="font-mono text-[10px] text-[#9a9284]">[{idx}]</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Graph Visited / Distances */}
              {(currentStep?.visitedNodes || currentStep?.distances) && (
                <div className="flex flex-col gap-3">
                  {currentStep.visitedNodes && (
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                      <span className="text-[#9a9284]">Visited:</span>
                      {currentStep.visitedNodes.map((n) => (
                        <span
                          key={n}
                          className={`rounded px-2 py-0.5 font-semibold ${
                            n === currentStep.activeNode
                              ? "bg-[#e0ad5f] text-[#171613]"
                              : "bg-[#1f6f5b]/50 text-[#f3ede2]"
                          }`}
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                  )}
                  {currentStep.distances && (
                    <div className="flex flex-wrap gap-2 font-mono text-xs">
                      {Object.entries(currentStep.distances).map(([k, v]) => (
                        <span
                          key={k}
                          className="rounded border border-[#3d382f] bg-[#24211c] px-2.5 py-1 text-[#e7e0d2]"
                        >
                          {k}: <strong className="text-[#e0ad5f]">{String(v)}</strong>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Queue / Stack / Window Stats */}
              {currentStep?.structureLabel && (
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="text-[#9a9284]">{currentStep.structureLabel}:</span>
                  {(currentStep.structureItems?.length ?? 0) === 0 ? (
                    <span className="text-[#847c6f]">[empty]</span>
                  ) : (
                    currentStep.structureItems?.map((item, i) => (
                      <span
                        key={`${item}-${i}`}
                        className="rounded border border-[#4a4439] bg-[#24211c] px-2.5 py-1 text-[#f3ede2]"
                      >
                        {item}
                      </span>
                    ))
                  )}
                </div>
              )}

              {/* Recursion Call Stack */}
              {currentStep?.callStack && (
                <div className="flex flex-col-reverse items-start gap-1.5 font-mono text-xs">
                  {currentStep.callStack.length === 0 ? (
                    <span className="text-[#847c6f]">Call stack empty.</span>
                  ) : (
                    currentStep.callStack.map((frame, i) => (
                      <div
                        key={`${frame}-${i}`}
                        className={`rounded border px-3 py-1.5 ${
                          i === currentStep.callStack!.length - 1
                            ? "border-[#e0ad5f] bg-[#e0ad5f]/15 text-[#e0ad5f]"
                            : "border-[#3d382f] bg-[#24211c] text-[#e7e0d2]"
                        }`}
                      >
                        {frame}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* DP Table */}
              {currentStep?.dpTable && (
                <div className="overflow-x-auto">
                  <table className="mx-auto border-collapse font-mono text-xs">
                    <tbody>
                      {currentStep.dpTable.map((row, r) => (
                        <tr key={r}>
                          {row.map((cell, c) => {
                            const isHi =
                              currentStep.dpHighlight?.[0] === r &&
                              currentStep.dpHighlight?.[1] === c;
                            return (
                              <td
                                key={c}
                                className={`size-10 border border-[#3d382f] text-center font-semibold ${
                                  isHi
                                    ? "bg-[#e0ad5f] text-[#171613]"
                                    : cell > 0
                                      ? "bg-[#1f6f5b]/45 text-[#faf8f4]"
                                      : "bg-[#141310] text-[#847c6f]"
                                }`}
                              >
                                {cell}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
