"use client";

import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";

import { IconClose, IconMenu } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";

const links = [
  { href: "#mission", label: "Our Mission" },
  { href: "#how", label: "How It Works" },
  { href: "#circle", label: "Dada Circle" },
  { href: "#share-pass", label: "Find Care" },
];

export function MarketingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
        <Wordmark />
        <nav
          className="hidden items-center gap-6 text-sm text-text-muted md:flex"
          aria-label="Marketing"
        >
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 sm:flex">
          <Show when="signed-out">
            <SignInButton forceRedirectUrl="/dashboard">
              <Button variant="ghost">Log In</Button>
            </SignInButton>
            <SignUpButton forceRedirectUrl="/onboarding">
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
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>
      {open ? (
        <nav
          className="flex flex-col gap-2 border-t border-border px-4 py-4 md:hidden"
          aria-label="Mobile"
        >
          {links.map((link) => (
            <a key={link.href} href={link.href} className="py-2" onClick={() => setOpen(false)}>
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
