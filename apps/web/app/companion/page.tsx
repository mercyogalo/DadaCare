"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { CompanionRequest } from "@/lib/types";

export default function CompanionPage() {
  const { getToken } = useAuth();
  const [requests, setRequests] = useState<CompanionRequest[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const token = await getToken();
    if (!token) return;
    setRequests(await api<CompanionRequest[]>("/companion", { token }));
  }

  useEffect(() => {
    void load();
  }, [getToken]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      await api("/companion", {
        token: await getToken(),
        body: {
          hospital: String(form.get("clinic") ?? ""),
          city: "Nairobi",
          meetLocation: "Hospital lobby",
          windowStart: new Date(String(form.get("when") ?? "")).toISOString(),
          note: String(form.get("contact") ?? ""),
        },
      });
      setSubmitted(true);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not post that request.");
    }
  }

  async function offer(id: string) {
    await api(`/companion/${id}/offer`, { method: "POST", token: await getToken() });
    await load();
  }

  return (
    <AppShell title="Twende Pamoja">
      <p className="text-xs font-semibold tracking-[0.16em] text-primary">TWENDE PAMOJA</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">Need someone beside you?</h1>
      <p className="mt-2 max-w-2xl text-text-muted">
        Request a sister companion for a clinic visit. Meet in the hospital lobby only — never at a
        home address. Share meetup details with a trusted contact in one tap.
      </p>
      <Card className="mt-8 max-w-xl bg-surface-soft">
        <h2 className="font-headline text-lg font-semibold">Request a companion</h2>
        <form className="mt-4 space-y-4" onSubmit={submit}>
          <label className="block text-sm font-medium">
            Clinic
            <Input
              name="clinic"
              className="mt-1"
              defaultValue="Kenyatta National Hospital"
              required
            />
          </label>
          <label className="block text-sm font-medium">
            Date and time
            <Input name="when" type="datetime-local" className="mt-1" required />
          </label>
          <label className="block text-sm font-medium">
            Trusted contact to notify
            <Input name="contact" className="mt-1" placeholder="Phone or email" />
          </label>
          <p className="rounded-xl border border-accent bg-accent/15 p-3 text-sm">
            Lobby meetups only. DadaCare never shares your home address.
          </p>
          <Button type="submit">Post request</Button>
        </form>
        {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
        {submitted ? (
          <p className="mt-4 text-sm text-hope">
            Request posted. Sisters can offer to meet you in the lobby.
          </p>
        ) : null}
      </Card>
      <h2 className="mt-10 font-headline text-xl font-semibold">Open and matched requests</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {requests.map((request) => (
          <li key={request.id}>
            <Card>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {request.status}
              </p>
              <h3 className="mt-1 font-semibold">{request.hospital}</h3>
              <p className="mt-1 text-sm text-text-muted">
                {new Date(request.windowStart).toLocaleString("en-KE")} · {request.city}
              </p>
              <p className="mt-2 text-sm">{request.note}</p>
              <p className="mt-1 text-xs text-text-muted">{request.requesterHandle}</p>
              {request.status === "open" ? (
                <Button variant="secondary" className="mt-4" onClick={() => void offer(request.id)}>
                  Offer to accompany
                </Button>
              ) : (
                <p className="mt-4 text-sm text-hope">Matched · lobby meetup only</p>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
