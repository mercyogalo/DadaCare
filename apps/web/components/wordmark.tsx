import Link from "next/link";

import { cn } from "@/lib/cn";

export function Wordmark({
  className,
  href = "/",
  size = "md",
}: {
  className?: string;
  href?: string;
  size?: "sm" | "md";
}) {
  const height = size === "sm" ? "h-9" : "h-12";

  return (
    <Link href={href} className={cn("inline-flex items-center", className)}>
      {/* Logo already includes the DadaCare wordmark. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/dadacare-logo.png"
        alt="DadaCare"
        className={cn("w-auto object-contain object-left", height)}
      />
    </Link>
  );
}
