"use client";

import { useAuth } from "@clerk/nextjs";
import { useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { ShareReport } from "@/lib/types";

const sections = [
  { id: "pain", label: "Pain scores and hard days" },
  { id: "symptoms", label: "Symptom list" },
  { id: "relief", label: "What has helped" },
  { id: "questions", label: "Questions for the clinician" },
];

export default function SharePage() {
  const { getToken } = useAuth();
  const [selected, setSelected] = useState(sections.map((section) => section.id));
  const [report, setReport] = useState<ShareReport | null>(null);
  const [error, setError] = useState("");
  const href = report ? `/share/${report.shareToken}` : "";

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
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create a share pass.");
    }
  }

  return (
    <AppShell title="Doctor Share Pass">
      <p className="text-xs font-semibold tracking-[0.16em] text-primary">
        YOU CONTROL WHAT YOU SHARE
      </p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">
        Walk in with your story in your hands.
      </h1>
      <p className="mt-2 max-w-2xl text-text-muted">
        Choose what a clinician can see. The public link expires, and you can revoke it any time.
        They do not need a DadaCare account.
      </p>
      <Card className="mt-8 max-w-xl">
        <p className="text-sm font-semibold">Include in this pass</p>
        <ul className="mt-3 space-y-2">
          {sections.map((section) => (
            <li key={section.id}>
              <label className="flex min-h-12 items-center gap-3 rounded-xl px-2 hover:bg-surface-soft">
                <input
                  type="checkbox"
                  checked={selected.includes(section.id)}
                  onChange={() => toggle(section.id)}
                />
                {section.label}
              </label>
            </li>
          ))}
        </ul>
        <Button className="mt-4" onClick={() => void create()} disabled={selected.length === 0}>
          Generate share link
        </Button>
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        {report ? (
          <div className="mt-4 rounded-xl border border-hope bg-hope/10 p-4 text-sm">
            <p className="font-semibold">
              Link ready · expires {new Date(report.expiresAt).toLocaleDateString("en-KE")}
            </p>
            <p className="mt-1 break-all text-text-muted">{href}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button href={href} variant="secondary">
                Open public pass
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigator.clipboard.writeText(`${window.location.origin}${href}`)}
              >
                Copy link
              </Button>
            </div>
          </div>
        ) : null}
      </Card>
    </AppShell>
  );
}
