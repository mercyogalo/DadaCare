"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { IconMic } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { BodyLog } from "@/lib/types";

type SpeechCtor = new () => {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  start: () => void;
  stop: () => void;
};

function speechCtor(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

export default function CheckInPage() {
  const router = useRouter();
  const { getToken } = useAuth();
  const [lang, setLang] = useState<"en-KE" | "sw-KE">("en-KE");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const recognition = useRef<InstanceType<SpeechCtor> | null>(null);

  function toggleVoice() {
    const Ctor = speechCtor();
    if (!Ctor) {
      setError("Voice is not available in this browser. Type how you feel instead.");
      return;
    }
    if (listening) {
      recognition.current?.stop();
      setListening(false);
      return;
    }
    const instance = new Ctor();
    instance.lang = lang;
    instance.continuous = true;
    instance.interimResults = true;
    instance.onresult = (event) => {
      let transcript = "";
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += event.results[index]?.[0]?.transcript ?? "";
      }
      setText(transcript);
    };
    recognition.current = instance;
    instance.start();
    setListening(true);
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    recognition.current?.stop();
    setSaving(true);
    try {
      const log = await api<BodyLog>("/body-logs", {
        token: await getToken(),
        body: { transcript: text, language: lang },
      });
      sessionStorage.setItem("dadacare:last-checkin", log.id);
      router.push(`/check-in/result?id=${log.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this check-in.");
      setSaving(false);
    }
  }

  return (
    <AppShell title="Record Check-In">
      <p className="text-xs font-semibold tracking-[0.16em] text-primary">SEMA NA MWILI</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">How is your body feeling today?</h1>
      <p className="mt-2 max-w-2xl text-text-muted">
        Speak or type in English or Kiswahili. There is no wrong way to describe a hard day.
      </p>
      <Card className="mt-8 max-w-2xl bg-surface-soft">
        <div className="flex flex-wrap gap-2">
          {(["en-KE", "sw-KE"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setLang(value)}
              className={
                lang === value
                  ? "rounded-xl bg-surface-tint px-3 py-2 text-sm font-semibold text-primary"
                  : "rounded-xl border border-border px-3 py-2 text-sm"
              }
            >
              {value === "en-KE" ? "English (Kenya)" : "Kiswahili"}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <Button type="button" variant={listening ? "secondary" : "primary"} onClick={toggleVoice}>
            <IconMic className="h-5 w-5" />
            {listening ? "Stop listening" : "Hold space and speak"}
          </Button>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <label className="block text-sm font-medium">
            Or type it here
            <Textarea
              className="mt-1"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Pelvic pain, tired, bloating after lunch..."
            />
          </label>
          <Button type="submit" disabled={!text.trim() || saving}>
            {saving ? "Saving..." : "Save this check-in"}
          </Button>
        </form>
      </Card>
    </AppShell>
  );
}
