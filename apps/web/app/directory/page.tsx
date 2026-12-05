"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { FilterChip } from "@/components/ui/chip";
import { api } from "@/lib/api";
import type { CareResource } from "@/lib/types";

const cities = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"];

export default function DirectoryPage() {
  const { getToken } = useAuth();
  const [city, setCity] = useState("Nairobi");
  const [results, setResults] = useState<CareResource[]>([]);

  useEffect(() => {
    async function load() {
      const token = await getToken();
      if (!token) return;
      const params = new URLSearchParams();
      if (city) params.set("city", city);
      const suffix = params.toString() ? `?${params.toString()}` : "";
      setResults(await api<CareResource[]>(`/directory${suffix}`, { token }));
    }
    void load();
  }, [city, getToken]);

  return (
    <AppShell title="Care Directory">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Kenya care directory
          </span>
          <h1 className="font-headline text-3xl font-semibold lg:text-4xl">
            Women-friendly care near you.
          </h1>
          <p className="max-w-prose text-lg text-text-muted">
            Clinics and specialists across Kenya recommended by sisters for attentive listening and
            chronic pelvic pain care.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {cities.map((name) => (
            <FilterChip key={name} selected={city === name} onClick={() => setCity(name)}>
              {name}
            </FilterChip>
          ))}
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          {results.map((item) => (
            <Card key={item.id} className="flex h-full flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  {item.acceptsSha ? (
                    <span className="rounded border border-hope bg-hope-tint px-2.5 py-0.5 text-xs font-semibold text-on-hope">
                      SHA / NHIF Accepted
                    </span>
                  ) : (
                    <span className="rounded border border-calm bg-calm-tint px-2.5 py-0.5 text-xs font-semibold">
                      Sister Reviewed
                    </span>
                  )}
                  <span className="font-mono text-sm text-text-muted">{item.city}</span>
                </div>
                <h2 className="text-lg font-semibold">{item.name}</h2>
                <p className="text-text-muted">{item.notes}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Link href="/share" className="text-sm font-semibold text-primary hover:underline">
                  Prepare Share Pass
                </Link>
                <Link href="/companion" className="text-sm font-semibold hover:underline">
                  Request Companion
                </Link>
              </div>
            </Card>
          ))}
        </div>
        {results.length === 0 ? (
          <p className="text-sm text-text-muted">No listings match those filters yet.</p>
        ) : null}
      </div>
    </AppShell>
  );
}
