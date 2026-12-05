"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { NotificationBell } from "@/components/circle-alerts";
import {
  IconBook,
  IconCircle,
  IconEq,
  IconFile,
  IconHandshake,
  IconHospital,
  IconMic,
  IconSpark,
} from "@/components/icons";
import { PainChart } from "@/components/pain-chart";
import { ScoreBadge } from "@/components/score-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useMe } from "@/hooks/use-me";
import { api } from "@/lib/api";
import { clerkDisplayName } from "@/lib/profile";
import type { BodyLog, CircleGroup } from "@/lib/types";

const actions = [
  { href: "/kuelewa", icon: IconBook, title: "Ask Kuelewa", body: "Understand your symptoms." },
  {
    href: "/share",
    icon: IconFile,
    title: "Share with Doctor",
    body: "Prepare your health summary.",
  },
  {
    href: "/circle",
    icon: IconCircle,
    title: "Join Dada Circle",
    body: "Connect with your sisters.",
  },
  {
    href: "/directory",
    icon: IconHospital,
    title: "Find Care",
    body: "Explore healthcare resources.",
  },
];

type Stats = {
  checkInsThisMonth: number;
  averagePain: number;
  hardDays: number;
  mostFrequentSymptom: string;
  series: { day: string; pain: number; createdAt: string }[];
};

