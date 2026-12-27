import React from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { PlannerClient } from "@/components/planner/planner-client";

export const metadata: Metadata = {
  title: "Personal Study Planner — DSA Compass",
  description:
    "Generate a realistic weekly DSA preparation schedule tailored to your target date, available minutes, and priority topics.",
};

export default function PlannerPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Structured Preparation"
        title="Personal Study Planner"
        description="Build a realistic daily study plan from canonical DSA problems without losing completed work when you regenerate."
        badge={
          <Badge variant="brand" size="sm">
            Saved Locally per Account Scope
          </Badge>
        }
      />

      <PlannerClient />
    </div>
  );
}
