import React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-xl)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-subtle)]/40 p-8 text-center sm:p-12",
        className
      )}
      {...props}
    >
      {icon && (
        <div className="mb-4 flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] shadow-[var(--shadow-subtle)]">
          {icon}
        </div>
      )}
      <h3 className="mb-1.5 text-base font-bold tracking-tight text-[var(--text-primary)]">
        {title}
      </h3>
      <p className="mb-5 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
        {description}
      </p>
      {action && <div className="flex items-center justify-center">{action}</div>}
    </div>
  );
}
