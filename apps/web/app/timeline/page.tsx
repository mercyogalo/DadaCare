"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useMemo, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { IconMic } from "@/components/icons";
import { ScoreBadge } from "@/components/score-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterChip } from "@/components/ui/chip";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { BodyLog } from "@/lib/types";

type Filter = "all" | "hard" | "manageable";

function titleFor(log: BodyLog) {
  const parts = [...log.painLocations, ...log.physicalSymptoms].filter(
    (item) => item && item !== "Not specified",
  );
  return parts.slice(0, 3).join(" & ") || "Check-in";
}

function dotClass(score: number) {
  if (score >= 8) return "bg-danger";
  if (score >= 5) return "bg-accent";
  return "bg-hope";
}

export default function TimelinePage() {
  const { getToken } = useAuth();
  const [logs, setLogs] = useState<BodyLog[]>([]);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    async function load() {
      const token = await getToken();
      if (!token) return;
      setLogs(await api<BodyLog[]>("/body-logs", { token }));
    }
    void load();
  }, [getToken]);

  const hardDays = logs.filter((log) => log.painScore >= 8).length;
  const manageable = logs.filter((log) => log.painScore < 5).length;
  const visible = useMemo(() => {
    if (filter === "hard") return logs.filter((log) => log.painScore >= 8);
    if (filter === "manageable") return logs.filter((log) => log.painScore < 5);
    return logs;
  }, [filter, logs]);

  return (
    <AppShell title="Body Timeline">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              Body Timeline
            </span>
            <h1 className="font-headline text-3xl font-semibold lg:text-4xl">Your 6-week journey</h1>
            <p className="text-text-muted">
              Every check-in, clinic visit, and relief note recorded in one private timeline.
            </p>
          </div>
          <Button href="/check-in" className="self-start shrink-0">
            <IconMic className="h-5 w-5" />
            New Check-In
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterChip selected={filter === "all"} onClick={() => setFilter("all")}>
            All Moments ({logs.length})
          </FilterChip>
          <FilterChip selected={filter === "hard"} onClick={() => setFilter("hard")}>
            Hard Days ({hardDays})
          </FilterChip>
          <FilterChip selected={filter === "manageable"} onClick={() => setFilter("manageable")}>
            Manageable ({manageable})
          </FilterChip>
        </div>

        <div className="ml-2 flex flex-col gap-5 border-l border-border pl-6">
          {visible.map((log) => (
            <Card key={log.id} className="relative flex flex-col gap-3">
              <span
                className={cn(
                  "absolute top-6 -left-[31px] h-3 w-3 rounded-full border-2 border-surface",
                  dotClass(log.painScore),
                )}
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm text-text-muted tabular-nums">
                  {new Date(log.createdAt).toLocaleString("en-KE", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <ScoreBadge score={log.painScore} />
              </div>
              <h2 className="text-lg font-semibold">{titleFor(log)}</h2>
              <p className="text-text-muted">
                {log.transcript.length > 220 ? `${log.transcript.slice(0, 220)}…` : log.transcript}
              </p>
            </Card>
          ))}
          {visible.length === 0 ? (
            <p className="text-sm text-text-muted">Check-ins will appear here in order.</p>
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}
