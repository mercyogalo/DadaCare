"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { IconSpark } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterChip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

type Answer = {
  question: string;
  explanation: string;
  comfort: string[];
  questions: string[];
};

const topics = ["All Topics", "Endometriosis", "PCOS", "Fibroids", "Adenomyosis"] as const;

const guides = [
  {
    topic: "Endometriosis",
    title: "Why pelvic pain and fatigue appear together",
    body: "Chronic inflammation takes real energy from your body. Feeling exhausted after a flare is a physical response, not laziness.",
    minutes: 4,
    href: "/share",
    action: "Add questions to Share Pass",
  },
  {
    topic: "Appointment Prep",
    title: "How to describe pain so you are heard",
    body: "Clinicians respond clearly to impact: share what pain stops you from doing (walking, sleeping, working) alongside your 0–10 score.",
    minutes: 3,
    href: "/share",
    action: "Open Doctor Share Pass",
  },
  {
    topic: "Fibroids & Adenomyosis",
    title: "Understanding heavy bleeding and iron levels",
    body: "Heavy cycles can quietly lower iron stores, worsening dizziness and fatigue. Learn which simple blood test to request at your clinic.",
    minutes: 5,
    href: "/directory",
    action: "Find a clinic in Kenya",
  },
  {
    topic: "PCOS",
    title: "Irregular cycles and hormonal balance",
    body: "A gentle guide to tracking cycle length, skin changes, and energy shifts without overwhelming yourself with daily charts.",
    minutes: 4,
    href: "/check-in",
    action: "Log a check-in",
  },
];

export default function KuelewaPage() {
  const { getToken } = useAuth();
  const [question, setQuestion] = useState("");
  const [topic, setTopic] = useState<(typeof topics)[number]>("All Topics");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);

  const visible =
    topic === "All Topics"
      ? guides
      : guides.filter((guide) => guide.topic.toLowerCase().includes(topic.toLowerCase()));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setAsking(true);
    setError("");
    try {
      const payload = await api<Answer>("/kuelewa", {
        token: await getToken(),
        body: { question },
      });
      setAnswer(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kuelewa could not answer just now.");
    } finally {
      setAsking(false);
    }
  }

  return (
    <AppShell title="Kuelewa Guide">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Kuelewa Guide
          </span>
          <h1 className="font-headline text-3xl font-semibold lg:text-4xl">
            Understand what your body is telling you.
          </h1>
          <p className="max-w-prose text-lg text-text-muted">
            Plain-language explanations and thoughtful questions to bring to your doctor—built with
            women&apos;s health specialists.
          </p>
        </div>

        <section className="flex flex-col gap-4 rounded-lg border border-border bg-surface-soft p-6">
          <label htmlFor="kuelewa-ask" className="font-semibold">
            Ask Kuelewa a question
          </label>
          <form className="flex flex-col gap-3 sm:flex-row" onSubmit={submit}>
            <Input
              id="kuelewa-ask"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="e.g. Why does my pelvic pain worsen before my period?"
            />
            <Button type="submit" className="shrink-0" disabled={asking || !question.trim()}>
              {asking ? "Asking..." : "Ask Kuelewa"}
            </Button>
          </form>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          {answer ? (
            <div className="flex items-start gap-3 rounded border border-calm bg-calm-tint p-4">
              <IconSpark className="mt-0.5 h-5 w-5 shrink-0 text-calm" />
              <div>
                <p className="text-sm font-semibold text-primary">{answer.question}</p>
                <p className="mt-2 text-sm">{answer.explanation}</p>
              </div>
            </div>
          ) : null}
        </section>

        <div className="flex flex-wrap gap-2">
          {topics.map((item) => (
            <FilterChip key={item} selected={topic === item} onClick={() => setTopic(item)}>
              {item}
            </FilterChip>
          ))}
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          {visible.map((guide) => (
            <Card key={guide.title} className="flex h-full flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <span className="self-start rounded border border-calm bg-calm-tint px-2.5 py-0.5 text-xs font-semibold uppercase">
                  {guide.topic}
                </span>
                <h2 className="font-headline text-xl font-semibold">{guide.title}</h2>
                <p className="text-text-muted">{guide.body}</p>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm text-text-muted">{guide.minutes} min read</span>
                <Link href={guide.href} className="text-sm font-semibold text-primary hover:underline">
                  {guide.action}
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
