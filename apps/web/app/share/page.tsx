"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { useEffect, useMemo, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { IconBack, IconLink, IconLock } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import { clerkDisplayName } from "@/lib/profile";
import type { Me, ShareReport } from "@/lib/types";

const sections = [
  {
    id: "pain",
    label: "6-week pain overview",
    hint: "Check-ins, average pain, and hard days",
  },
  {
    id: "symptoms",
    label: "Recurring symptom frequency",
    hint: "Pelvic pain, fatigue, bloating, lower back ache",
  },
  {
    id: "questions",
    label: "Questions for my appointment",
    hint: "Prepared questions from Kuelewa",
  },
  {
    id: "emotions",
    label: "Emotional state notes",
    hint: "Optional — hidden by default for your privacy",
  },
];

type Stats = {
  checkInsThisMonth: number;
  averagePain: number;
  hardDays: number;
  mostFrequentSymptom: string;
  topSymptoms?: { label: string; days: number }[];
  recentEmotions?: string[];
};

export default function SharePage() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const [selected, setSelected] = useState(["pain", "symptoms", "questions"]);
  const [report, setReport] = useState<ShareReport | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const href = report ? `/share/${report.shareToken}` : "";
  const displayName = clerkDisplayName(user, me?.handle ?? "sister");
  const previewSymptoms = useMemo(() => {
    const items = stats?.topSymptoms ?? [];
    const max = Math.max(...items.map((item) => item.days), 1);
    return items.map((item) => ({
      ...item,
      width: `${Math.round((item.days / max) * 100)}%`,
    }));
  }, [stats]);
  const questions = useMemo(() => {
    const top = stats?.mostFrequentSymptom;
    if (!top || top === "Not enough data yet") return [];
    return [
      `Could my recurring ${top.toLowerCase()} be pointing to a pattern we should investigate?`,
      "Are there additional pain management options for my highest-pain days?",
      "What diagnostic follow-up do you recommend based on this 6-week record?",
    ];
  }, [stats]);

  useEffect(() => {
    async function load() {
      const token = await getToken();
      if (!token) return;
      const [profile, bodyStats] = await Promise.all([
        api<Me>("/me", { token }).catch(() => null),
        api<Stats>("/body-logs/stats", { token }).catch(() => null),
      ]);
      setMe(profile);
      setStats(bodyStats);
    }
    void load();
  }, [getToken]);

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function create() {
    setError("");
    try {
      const created = await api<ShareReport>("/share-reports", {
        token: await getToken(),
        body: { includeSections: selected },
      });
      setReport(created);
      const url = `${window.location.origin}/share/${created.shareToken}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create a share pass.");
    }
  }

  return (
    <AppShell title="Doctor Share Pass">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              Doctor Share Pass
            </span>
            <h1 className="font-headline text-3xl font-semibold lg:text-4xl">
              Your story in your hands.
            </h1>
            <p className="max-w-2xl text-text-muted">
              Organise your 6-week symptom history into a clear summary for your appointment. You
              control what you share.
            </p>
          </div>
          <Button href="/dashboard" variant="secondary" className="self-start shrink-0">
            <IconBack className="h-5 w-5" />
            Back to Dashboard
          </Button>
        </div>

        <div className="flex items-center gap-3 rounded-md border border-hope bg-hope-tint p-4">
          <IconLock className="h-5 w-5 shrink-0 text-hope" />
          <p className="text-sm text-on-hope">
            Private by default. Nothing is shared with any clinic unless you choose to show this
            summary or send a temporary link.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <section className="flex flex-col gap-6 lg:col-span-5">
            <Card className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold">What to include</h2>
              {sections.map((section) => (
                <label key={section.id} className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selected.includes(section.id)}
                    onChange={() => toggle(section.id)}
                    className="mt-1 h-4 w-4 accent-primary"
                  />
                  <span>
                    <span className="block text-sm font-semibold">{section.label}</span>
                    <span className="text-sm text-text-muted">{section.hint}</span>
                  </span>
                </label>
              ))}
            </Card>

            <Card className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold">Share your pass</h2>
              <p className="text-sm text-text-muted">
                Generate a read-only link that expires automatically, or copy it for your trusted
                contact.
              </p>
              <Button onClick={() => void create()} disabled={selected.length === 0}>
                <IconLink className="h-5 w-5" />
                {copied ? "Link copied" : "Copy Shareable Link"}
              </Button>
              {href ? (
                <Button href={href} variant="secondary">
                  Open public pass
                </Button>
              ) : null}
              {error ? <p className="text-sm text-danger">{error}</p> : null}
            </Card>
          </section>

          <section className="flex flex-col gap-6 rounded-lg border border-border-strong bg-surface p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-col justify-between gap-2 border-b border-border pb-5 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                  DadaCare Health Summary
                </span>
                <h2 className="mt-1 font-headline text-xl font-semibold">
                  {displayName}
                  {me?.city ? ` · ${me.city}` : ""}
                </h2>
              </div>
              <span className="font-mono text-sm text-text-muted tabular-nums">
                Last 6 weeks
              </span>
            </div>

            {selected.includes("pain") ? (
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded border border-border bg-surface-soft p-4">
                  <span className="text-sm text-text-muted">Check-ins</span>
                  <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                    {stats?.checkInsThisMonth ?? 0}
                  </p>
                </div>
                <div className="rounded border border-border bg-surface-soft p-4">
                  <span className="text-sm text-text-muted">Average pain</span>
                  <p className="mt-1 font-mono text-2xl font-bold text-primary tabular-nums">
                    {stats?.averagePain ?? 0}/10
                  </p>
                </div>
                <div className="rounded border border-border bg-surface-soft p-4">
                  <span className="text-sm text-text-muted">Hard days (≥8)</span>
                  <p className="mt-1 font-mono text-2xl font-bold text-danger tabular-nums">
                    {stats?.hardDays ?? 0} days
                  </p>
                </div>
              </div>
            ) : null}

            {selected.includes("symptoms") ? (
              <div className="flex flex-col gap-3">
                <h3 className="font-semibold">Top Recorded Symptoms</h3>
                {previewSymptoms.length ? (
                  <div className="flex flex-col gap-2.5">
                    {previewSymptoms.map((item) => (
                      <div key={item.label} className="flex flex-col gap-1">
                        <div className="flex justify-between text-sm">
                          <span>{item.label}</span>
                          <span className="font-mono text-text-muted tabular-nums">{item.days} days</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-soft">
                          <div className="h-full rounded-full bg-primary" style={{ width: item.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-text-muted">
                    Symptom patterns will appear here after you record check-ins.
                  </p>
                )}
              </div>
            ) : null}

            {selected.includes("emotions") ? (
              <div className="rounded border border-border bg-surface-soft p-4">
                <span className="text-sm font-semibold">Emotional Context</span>
                <p className="mt-1 text-sm text-text-muted">
                  {stats?.recentEmotions?.length
                    ? `Recently recorded: ${stats.recentEmotions.join(", ")}.`
                    : "Emotional notes will appear here after you record check-ins."}
                </p>
              </div>
            ) : null}

            {selected.includes("questions") ? (
              <div className={cn("flex flex-col gap-2 rounded border border-calm bg-calm-tint p-4")}>
                <h3 className="font-semibold">Questions for My Appointment</h3>
                {questions.length ? (
                  <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
                    {questions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-text-muted">
                    Questions will be prepared from your check-in patterns.
                  </p>
                )}
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
