import React from "react";
import { cn } from "@/lib/utils";

export type ProgressVariant = "brand" | "easy" | "medium" | "hard" | "neutral";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  max?: number;
  label?: string;
  showPercent?: boolean;
  variant?: ProgressVariant;
  size?: "sm" | "md";
}

const variantFillStyles: Record<ProgressVariant, string> = {
  brand: "bg-[var(--brand-primary)]",
  easy: "bg-[var(--diff-easy)]",
  medium: "bg-[var(--diff-medium)]",
  hard: "bg-[var(--diff-hard)]",
  neutral: "bg-[var(--text-secondary)]",
};

export function Progress({
  value,
  max = 100,
  label,
  showPercent = false,
  variant = "brand",
  size = "md",
  className,
  ...props
}: ProgressProps) {
  // Clamped and validated safe percentage
  const safeMax = max > 0 ? max : 100;
  const percentage = Math.min(100, Math.max(0, isNaN(value) ? 0 : (value / safeMax) * 100));
  const roundedPercent = Math.round(percentage);

  const heightClass = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)} {...props}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between font-mono text-sm text-[var(--text-secondary)]">
          {label && (
            <span className="font-sans font-medium text-[var(--text-primary)]">{label}</span>
          )}
          {showPercent && (
            <span className="font-semibold text-[var(--brand-accent)]">{roundedPercent}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={roundedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || "Progress"}
        className={cn(
          "w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]",
          heightClass
        )}
      >
        <div
          className={cn(
            "progress-shimmer relative h-full overflow-hidden rounded-full transition-all duration-500 ease-out",
            variantFillStyles[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
