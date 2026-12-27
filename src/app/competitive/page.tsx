import React from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { CompetitiveArenaClient } from "@/components/competitive/competitive-arena-client";

export const metadata: Metadata = {
  title: "Competitive Coding — DSA Compass",
  description:
    "Codeforces and CSES competitive programming ladder increasing toughness by +1 level every 10 questions.",
};

export default function CompetitivePage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Codeforces & Contest Track"
        title="Competitive Coding Ladder"
        description="Practice real Codeforces & CSES contest problems organized in progressive 10-question tiers—starting at 800 rating and increasing toughness step-by-step after every 10 problems."
        badge={
          <Badge variant="brand" size="sm" dot>
            70 Curated Problems · 7 Levels
          </Badge>
        }
      />

      <CompetitiveArenaClient />
    </div>
  );
}
