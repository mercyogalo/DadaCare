"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { PainChart } from "@/components/pain-chart";
import { ScoreBadge } from "@/components/score-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { BodyLog } from "@/lib/types";

export default function TimelinePage() {
  const { getToken } = useAuth();
  const [logs, setLogs] = useState<BodyLog[]>([]);

  useEffect(() => {
    async function load() {
      const token = await getToken();
      if (!token) return;
      setLogs(await api<BodyLog[]>("/body-logs", { token }));
    }
    void load();
  }, [getToken]);

  return (
    <AppShell title="Body Timeline">
      <p className="text-xs font-semibold tracking-[0.16em] text-primary">YOUR BODY LOG</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">A record you can take with you.</h1>
      <p className="mt-2 max-w-2xl text-text-muted">
        Pain scores, symptoms, and relief notes in the order they happened. Use this before a clinic
        visit or when you generate a Doctor Share Pass.
      </p>
      <Card className="mt-8">
        <PainChart
          series={logs
            .slice()
            .reverse()
            .map((log) => ({
              day: new Date(log.createdAt).toLocaleDateString("en-KE", {
                day: "2-digit",
                month: "short",
              }),
              pain: log.painScore,
              createdAt: log.createdAt,
            }))}
        />
      </Card>
      <Card className="mt-6">
        <h2 className="font-headline text-xl font-semibold">Chronological feed</h2>
        <ol className="mt-4 space-y-4">
          {logs.map((log) => (
            <li key={log.id} className="flex gap-4 border-b border-border pb-4 last:border-0">
              <span className="w-16 shrink-0 font-mono text-sm text-text-muted">
                {new Date(log.createdAt).toLocaleDateString("en-KE", {
                  day: "2-digit",
                  month: "short",
                })}
              </span>
              <div className="flex-1">
                <p>{log.physicalSymptoms.join(", ")}</p>
                <div className="mt-2">
                  <ScoreBadge score={log.painScore} />
                </div>
              </div>
            </li>
          ))}
        </ol>
        {logs.length === 0 ? (
          <p className="mt-4 text-sm text-text-muted">Check-ins will appear here in order.</p>
        ) : null}
      </Card>
      <div className="mt-6">
        <Button href="/share">Create a Doctor Share Pass</Button>
      </div>
    </AppShell>
  );
}