export default function DashboardPage() {
  const { user } = useUser();
  const { me, getToken } = useMe();
  const [logs, setLogs] = useState<BodyLog[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [room, setRoom] = useState<CircleGroup | null>(null);
  const [today, setToday] = useState("");
  const greetingName = clerkDisplayName(user, me?.handle ?? "dada");
  const latest = logs[0];

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-KE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    );
  }, []);

  useEffect(() => {
    async function load() {
      const token = await getToken();
      if (!token) return;
      const [bodyLogs, bodyStats, circle] = await Promise.all([
        api<BodyLog[]>("/body-logs", { token }),
        api<Stats>("/body-logs/stats", { token }),
        api<CircleGroup>("/circle/room", { token }).catch(() => null),
      ]);
      setLogs(bodyLogs);
      setStats(bodyStats);
      setRoom(circle);
    }
    void load();
  }, [getToken]);

  const cards = [
    {
      label: "Check-ins this month",
      value: String(stats?.checkInsThisMonth ?? 0),
      note: "Your experiences matter.",
    },
    {
      label: "Average pain level",
      value: stats ? `${stats.averagePain}/10` : "—",
      note: "Based on your recent check-ins.",
    },
    {
      label: "Hard days",
      value: `${stats?.hardDays ?? 0} days`,
      note: "Days with pain levels of 8 or higher.",
    },
    {
      label: "Most frequent symptom",
      value: stats?.mostFrequentSymptom ?? "Not enough data yet",
      note: "Based on your recorded experiences.",
    },
  ];

  return (
    <AppShell title="Dashboard" greeting={`Habari, ${greetingName}.`}>
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-3xl font-semibold lg:text-4xl">Habari, {greetingName}.</h1>
          <p className="text-lg text-text-muted">Whatever today looks like, we&apos;re here with you.</p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-center">
          <span className="rounded border border-border bg-surface-soft px-3 py-1.5 font-mono text-sm text-text-muted tabular-nums">
            {today}
          </span>
          <NotificationBell />
        </div>
      </section>

      <Card className="grid gap-0 overflow-hidden rounded-lg p-0 md:grid-cols-12">
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 md:col-span-8">
          <h2 className="font-headline text-2xl font-semibold">How is your body feeling today?</h2>
          <p className="max-w-prose text-sm text-text-muted">
            Take a moment to check in. Every little detail helps you understand your journey.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button href="/check-in" icon={<IconMic className="h-5 w-5" />}>
              Record Check-In
            </Button>
            <Link href="/check-in" className="py-2 text-sm font-semibold text-primary hover:underline">
              Prefer to type instead?
            </Link>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center gap-2 border-t border-border bg-surface-soft p-6 text-center md:col-span-4 md:border-t-0 md:border-l">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-surface text-primary">
            <IconEq className="h-7 w-7" />
          </span>
          <span className="font-semibold">Sema na Mwili</span>
          <span className="text-sm text-text-muted">Voice or text · 60 seconds</span>
        </div>
      </Card>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Health overview">
        {cards.map((stat) => (
          <Card key={stat.label}>
            <p className="text-sm text-text-muted">{stat.label}</p>
            <p className="mt-3 font-headline text-2xl font-semibold">{stat.value}</p>
            <p className="mt-1 text-sm text-text-muted">{stat.note}</p>
          </Card>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <PainChart series={stats?.series} />
          <div className="mt-4 flex justify-end border-t border-border pt-3">
            <Link href="/timeline" className="text-sm font-semibold text-primary">
              View Full Timeline
            </Link>
          </div>
        </Card>
        <Card className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl font-semibold">Your latest check-in</h2>
            {latest ? <ScoreBadge score={latest.painScore} showLabel={false} /> : null}
          </div>
          {latest ? (
            <>
              <dl className="mt-4 space-y-2 text-sm">
                {[
                  ["Location", latest.painLocations.join(", ")],
                  ["Physical symptoms", latest.physicalSymptoms.join(", ")],
                  ["Emotional state", latest.emotionalState],
                  ["Relief", latest.medicationsAndRelief ?? "Not recorded"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 border-b border-border py-2">
                    <dt className="text-text-muted">{label}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-calm bg-calm/10 p-3">
                <IconSpark className="mt-0.5 h-4 w-4 shrink-0 text-calm" />
                <p className="text-sm">{latest.gentleBodyInsight}</p>
              </div>
              <Button href={`/check-in/result?id=${latest.id}`} variant="secondary" className="mt-4 w-full">
                View Check-In
              </Button>
            </>
          ) : (
            <p className="mt-4 text-sm text-text-muted">
              No check-ins yet. Record how your body feels today.
            </p>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl font-semibold">Your recent moments</h2>
            <Link href="/timeline" className="text-sm font-semibold text-primary">
              View All Check-Ins
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border">
            {logs.slice(0, 5).map((log) => (
              <li key={log.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <span className="font-mono text-sm text-text-muted">
                    {new Date(log.createdAt).toLocaleDateString("en-KE", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </span>
                  <p className="truncate text-sm">{log.physicalSymptoms.join(", ")}</p>
                </div>
                <ScoreBadge score={log.painScore} />
              </li>
            ))}
          </ul>
          {logs.length === 0 ? (
            <p className="mt-4 text-sm text-text-muted">Your timeline will fill as you check in.</p>
          ) : null}
        </Card>
        <div className="lg:col-span-5">
          <h2 className="font-headline text-xl font-semibold">What would you like to do?</h2>
          <div className="mt-4 grid gap-3">
            {actions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-4 rounded-md border border-border bg-surface p-4 hover:bg-surface-soft"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded border border-border bg-surface-soft text-primary">
                  <action.icon className="h-5 w-5" />
                </span>
                <span>
                  <p className="font-semibold">{action.title}</p>
                  <p className="text-sm text-text-muted">{action.body}</p>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-xl font-semibold">Your sisters are here.</h2>
          <Link href="/circle" className="text-sm font-semibold text-primary">
            Explore Dada Circle
          </Link>
        </div>
        <div className="mt-4">
          <Card className="flex h-full flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold">
                  {room?.lastMessage?.handle
                    ? room.lastMessage.handle.replace(/^@/, "")
                    : "Dada Circle"}
                </span>
                {room?.lastMessage ? (
                  <span className="font-mono text-sm text-text-muted">
                    {new Date(room.lastMessage.createdAt).toLocaleTimeString("en-KE", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                ) : null}
              </div>
              <p>
                {room?.lastMessage?.body
                  ? `“${room.lastMessage.body}”`
                  : "No messages yet. Open the chat and say hello to your sisters."}
              </p>
            </div>
            <footer className="flex items-center gap-5 border-t border-border pt-3">
              <Link href="/circle" className="text-sm font-semibold text-primary hover:underline">
                Open chat
              </Link>
            </footer>
          </Card>
        </div>
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between lg:col-span-7">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded border border-border bg-surface-soft text-primary">
              <IconHandshake className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-semibold">Need someone beside you?</h2>
              <p className="text-sm text-text-muted">
                Find a sister who can accompany you to your next clinic appointment.
              </p>
            </div>
          </div>
          <Button href="/companion" className="shrink-0">
            Find a Companion
          </Button>
        </Card>
        <Card className="lg:col-span-5">
          <h2 className="font-semibold">Small steps are still progress.</h2>
          <p className="mt-1 text-sm text-text-muted">
            Every time you check in, you are learning to listen to your body. We are proud of you.
          </p>
        </Card>
      </div>
    </AppShell>
  );
}
