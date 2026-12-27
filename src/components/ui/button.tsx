import React from "react";
import { cn } from "@/lib/utils";
import { SpinnerIcon } from "./icons";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--brand-primary)] text-[var(--brand-text)] hover:bg-[var(--brand-hover)] hover:-translate-y-px border border-transparent shadow-[var(--shadow-subtle)]",
  secondary:
    "bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] hover:-translate-y-px border border-[var(--border-subtle)]",
  outline:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--brand-border)] hover:bg-[var(--bg-surface-subtle)] hover:-translate-y-px",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]",
  destructive:
    "bg-[var(--status-error)] text-white hover:opacity-90 border border-transparent shadow-[var(--shadow-subtle)]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm rounded-[var(--radius-md)] gap-1.5",
  md: "h-10 px-4 text-base rounded-[var(--radius-md)] gap-2",
  lg: "h-12 px-6 text-lg font-semibold rounded-[var(--radius-lg)] gap-2.5",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      leadingIcon,
      trailingIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          "focus-ring inline-flex cursor-pointer items-center justify-center font-medium transition-all duration-200 select-none active:scale-[0.98]",
          variantStyles[variant],
          sizeStyles[size],
          isDisabled && "pointer-events-none cursor-not-allowed opacity-50",
          className
        )}
        {...props}
      >
        {isLoading ? (
          <SpinnerIcon size={size === "sm" ? 14 : 16} aria-label="Loading" />
        ) : (
          leadingIcon
        )}
        <span>{children}</span>
        {!isLoading && trailingIcon}
      </button>
    );
  }
);

Button.displayName = "Button";
