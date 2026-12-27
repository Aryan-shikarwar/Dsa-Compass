import React, { useId } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leadingIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      id: customId,
      label,
      helperText,
      error,
      disabled,
      leadingIcon,
      type = "text",
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = customId || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const describedBy = error ? errorId : helperText ? helperId : undefined;

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[var(--text-primary)] select-none"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leadingIcon && (
            <div className="pointer-events-none absolute left-3 flex items-center justify-center text-[var(--text-muted)]">
              {leadingIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={cn(
              "focus-ring h-10 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] transition-colors placeholder:text-[var(--text-muted)]",
              leadingIcon ? "pr-3 pl-9" : "px-3",
              error
                ? "border-[var(--status-error)] focus-visible:outline-[var(--status-error)]"
                : "border-[var(--border-strong)] focus:border-[var(--brand-primary)]",
              disabled && "cursor-not-allowed bg-[var(--bg-surface-subtle)] opacity-50",
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p id={errorId} className="text-xs leading-tight text-[var(--status-error)]">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="text-xs leading-tight text-[var(--text-muted)]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
