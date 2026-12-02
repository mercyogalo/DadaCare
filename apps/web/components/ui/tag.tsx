import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export function Tag({
  selected,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { selected?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-10 items-center rounded-xl border px-3 text-sm",
        selected
          ? "border-primary bg-surface-tint text-primary"
          : "border-border bg-surface-soft text-text",
        className,
      )}
      {...props}
    />
  );
}
