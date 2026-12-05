"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { IconShield } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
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
    const date = String(form.get("date") ?? "");
    const time = String(form.get("time") ?? "");
    setError("");
    try {
      await api("/companion", {
        token: await getToken(),
        body: {
          hospital: String(form.get("clinic") ?? ""),
          city: "Nairobi",
          meetLocation: "Hospital lobby",
          windowStart: new Date(`${date}T${time || "10:00"}`).toISOString(),
          note: String(form.get("support") ?? ""),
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
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Twende Pamoja
          </span>
          <h1 className="font-headline text-3xl font-semibold lg:text-4xl">
            Need someone beside you?
          </h1>
          <p className="max-w-prose text-lg text-text-muted">
            Find a vetted sister companion in Nairobi who can walk with you to your clinic
            appointment, sit in the waiting room, or help you take notes.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <Card className="flex flex-col gap-5 rounded-lg p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-headline text-xl font-semibold">Request a clinic companion</h2>
            <form className="flex flex-col gap-5" onSubmit={submit}>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">Clinic or hospital in Nairobi</span>
                <Input
                  name="clinic"
                  defaultValue="Nairobi Women's Hospital — Hurlingham"
                  required
                />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold">Appointment date</span>
                  <Input name="date" type="date" required />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold">Preferred time</span>
                  <Input name="time" type="time" defaultValue="10:00" required />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">How can she support you?</span>
                <Textarea
                  name="support"
                  rows={3}
                  defaultValue="Waiting room company for my follow-up ultrasound, and a calm voice if I feel anxious."
                />
              </label>
              {error ? <p className="text-sm text-danger">{error}</p> : null}
              {submitted ? (
                <p className="rounded border border-hope bg-hope-tint p-4 text-sm text-on-hope">
                  Request sent! We are matching you with a vetted sister companion nearby.
                </p>
              ) : null}
              <Button type="submit">Find a Companion</Button>
            </form>
          </Card>

          <aside className="flex flex-col gap-5 lg:col-span-5">
            <div className="flex flex-col gap-4 rounded-md border border-border bg-surface-soft p-6">
              <div className="flex items-center gap-2 text-primary">
                <IconShield className="h-5 w-5" />
                <h3 className="font-semibold text-text">Available Sister Companion</h3>
              </div>
              <div>
                <p className="text-lg font-semibold">Faith M. · Kilimani, Nairobi</p>
                <p className="text-sm text-text-muted">
                  Endometriosis advocate · 9 appointments accompanied · English & Kiswahili
                </p>
              </div>
              <span className="self-start rounded border border-hope bg-hope-tint px-2.5 py-0.5 text-xs font-semibold text-on-hope">
                ID & Community Verified
              </span>
            </div>
            <Card className="flex flex-col gap-3">
              <h3 className="font-semibold">How Twende Pamoja keeps you safe</h3>
              <ul className="flex flex-col gap-2 text-sm text-text-muted">
                <li>Every companion is identity-verified and trained in supportive listening.</li>
                <li>You meet in the clinic&apos;s public reception area—never at a private home.</li>
                <li>Your trusted contact receives a check-in alert when you arrive and leave.</li>
              </ul>
            </Card>
          </aside>
        </div>

        {requests.length > 0 ? (
          <section>
            <h2 className="font-headline text-xl font-semibold">Open and matched requests</h2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {requests.map((request) => (
                <li key={request.id}>
                  <Card>
                    <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                      {request.status}
                    </p>
                    <h3 className="mt-1 font-semibold">{request.hospital}</h3>
                    <p className="mt-1 text-sm text-text-muted">
                      {new Date(request.windowStart).toLocaleString("en-KE")} · {request.city}
                    </p>
                    <p className="mt-2 text-sm">{request.note}</p>
                    {request.status === "open" ? (
                      <Button
                        variant="secondary"
                        className="mt-4"
                        onClick={() => void offer(request.id)}
                      >
                        Offer to accompany
                      </Button>
                    ) : (
                      <p className="mt-4 text-sm text-hope">Matched · lobby meetup only</p>
                    )}
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
