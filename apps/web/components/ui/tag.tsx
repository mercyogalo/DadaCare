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
        "inline-flex min-h-10 items-center rounded border px-3.5 text-sm font-semibold",
        selected
          ? "border-primary bg-surface-soft text-primary"
          : "border-border-strong bg-surface text-text hover:bg-surface-soft",
        className,
      )}
      {...props}
    />
  );
}
