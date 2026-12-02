import Link from "next/link";

import { cn } from "@/lib/cn";

export function Wordmark({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-baseline gap-1 font-headline", className)}>
      <span className="text-xl font-semibold tracking-tight text-text">Dada</span>
      <span className="text-xl font-semibold tracking-tight text-primary">Care</span>
      <span className="ml-0.5 h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
    </Link>
  );
}
