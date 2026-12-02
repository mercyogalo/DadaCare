"use client";

import { useAuth } from "@clerk/nextjs";
import { useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { IconSpark } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

type Answer = {
  question: string;
  explanation: string;
  comfort: string[];
  questions: string[];
};

export default function KuelewaPage() {
  const { getToken } = useAuth();
  const [question, setQuestion] = useState("What does dysmenorrhea mean?");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);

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
      <p className="text-xs font-semibold tracking-[0.16em] text-primary">KUELEWA</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">Ask in the language you use.</h1>
      <p className="mt-2 max-w-2xl text-text-muted">
        Kuelewa explains medical words and symptoms in plain language. It never diagnoses, never
        prescribes, and never replaces a clinician.
      </p>
      <form className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row" onSubmit={submit}>
        <Input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="What does dysmenorrhea mean?"
          aria-label="Ask Kuelewa"
        />
        <Button type="submit" className="shrink-0" disabled={asking || !question.trim()}>
          {asking ? "Asking..." : "Ask"}
        </Button>
      </form>
      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      {answer ? (
        <Card className="mt-6 max-w-2xl">
          <div className="flex items-start gap-3">
            <IconSpark className="mt-1 h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-primary">{answer.question}</p>
              <p className="mt-3 text-sm">{answer.explanation}</p>
            </div>
          </div>
          <h2 className="mt-6 font-headline text-lg font-semibold">Comfort that is already yours</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-text-muted">
            {answer.comfort.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h2 className="mt-6 font-headline text-lg font-semibold">Questions to take to clinic</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-text-muted">
            {answer.questions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      ) : (
        <Card className="mt-6 max-w-2xl bg-surface-soft">
          <p className="text-sm text-text-muted">
            Try asking about a term from a scan report, a flare pattern, or what to say in a short
            clinic visit.
          </p>
        </Card>
      )}
    </AppShell>
  );
}
