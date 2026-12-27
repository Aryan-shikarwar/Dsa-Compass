import React from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { SheetLibraryClient } from "@/components/sheets/sheet-library-client";
import { getSheets, getRecentProgressProblem } from "@/lib/db/catalog";
import { getManifestSummary } from "@/lib/data/roadmap-manifest";

export const metadata: Metadata = {
  title: "Curated DSA Sheet Library — DSA Compass",
  description:
    "Discover and track curated DSA sheets including Blind 75, NeetCode 150, Striver SDE, and Love Babbar 450 with cross-sheet deduplication.",
};

export default async function SheetsPage() {
  const sheets = await getSheets();
  const recent = await getRecentProgressProblem();
  const summary = getManifestSummary();

  const recentProblemProp = recent
    ? {
        slug: recent.problem.slug,
        title: recent.problem.title,
        difficulty: recent.problem.difficulty,
        solveStatus: recent.progress.solve_status,
      }
    : null;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Sheet Directory"
        title="Curated DSA Sheets"
        description={`Explore ${summary.totalRoadmaps} roadmaps unified across ${summary.totalCanonicalProblems} canonical problems. Partial selections clearly display included vs. expected source counts.`}
        badge={
          <Badge variant="brand" size="sm" dot>
            {summary.totalRoadmaps} Roadmaps ({summary.partialCount} Partial · {summary.completeCount} Complete Custom)
          </Badge>
        }
      />

      <SheetLibraryClient sheets={sheets} recentProblem={recentProblemProp} />
    </div>
  );
}
