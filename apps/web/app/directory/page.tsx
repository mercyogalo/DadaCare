"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tag } from "@/components/ui/tag";
import { api } from "@/lib/api";
import type { CareResource } from "@/lib/types";

const categories = [
  { id: "all", label: "All" },
  { id: "clinic", label: "Clinic" },
  { id: "advocacy", label: "Advocacy" },
];

export default function DirectoryPage() {
  const { getToken } = useAuth();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("all");
  const [shaOnly, setShaOnly] = useState(false);
  const [results, setResults] = useState<CareResource[]>([]);

  useEffect(() => {
    async function load() {
      const token = await getToken();
      if (!token) return;
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (city) params.set("city", city);
      if (category !== "all") params.set("category", category);
      if (shaOnly) params.set("sha", "true");
      const suffix = params.toString() ? `?${params.toString()}` : "";
      setResults(await api<CareResource[]>(`/directory${suffix}`, { token }));
    }
    void load();
  }, [category, city, getToken, query, shaOnly]);

  const cities = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"];

  return (
    <AppShell title="Care Directory">
      <p className="text-xs font-semibold tracking-[0.16em] text-primary">KENYA CARE DIRECTORY</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">
        Clinics, specialists, and sisters in advocacy.
      </h1>
      <p className="mt-2 max-w-2xl text-text-muted">
        Filter by city, type, and SHA acceptance. Listings are starting points, not endorsements.
      </p>
      <div className="mt-6 grid gap-3 md:grid-cols-4">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name"
          aria-label="Search directory"
        />
        <select
          value={city}
          onChange={(event) => setCity(event.target.value)}
          className="min-h-12 rounded-xl border border-border bg-surface px-4"
          aria-label="City"
        >
          <option value="">All cities</option>
          {cities.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((item) => (
            <button key={item.id} type="button" onClick={() => setCategory(item.id)}>
              <Tag selected={category === item.id}>{item.label}</Tag>
            </button>
          ))}
        </div>
        <label className="flex min-h-12 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={shaOnly}
            onChange={(event) => setShaOnly(event.target.checked)}
          />
          SHA accepted
        </label>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {results.map((item) => (
          <li key={item.id}>
            <Card>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-lg font-semibold">{item.name}</h2>
                  <p className="mt-1 text-sm text-text-muted">
                    {item.category} · {item.city}
                  </p>
                </div>
                {item.acceptsSha ? (
                  <span className="rounded-xl border border-hope bg-hope/10 px-2 py-1 text-xs font-semibold text-hope">
                    SHA
                  </span>
                ) : null}
              </div>
              <p className="mt-3 text-sm">{item.notes}</p>
            </Card>
          </li>
        ))}
      </ul>
      {results.length === 0 ? (
        <p className="mt-8 text-sm text-text-muted">No listings match those filters yet.</p>
      ) : null}
    </AppShell>
  );
}
