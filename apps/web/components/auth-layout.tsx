import type { ReactNode } from "react";

import { HeroPhoto } from "@/components/hero-photo";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative h-52 w-full lg:h-full lg:min-h-screen">
        <HeroPhoto priority sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>
      <div className="flex items-center justify-center bg-background px-4 py-12">{children}</div>
    </main>
  );
}
