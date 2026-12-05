"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { CircleAlertProvider } from "@/components/circle-alerts";
import { IconClose, IconMenu, IconSettings, navIcons } from "@/components/icons";
import { UserAvatar } from "@/components/user-avatar";
import { Wordmark } from "@/components/wordmark";
import { useMe } from "@/hooks/use-me";
import { cn } from "@/lib/cn";
import { appNav } from "@/lib/nav";
import { clerkDisplayName, profileSubtitle } from "@/lib/profile";

export function AppShell({
  title,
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
  const { user, isLoaded: userLoaded } = useUser();
  const { me, isLoaded, isSignedIn } = useMe();
  const [open, setOpen] = useState(false);
  void title;
  const ready = isLoaded && userLoaded && isSignedIn;
  const name = clerkDisplayName(user, me?.handle ?? "sister");
  const subtitle = profileSubtitle(user, me);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) router.replace("/sign-in");
  }, [isLoaded, isSignedIn, router]);

  return (
    <CircleAlertProvider>
      <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
        {open ? (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-text/40 lg:hidden"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
        ) : null}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface px-4 lg:hidden">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <IconMenu className="h-5 w-5" />
          </button>
          <Wordmark href="/dashboard" size="sm" />
          <span className="relative h-9 w-9 overflow-hidden rounded-full border border-border">
            <UserAvatar size={36} />
          </span>
        </header>
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 min-h-screen shrink-0 flex-col justify-between overflow-hidden border-r border-border bg-surface transition-transform lg:sticky lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div>
            <div className="flex h-20 items-center justify-between border-b border-border px-4">
              <Wordmark href="/dashboard" />
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg lg:hidden"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 p-3" aria-label="Dashboard Navigation">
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
                      "relative flex items-center gap-3 rounded px-3.5 py-2.5 text-[15px] font-semibold",
                      active
                        ? "bg-surface-soft text-primary"
                        : "text-text-muted hover:bg-surface-hover hover:text-text",
                    )}
                  >
                    {active ? (
                      <span className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-primary" />
                    ) : null}
                    <Icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex flex-col gap-3 border-t border-border p-4">
            <div className="flex items-center gap-3">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border">
                <UserAvatar size={40} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{name}</p>
                <p className="truncate text-xs text-text-muted">{subtitle}</p>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2">
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text"
              >
                <IconSettings className="h-5 w-5" />
                Settings
              </Link>
              <UserButton />
            </div>
          </div>
        </aside>
        <main className="min-w-0 flex-1 bg-surface">
          {!ready ? (
            <div className="px-4 py-8 text-sm text-text-muted">Loading your space…</div>
          ) : fullBleed ? (
            children
          ) : (
            <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-8">{children}</div>
          )}
        </main>
      </div>
    </CircleAlertProvider>
  );
}
