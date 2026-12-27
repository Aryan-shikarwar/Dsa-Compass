import React from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { ContestClient } from "@/components/contests/contest-client";

export const metadata: Metadata = {
  title: "Virtual Contest Mode — DSA Compass",
  description:
    "Configurable 45, 90, and 120-minute virtual practice contests with wall-clock timing, bookmarks, and idempotent contest history.",
};

export default function ContestsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Timed Practice"
        title="Virtual Contest Mode"
        description="Simulate 45, 90, or 120-minute coding contests with question navigation, bookmarks, and post-contest review. Self-reported results are never official ratings."
        badge={
          <Badge variant="neutral" size="sm">
            Self-Reported Practice Contest
          </Badge>
        }
      />
      <ContestClient />
    </div>
  );
}
