import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "min-h-12 w-full rounded border border-border-strong bg-surface px-4 text-text placeholder:text-text-muted focus:border-primary focus:outline-none",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full rounded border border-border-strong bg-surface-soft px-4 py-3 text-text placeholder:text-text-muted focus:border-primary focus:outline-none",
        className,
      )}
      {...props}
    />
  );
}
