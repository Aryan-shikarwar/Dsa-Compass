import React from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { VisualizerClient } from "@/components/visualizer/visualizer-client";

export const metadata: Metadata = {
  title: "Interactive Algorithm Visualizer — DSA Compass",
  description:
    "Step deterministically through 15 core algorithms including binary search, sorting, BFS, DFS, Dijkstra, topological sort, recursion, and dynamic programming.",
};

export default function VisualizerPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Interactive Learning Lab"
        title="Algorithm Visualizer"
        description="Step forward and backward through real deterministic execution traces. Edit inputs, adjust speed, and inspect pointers, queues, call stacks, and DP tables."
        badge={
          <Badge variant="brand" size="sm">
            15 Deterministic Engines
          </Badge>
        }
      />
      <VisualizerClient />
    </div>
  );
}
