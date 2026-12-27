import React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  "neutral" | "success" | "warning" | "danger" | "info" | "brand" | "easy" | "medium" | "hard";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, { container: string; dot: string }> = {
  neutral: {
    container:
      "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]",
    dot: "bg-[var(--text-muted)]",
  },
  brand: {
    container:
      "bg-[var(--brand-subtle)] text-[var(--brand-accent)] border border-[var(--brand-border)]",
    dot: "bg-[var(--brand-accent)]",
  },
  success: {
    container:
      "bg-[var(--status-success-subtle)] text-[var(--status-success)] border border-[var(--status-success)]/30",
    dot: "bg-[var(--status-success)]",
  },
  warning: {
    container:
      "bg-[var(--status-warning-subtle)] text-[var(--status-warning)] border border-[var(--status-warning)]/30",
    dot: "bg-[var(--status-warning)]",
  },
  danger: {
    container:
      "bg-[var(--status-error-subtle)] text-[var(--status-error)] border border-[var(--status-error)]/30",
    dot: "bg-[var(--status-error)]",
  },
  info: {
    container:
      "bg-[var(--status-info-subtle)] text-[var(--status-info)] border border-[var(--status-info)]/30",
    dot: "bg-[var(--status-info)]",
  },
  easy: {
    container:
      "bg-[var(--diff-easy-subtle)] text-[var(--diff-easy)] border border-[var(--diff-easy-border)]",
    dot: "bg-[var(--diff-easy)]",
  },
  medium: {
    container:
      "bg-[var(--diff-medium-subtle)] text-[var(--diff-medium)] border border-[var(--diff-medium-border)]",
    dot: "bg-[var(--diff-medium)]",
  },
  hard: {
    container:
      "bg-[var(--diff-hard-subtle)] text-[var(--diff-hard)] border border-[var(--diff-hard-border)]",
    dot: "bg-[var(--diff-hard)]",
  },
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: "text-xs sm:text-sm px-2.5 py-0.5 rounded-[var(--radius-sm)] gap-1.5 font-medium",
  md: "text-sm px-3 py-1 rounded-[var(--radius-md)] gap-1.5 font-medium",
};

export function Badge({
  className,
  variant = "neutral",
  size = "md",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const styles = variantStyles[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center font-mono leading-none tracking-tight select-none",
        styles.container,
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span className={cn("size-1.5 shrink-0 rounded-full", styles.dot)} aria-hidden="true" />
      )}
      <span>{children}</span>
    </span>
  );
}
