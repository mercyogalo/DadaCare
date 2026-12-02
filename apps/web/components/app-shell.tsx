"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { HeroPhoto } from "@/components/hero-photo";
import { IconClose, IconMenu, IconSettings, navIcons } from "@/components/icons";
import { Wordmark } from "@/components/wordmark";
import { useMe } from "@/hooks/use-me";
import { cn } from "@/lib/cn";
import { appNav } from "@/lib/nav";

export function AppShell({
  title,
  greeting,
  children,
  fullBleed = false,
}: {
  title: string;
  greeting?: string;
  children: ReactNode;
  fullBleed?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { me, isLoaded, isSignedIn, loading } = useMe();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const handle = me?.handle ? `@${me.handle.replace(/^@/, "")}` : "@sister";
  const city = me?.city || "Kenya";

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace("/sign-in");
      return;
    }
    if (!loading && me && !me.onboardedAt && pathname !== "/onboarding") {
      router.replace("/onboarding");
    }
  }, [isLoaded, isSignedIn, loading, me, pathname, router]);

  return (
    <div className="min-h-screen bg-background">
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-text/20 md:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-surface transition-[width,transform]",
          collapsed ? "w-[76px]" : "w-[260px]",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          {collapsed ? (
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          ) : (
            <Wordmark href="/dashboard" />
          )}
          <button
            type="button"
            className="hidden min-h-11 min-w-11 items-center justify-center rounded-xl hover:bg-surface-soft md:inline-flex"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <IconMenu className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl hover:bg-surface-soft md:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-2" aria-label="Main">
          {appNav.map((item) => {
            const Icon = navIcons[item.icon];
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "relative flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium",
                  active ? "bg-surface-tint text-primary" : "text-text hover:bg-surface-soft",
                )}
              >
                {active ? (
                  <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-primary" />
                ) : null}
                <Icon className="h-5 w-5 shrink-0" />
                {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-3">
          <div className={cn("flex items-center gap-3 px-2", collapsed && "justify-center px-0")}>
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border">
              <HeroPhoto sizes="40px" className="object-[center_18%]" />
            </span>
            {collapsed ? (
              <span className="sr-only">{handle}</span>
            ) : (
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text">{handle}</p>
                <p className="truncate text-xs text-text-muted">
                  {city}
                  {city === "Kenya" ? "" : ", Kenya"}
                </p>
              </div>
            )}
          </div>
          <div
            className={cn(
              "mt-2 flex items-center",
              collapsed ? "flex-col gap-1" : "justify-between",
            )}
          >
            <Link
              href="/settings"
              className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-sm hover:bg-surface-soft"
            >
              <IconSettings className="h-5 w-5" />
              {collapsed ? <span className="sr-only">Settings</span> : "Settings"}
            </Link>
            <UserButton />
          </div>
        </div>
      </aside>
      <div className={cn("min-h-screen", collapsed ? "md:pl-[76px]" : "md:pl-[260px]")}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl hover:bg-surface-soft"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <IconMenu className="h-5 w-5" />
          </button>
          <div>
            <p className="font-headline text-lg font-semibold">{title}</p>
            {greeting ? <p className="text-sm text-text-muted">{greeting}</p> : null}
          </div>
        </header>
        <div className={fullBleed ? "" : "mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8"}>
          {children}
        </div>
      </div>
    </div>
  );
}
