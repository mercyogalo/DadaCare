"use client";

import { useAuth } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { ScoreBadge } from "@/components/score-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { BodyLog } from "@/lib/types";

function ResultBody() {
  const params = useSearchParams();
  const { getToken } = useAuth();
  const [log, setLog] = useState<BodyLog | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const id = params.get("id") ?? sessionStorage.getItem("dadacare:last-checkin");
      if (!id) {
        setError("No check-in selected.");
        return;
      }
      try {
        const token = await getToken();
        const latest = await api<BodyLog>(`/body-logs/${id}`, { token });
        setLog(latest);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Could not load that check-in.");
      }
    }
    void load();
  }, [getToken, params]);

  return (
    <AppShell title="Check-In Saved">
      <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Sema na Mwili</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold lg:text-4xl">We heard you.</h1>
      <p className="mt-2 max-w-2xl text-text-muted">
        This is an AI first reading of your words — not a diagnosis. Take it to clinic if it helps
        you be believed.
      </p>
      {error ? <p className="mt-6 text-sm text-danger">{error}</p> : null}
      {log ? (
        <Card className="mt-8 max-w-2xl">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl font-semibold">
              {new Date(log.createdAt).toLocaleDateString("en-KE", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </h2>
            <ScoreBadge score={log.painScore} />
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            {[
              ["Location", log.painLocations.join(", ")],
              ["Physical symptoms", log.physicalSymptoms.join(", ")],
              ["Emotional state", log.emotionalState],
              ["Relief", log.medicationsAndRelief ?? "Not recorded"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-border py-2">
                <dt className="text-text-muted">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 rounded-xl border border-calm bg-calm/10 p-3 text-sm">
            {log.gentleBodyInsight}
          </p>
          {log.painScore >= 8 ? (
            <p className="mt-4 rounded-xl border border-danger bg-danger/10 p-3 text-sm">
              This looks like a Siku Ngumu. You can let Dada Circle know you need short words of
              strength — only if you want to.
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/circle">Share a Siku Ngumu signal</Button>
            <Button href="/dashboard" variant="secondary">
              Back to dashboard
            </Button>
          </div>
        </Card>
      ) : null}
    </AppShell>
  );
}

export default function CheckInResultPage() {
  return (
    <Suspense>
      <ResultBody />
    </Suspense>
  );
}
