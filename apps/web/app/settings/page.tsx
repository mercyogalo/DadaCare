"use client";

import { SignOutButton } from "@clerk/nextjs";
import { useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMe } from "@/hooks/use-me";
import { api } from "@/lib/api";
import type { Me } from "@/lib/types";

export default function SettingsPage() {
  const { me, getToken, refresh } = useMe();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      await api<Me>("/me", {
        method: "PATCH",
        token: await getToken(),
        body: {
          handle: String(form.get("handle") ?? "").replace(/^@/, ""),
          city: String(form.get("city") ?? ""),
          trustedContactPhone: String(form.get("contact") ?? "") || null,
        },
      });
      await refresh();
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save preferences.");
    }
  }

  return (
    <AppShell title="Settings">
      <h1 className="font-headline text-3xl font-semibold">Your space, your rules.</h1>
      <p className="mt-2 max-w-2xl text-text-muted">
        Dada Circle only sees your handle and city. Legal names and emails stay off the circle.
      </p>
      <Card className="mt-8 max-w-xl">
        <form className="space-y-4" onSubmit={submit}>
          <label className="block text-sm font-medium">
            Anonymous handle
            <Input className="mt-1" name="handle" defaultValue={me?.handle ?? ""} required />
          </label>
          <label className="block text-sm font-medium">
            City
            <Input className="mt-1" name="city" defaultValue={me?.city ?? ""} required />
          </label>
          <label className="block text-sm font-medium">
            Trusted contact
            <Input
              className="mt-1"
              name="contact"
              defaultValue={me?.trustedContactPhone ?? ""}
              placeholder="Phone or email for Twende Pamoja alerts"
            />
          </label>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          {saved ? <p className="text-sm text-hope">Preferences saved.</p> : null}
          <Button type="submit">Save preferences</Button>
        </form>
      </Card>
      <Card className="mt-4 max-w-xl">
        <h2 className="font-headline text-lg font-semibold">Sign out</h2>
        <p className="mt-1 text-sm text-text-muted">You can return any time. Your check-ins stay with you.</p>
        <SignOutButton redirectUrl="/sign-in">
          <Button variant="secondary" className="mt-4">
            Sign out
          </Button>
        </SignOutButton>
      </Card>
    </AppShell>
  );
}
