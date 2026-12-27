import React from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { ProblemCatalogClient } from "@/components/problems/problem-catalog-client";
import { getProblems } from "@/lib/db/catalog";

export const metadata: Metadata = {
  title: "Canonical Problem Catalog — DSA Compass",
  description:
    "Explore 50+ curated canonical coding interview questions with cross-sheet deduplication, difficulty filters, and direct practice links.",
};

export default async function ProblemsPage() {
  const problems = await getProblems();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Practice Catalog"
        title="Canonical Problem Catalog"
        description="Search across curated algorithmic problems with verified deep-links to official practice platforms. Each problem is tracked once regardless of how many sheets list it."
        badge={
          <Badge variant="brand" size="sm" dot>
            {problems.length} Canonical Problems
          </Badge>
        }
      />

      <ProblemCatalogClient problems={problems} />
    </div>
  );
}
