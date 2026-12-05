"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { IconBack, IconMic, IconNote } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Textarea } from "@/components/ui/input";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { BodyLog } from "@/lib/types";

type SpeechCtor = new () => {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  start: () => void;
  stop: () => void;
};

const locations = ["Lower abdomen", "Pelvis", "Lower back", "Legs / thighs"];
const symptoms = ["Fatigue", "Bloating", "Back pain", "Nausea", "Headache", "Heavy flow"];
const emotions = ["Exhausted but hopeful", "Overwhelmed", "Calm", "Frustrated"];

function speechCtor(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function painMeta(score: number) {
  if (score >= 8) return { label: `${score}/10 · Hard Day`, className: "border-danger bg-danger-tint text-danger" };
  if (score >= 4) {
    return { label: `${score}/10 · Moderate`, className: "border-accent bg-warning-tint text-on-warning" };
  }
  return { label: `${score}/10 · Manageable`, className: "border-hope bg-hope-tint text-on-hope" };
}

export default function CheckInPage() {
  const router = useRouter();
  const { getToken } = useAuth();
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [pain, setPain] = useState(8);
  const [text, setText] = useState("");
  const [selectedLocations, setSelectedLocations] = useState(["Lower abdomen", "Pelvis"]);
  const [selectedSymptoms, setSelectedSymptoms] = useState(["Fatigue", "Bloating", "Back pain"]);
  const [emotion, setEmotion] = useState("Exhausted but hopeful");
  const [sikuNgumu, setSikuNgumu] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const recognition = useRef<InstanceType<SpeechCtor> | null>(null);
  const badge = painMeta(pain);

  function toggleVoice() {
    const Ctor = speechCtor();
    if (!Ctor) {
      setError("Voice is not available in this browser. Type how you feel instead.");
      setMode("text");
      return;
    }
    if (listening) {
      recognition.current?.stop();
      setListening(false);
      return;
    }
    const instance = new Ctor();
    instance.lang = "en-KE";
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
      const transcript = [
        `Pain ${pain}/10.`,
        selectedLocations.length ? `Locations: ${selectedLocations.join(", ")}.` : "",
        selectedSymptoms.length ? `Symptoms: ${selectedSymptoms.join(", ")}.` : "",
        emotion ? `Emotion: ${emotion}.` : "",
        sikuNgumu ? "Siku Ngumu." : "",
        text.trim(),
      ]
        .filter(Boolean)
        .join(" ");
      const log = await api<BodyLog>("/body-logs", {
        token: await getToken(),
        body: { transcript, language: "en-KE" },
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
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              Sema na Mwili
            </span>
            <h1 className="font-headline text-3xl font-semibold lg:text-4xl">
              How is your body feeling today?
            </h1>
            <p className="text-text-muted">
              Speak freely or tap to log—there is no right or wrong way to describe your experience.
            </p>
          </div>
          <Button href="/dashboard" variant="secondary" className="self-start shrink-0">
            <IconBack className="h-5 w-5" />
            Back to Dashboard
          </Button>
        </div>

        <div className="inline-flex self-start rounded border border-border bg-surface-soft p-1">
          <button
            type="button"
            onClick={() => setMode("voice")}
            className={cn(
              "inline-flex items-center gap-2 rounded px-4 py-2 text-sm font-semibold",
              mode === "voice" ? "border border-border bg-surface text-primary" : "text-text-muted",
            )}
          >
            <IconMic className="h-4 w-4" />
            Voice Check-In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("text");
              recognition.current?.stop();
              setListening(false);
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded px-4 py-2 text-sm font-semibold",
              mode === "text" ? "border border-border bg-surface text-primary" : "text-text-muted",
            )}
          >
            <IconNote className="h-4 w-4" />
            Type Instead
          </button>
        </div>

        <Card className="flex flex-col items-center gap-6 p-6 text-center sm:p-8">
          {mode === "voice" ? (
            <>
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={listening ? "Stop listening" : "Start voice check-in"}
                className={cn(
                  "flex h-20 w-20 items-center justify-center rounded-full text-on-primary",
                  listening ? "bg-primary-hover" : "bg-primary hover:bg-primary-hover",
                )}
              >
                <IconMic className="h-8 w-8" />
              </button>
              <div>
                <p className="text-lg font-semibold">
                  {listening ? "Listening... Tap to finish speaking" : "Tap the microphone to start speaking"}
                </p>
                <p className="text-sm text-text-muted">English or Kiswahili welcome · Private to your space</p>
              </div>
            </>
          ) : null}
          <label className="flex w-full flex-col gap-2 text-left">
            <span className="text-sm font-semibold">Your check-in notes</span>
            <Textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={3}
              className="min-h-24"
              placeholder="The cramping in my lower pelvis started around 5am..."
            />
          </label>
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Pain level today</h2>
              <p className="text-sm text-text-muted">
                0 means no pain; 10 means the most severe pain you have experienced.
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded border px-3 py-1 font-mono text-xs font-bold tabular-nums",
                badge.className,
              )}
            >
              {badge.label}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-11">
            {Array.from({ length: 11 }, (_, score) => (
              <button
                key={score}
                type="button"
                onClick={() => setPain(score)}
                className={
                  pain === score
                    ? "rounded border border-primary bg-primary py-2.5 font-mono text-sm font-bold text-on-primary"
                    : "rounded border border-border-strong bg-surface py-2.5 font-mono text-sm hover:bg-surface-soft"
                }
              >
                {score}
              </button>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Where are you feeling it?</h2>
            <div className="flex flex-wrap gap-2.5">
              {locations.map((item) => (
                <Chip
                  key={item}
                  selected={selectedLocations.includes(item)}
                  onClick={() => setSelectedLocations((current) => toggleValue(current, item))}
                >
                  {item}
                </Chip>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-5">
            <h2 className="text-lg font-semibold">Physical symptoms</h2>
            <div className="flex flex-wrap gap-2.5">
              {symptoms.map((item) => (
                <Chip
                  key={item}
                  selected={selectedSymptoms.includes(item)}
                  onClick={() => setSelectedSymptoms((current) => toggleValue(current, item))}
                >
                  {item}
                </Chip>
              ))}
            </div>
          </div>
        </Card>

        <Card className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">How are you holding up emotionally?</h2>
            <div className="flex flex-wrap gap-2.5">
              {emotions.map((item) => (
                <Chip key={item} selected={emotion === item} onClick={() => setEmotion(item)}>
                  {item}
                </Chip>
              ))}
            </div>
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded border border-accent bg-warning-tint p-4">
            <input
              type="checkbox"
              checked={sikuNgumu}
              onChange={(event) => setSikuNgumu(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary"
            />
            <span>
              <span className="block font-semibold text-on-warning">
                Share a Siku Ngumu signal with Dada Circle
              </span>
              <span className="text-sm text-on-warning">
                Let sisters know today is a hard day so they can send anonymous encouragement.
              </span>
            </span>
          </label>
        </Card>

        <form
          onSubmit={submit}
          className="flex flex-col items-stretch justify-end gap-3 pb-8 sm:flex-row sm:items-center"
        >
          {error ? <p className="flex-1 text-sm text-danger">{error}</p> : null}
          <Button href="/dashboard" variant="secondary">
            Cancel
          </Button>
          <Button type="submit" disabled={!text.trim() || saving}>
            {saving ? "Saving..." : "Save Today's Check-In"}
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
