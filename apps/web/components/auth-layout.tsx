import type { ReactNode } from "react";

import { HeroPhoto } from "@/components/hero-photo";
import { Wordmark } from "@/components/wordmark";

export function AuthLayout({
  children,
  kicker = "Welcome to a space where your story matters.",
  support = "Your journey is personal. You deserve a place where you can be heard, understood and supported.",
}: {
  children: ReactNode;
  kicker?: string;
  support?: string;
}) {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <div className="flex flex-col justify-between border-b border-border bg-surface-soft p-6 sm:p-10 lg:col-span-6 lg:border-r lg:border-b-0 lg:p-12">
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <Wordmark size="sm" />
        </div>
        <div className="relative mb-8 hidden aspect-[4/5] max-h-[540px] w-full overflow-hidden rounded-2xl border border-border bg-surface lg:block">
          <HeroPhoto className="object-top" sizes="50vw" priority />
        </div>
        <div className="flex max-w-md flex-col gap-2">
          <h2 className="font-headline text-2xl font-semibold text-balance lg:text-[28px]">
            {kicker}
          </h2>
          <p className="text-sm text-text-muted lg:text-base">{support}</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-surface p-6 sm:p-10 lg:col-span-6 lg:p-16">
        <div className="flex w-full max-w-md flex-col gap-8">{children}</div>
      </div>
    </main>
  );
}
