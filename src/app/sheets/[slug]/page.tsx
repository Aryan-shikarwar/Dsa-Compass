import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLinkIcon } from "@/components/ui/icons";
import { SheetDetailClient } from "@/components/sheets/sheet-detail-client";
import { Skeleton } from "@/components/ui/skeleton";
import { getSheetBySlug } from "@/lib/db/catalog";
import { SEED_SHEETS } from "@/lib/data/seed-catalog";

interface SheetPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return SEED_SHEETS.map((s) => ({
    slug: s.slug,
  }));
}

export async function generateMetadata({ params }: SheetPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sheet = await getSheetBySlug(slug);

  if (!sheet) {
    return {
      title: "Sheet Not Found — DSA Compass",
    };
  }

  return {
    title: `${sheet.title} — DSA Compass`,
    description:
      sheet.description || `Explore ${sheet.title} curated by ${sheet.author} on DSA Compass.`,
  };
}

async function SheetDetailContent({ params }: SheetPageProps) {
  const { slug } = await params;
  const sheet = await getSheetBySlug(slug);

  if (!sheet) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <Link href="/sheets" className="hover:text-[var(--text-primary)]">
          Sheet Library
        </Link>
        <span>/</span>
        <span className="text-[var(--text-primary)]">{sheet.title}</span>
      </div>

      <PageHeader
        eyebrow={`Curated by ${sheet.author}`}
        title={sheet.title}
        description={sheet.description || ""}
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" size="sm">
              {sheet.includedProblemCount} / {sheet.expectedSourceCount} Included
            </Badge>
            <Badge
              variant={sheet.coverageStatus === "COMPLETE" ? "success" : "warning"}
              size="sm"
            >
              {sheet.coverageStatus}
            </Badge>
          </div>
        }
        actions={
          sheet.source_url ? (
            <a
              href={sheet.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring"
            >
              <Button variant="outline" size="sm" trailingIcon={<ExternalLinkIcon size={12} />}>
                Official Source
              </Button>
            </a>
          ) : undefined
        }
      />

      <div className="rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] p-4 text-sm">
        <span className="font-mono text-xs font-bold tracking-wider text-[var(--brand-accent)] uppercase">
          Suitable For
        </span>
        <p className="mt-1 leading-relaxed text-[var(--text-primary)]">{sheet.targetAudience}</p>
      </div>

      <SheetDetailClient sheet={sheet} />
    </div>
  );
}

export default function SheetDetailPage({ params }: SheetPageProps) {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col gap-8">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <SheetDetailContent params={params} />
    </React.Suspense>
  );
}
