"use client";

import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";

import { IconClose, IconMenu } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";

const links = [
  { href: "/", label: "Home" },
  { href: "#mission", label: "Our Mission" },
  { href: "#how", label: "How It Works" },
  { href: "#circle", label: "Dada Circle" },
  { href: "#share-pass", label: "Find Care" },
];

export function MarketingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Wordmark />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={
                link.href === "/"
                  ? "text-[15px] font-semibold text-primary"
                  : "text-[15px] font-semibold text-text-muted hover:text-primary"
              }
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          <Show when="signed-out">
            <SignInButton forceRedirectUrl="/dashboard">
              <button
                type="button"
                className="rounded px-4 py-2.5 text-[15px] font-semibold hover:bg-surface-soft"
              >
                Log In
              </button>
            </SignInButton>
            <SignUpButton forceRedirectUrl="/dashboard">
              <Button>Get Started</Button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <Button href="/dashboard" variant="ghost">
              Open app
            </Button>
            <UserButton />
          </Show>
        </div>
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>
      {open ? (
        <nav className="flex flex-col gap-2 border-t border-border px-4 py-4 lg:hidden" aria-label="Mobile">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="py-2 font-semibold" onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          <Show when="signed-out">
            <Link href="/sign-in" className="py-2" onClick={() => setOpen(false)}>
              Log In
            </Link>
            <Button href="/sign-up" className="mt-2">
              Get Started
            </Button>
          </Show>
          <Show when="signed-in">
            <Link href="/dashboard" className="py-2" onClick={() => setOpen(false)}>
              Open app
            </Link>
          </Show>
        </nav>
      ) : null}
    </header>
  );
}
