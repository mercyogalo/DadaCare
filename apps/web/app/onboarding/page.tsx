"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tag } from "@/components/ui/tag";
import { Wordmark } from "@/components/wordmark";
import { api } from "@/lib/api";
import type { Me } from "@/lib/types";

const cities = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Nyeri"];
const conditions = ["Endometriosis", "PCOS", "Fibroids", "Adenomyosis"];

export default function OnboardingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [selected, setSelected] = useState<string[]>(["Endometriosis"]);
  const [handle, setHandle] = useState("");
  const [city, setCity] = useState("Nairobi");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace("/sign-up");
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    async function load() {
      if (!isSignedIn) return;
      const token = await getToken();
      const me = await api<Me>("/me", { token }).catch(() => null);
      if (me?.onboardedAt) {
        router.replace("/dashboard");
        return;
      }
      if (me && !me.handle.startsWith("pending_")) setHandle(me.handle);
    }
    void load();
  }, [getToken, isSignedIn, router]);

  function toggle(name: string) {
    setSelected((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const token = await getToken();
      await api<Me>("/me", {
        method: "PATCH",
        token,
        body: { handle, city, conditionTags: selected },
      });
      router.push("/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save your profile.");
      setSaving(false);
    }
  }

  return (
    <AuthLayout>
      <Card className="w-full max-w-lg bg-surface-soft">
        <Wordmark />
        <h1 className="mt-6 font-headline text-2xl font-semibold">How should sisters know you?</h1>
        <p className="mt-2 text-sm text-text-muted">
          Pick an anonymous handle and your city. This is what Dada Circle will see — never a legal
          name.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-5">
          <label className="block text-sm font-medium">
            Handle
            <Input
              name="handle"
              className="mt-1"
              value={handle}
              onChange={(event) => setHandle(event.target.value.replace(/^@/, ""))}
              placeholder="amina_nairobi"
              required
            />
          </label>
          <label className="block text-sm font-medium">
            City
            <select
              name="city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="mt-1 min-h-12 w-full rounded-xl border border-border bg-surface px-4"
            >
              {cities.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <div>
            <p className="text-sm font-medium">Condition tags</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {conditions.map((name) => (
                <button key={name} type="button" onClick={() => toggle(name)}>
                  <Tag selected={selected.includes(name)}>{name}</Tag>
                </button>
              ))}
            </div>
          </div>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={saving || !handle.trim()}>
            {saving ? "Saving..." : "Enter DadaCare"}
          </Button>
        </form>
      </Card>
    </AuthLayout>
  );
}
