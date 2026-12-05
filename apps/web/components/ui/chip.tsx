import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export function Chip({
  selected = false,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-10 items-center rounded px-3.5 py-2 text-sm font-semibold",
        selected
          ? "border border-primary bg-surface-soft text-primary"
          : "border border-border-strong bg-surface text-text hover:bg-surface-soft",
        className,
      )}
      {...props}
    />
  );
}

export function FilterChip({
  selected = false,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-10 items-center rounded px-4 py-2 text-sm font-semibold",
        selected
          ? "bg-primary text-on-primary"
          : "border border-border-strong bg-surface text-text hover:bg-surface-soft",
        className,
      )}
      {...props}
    />
  );
}
