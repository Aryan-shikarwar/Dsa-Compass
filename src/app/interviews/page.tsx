import React from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { MockInterviewClient } from "@/components/interviews/mock-interview-client";

export const metadata: Metadata = {
  title: "Timed Mock Interview Practice — DSA Compass",
  description:
    "Practice realistic timed DSA interview sessions across topics and difficulties with post-session reflection.",
};

export default function InterviewsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="FAANG Interview Simulation"
        title="Timed Mock Interview Mode"
        description="Get 2 random runnable FAANG-level problems, write and execute code side-by-side with your explanation, and receive an honest recruiter-style optimality and communication verdict."
        badge={
          <Badge variant="neutral" size="sm">
            Self-Reported Practice Session
          </Badge>
        }
      />

      <MockInterviewClient />
    </div>
  );
}
