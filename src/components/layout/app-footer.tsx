import React from "react";
import Link from "next/link";
import { CompassIcon } from "@/components/ui/icons";

export function AppFooter() {
  return (
    <footer className="mt-auto w-full border-t border-[#2c2822] bg-[#171613] py-12 text-[#d6cfc2]">
      <div className="mx-auto max-w-[var(--content-max-w)] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex size-7 items-center justify-center rounded-[var(--radius-sm)] bg-[#1f6f5b] text-[#faf8f4]">
                <CompassIcon size={15} />
              </div>
              <span className="font-[family-name:var(--font-display)] text-lg font-medium tracking-tight text-[#faf8f4]">
                DSA Compass
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#a8a092]">
              A calm, practical notebook for interview prep — shared roadmaps without duplicate
              tracking, spaced recall, and real code execution.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm sm:grid-cols-3 md:col-span-7">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] tracking-wider text-[#9c9486] uppercase">
                Practice
              </span>
              <Link href="/sheets" className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]">
                Roadmaps
              </Link>
              <Link href="/problems" className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]">
                Problems
              </Link>
              <Link
                href="/competitive"
                className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]"
              >
                Competitive Ladder
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] tracking-wider text-[#9c9486] uppercase">
                Improve
              </span>
              <Link href="/revision" className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]">
                Revision Queue
              </Link>
              <Link href="/insights" className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]">
                Insights
              </Link>
              <Link href="/planner" className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]">
                Study Planner
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] tracking-wider text-[#9c9486] uppercase">
                Workspace
              </span>
              <Link
                href="/interviews"
                className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]"
              >
                Mock Interviews
              </Link>
              <Link href="/progress" className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]">
                Progress
              </Link>
              <Link
                href="/dashboard"
                className="ink-link w-fit text-[#d6cfc2] hover:text-[#e3b165]"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#2c2822] pt-6 text-xs text-[#9c9486]">
          <span>Independent study companion. Links directly to official problem pages.</span>
          <span className="font-mono">Syne · Playfair Display · Work Sans · Source Code Pro</span>
        </div>
      </div>
    </footer>
  );
}
