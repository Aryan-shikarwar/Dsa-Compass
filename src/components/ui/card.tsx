import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  variant?: "default" | "featured" | "dark";
}

export function Card({
  className,
  interactive = false,
  variant = "default",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "card-interactive rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]",
        variant === "featured" && "card-featured border-[var(--brand-border)]",
        variant === "dark" && "card-dark-surface text-[#f3ede2]",
        interactive && "card-interactive-press focus-ring cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-2 p-6 pb-3", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  as: Component = "h3",
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { as?: "h2" | "h3" | "h4" }) {
  return (
    <Component
      className={cn(
        "font-[family-name:var(--font-display)] text-xl leading-snug font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-6 pt-0 text-base", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-b-[var(--radius-xl)] border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 px-6 py-4 text-sm text-[var(--text-secondary)] sm:text-base",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
