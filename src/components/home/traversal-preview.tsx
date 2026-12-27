"use client";

import React, { useEffect, useState } from "react";

const BFS_ORDER = ["A", "B", "C", "D", "E", "F"];
const NODES: Record<string, { x: number; y: number; dist: number }> = {
  A: { x: 64, y: 100, dist: 0 },
  B: { x: 165, y: 46, dist: 1 },
  C: { x: 165, y: 154, dist: 1 },
  D: { x: 278, y: 36, dist: 2 },
  E: { x: 278, y: 112, dist: 2 },
  F: { x: 372, y: 112, dist: 3 },
};
const EDGES: Array<[string, string]> = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["B", "E"],
  ["C", "E"],
  ["E", "F"],
  ["D", "F"],
];

export function TraversalPreview() {
  const [step, setStep] = useState(2);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % BFS_ORDER.length);
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing]);

  const visited = new Set(BFS_ORDER.slice(0, step + 1));
  const current = BFS_ORDER[step] ?? "A";
  const queue = BFS_ORDER.slice(step + 1, step + 3);

  return (
    <div className="card-interactive card-dark-surface rounded-[16px] border border-[#2f2b24] p-5 text-[#f3ede2]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-[#e0ad5f] uppercase">
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full bg-[#e0ad5f] ${playing ? "animate-pulse-soft" : ""}`}
            />
            Live BFS Sketchpad
          </span>
          <p className="text-sm font-medium text-[#e7e0d2]">
            Layer-by-layer traversal starting from node A
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="focus-ring btn-interactive inline-flex h-9 cursor-pointer items-center rounded-[var(--radius-md)] border border-[#4a4439] bg-[#24211c] px-3 text-xs font-semibold text-[#e0ad5f] hover:border-[#6e6555] hover:bg-[#2c2822]"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? "Pause" : "Auto Play"}
          </button>
          <button
            type="button"
            className="focus-ring btn-interactive inline-flex h-9 cursor-pointer items-center rounded-[var(--radius-md)] border border-[#4a4439] bg-[#24211c] px-3 text-xs font-semibold text-[#f3ede2] hover:border-[#6e6555] hover:bg-[#2c2822]"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 1) % BFS_ORDER.length);
            }}
          >
            Step
          </button>
          <button
            type="button"
            className="focus-ring inline-flex h-9 cursor-pointer items-center rounded-[var(--radius-md)] px-2.5 text-xs font-medium text-[#b5ad9e] transition-colors hover:bg-[#24211c] hover:text-[#faf7f1]"
            onClick={() => setStep(0)}
          >
            Reset
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 436 196"
        className="w-full rounded-[var(--radius-lg)] border border-[#2c2822] bg-[#141310]"
        role="img"
        aria-label={`BFS graph traversal currently visiting node ${current}`}
      >
        {EDGES.map(([u, v]) => {
          const nu = NODES[u]!;
          const nv = NODES[v]!;
          const active = visited.has(u) && visited.has(v);
          return (
            <line
              key={`${u}-${v}`}
              x1={nu.x}
              y1={nu.y}
              x2={nv.x}
              y2={nv.y}
              stroke={active ? "#56b89a" : "#3a352c"}
              strokeWidth={active ? 2.6 : 1.4}
              className={`transition-colors duration-500 ${active ? "animate-edge-flow" : ""}`}
            />
          );
        })}

        {BFS_ORDER.map((id) => {
          const n = NODES[id]!;
          const isCur = id === current;
          const isVis = visited.has(id);
          return (
            <g key={id}>
              {isCur && (
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={22}
                  fill="none"
                  stroke="#e0ad5f"
                  strokeWidth="2"
                  className="animate-node-ripple"
                />
              )}
              <circle
                cx={n.x}
                cy={n.y}
                r={isCur ? 22 : 18}
                fill={isCur ? "#e0ad5f" : isVis ? "#1f6f5b" : "#24211c"}
                stroke={isCur ? "#f5d7a3" : isVis ? "#56b89a" : "#4a4439"}
                strokeWidth="2"
                className="transition-all duration-300"
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                className="font-mono text-xs font-semibold"
                fill={isCur ? "#171613" : "#f3ede2"}
              >
                {id}
              </text>
              <text
                x={n.x}
                y={n.y + 34}
                textAnchor="middle"
                className="font-mono text-[10px]"
                fill="#9a9284"
              >
                d={n.dist}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#cfc9be]">
        <span>
          Visited:{" "}
          <strong className="text-[#e0ad5f] transition-all duration-300">
            {Array.from(visited).join(" → ")}
          </strong>
        </span>
        <span>
          Queue: <strong className="text-[#68c4a7]">[{queue.join(", ")}]</strong>
        </span>
      </div>
    </div>
  );
}
