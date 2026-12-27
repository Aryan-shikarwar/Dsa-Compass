import React from "react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  eyebrow?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  badge,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-center lg:justify-between",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 max-w-3xl flex-col gap-2">
        {eyebrow && (
          <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-accent)] uppercase sm:text-sm">
            {eyebrow}
          </span>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="font-[family-name:var(--font-serif)] text-xl leading-snug italic text-[var(--text-secondary)] sm:text-[22px]">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex min-w-0 flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
          {actions}
        </div>
      )}
    </div>
  );
}
