"use client";

import { useState } from "react";

type Point = { day: string; pain: number; createdAt?: string };

export function PainChart({ series }: { series?: Point[] }) {
  const [range, setRange] = useState<"30" | "90">("30");
  const cutoff = Date.now() - (range === "30" ? 30 : 90) * 24 * 60 * 60 * 1000;
  const data = (series ?? []).filter((point) => {
    if (!point.createdAt) return true;
    return new Date(point.createdAt).getTime() >= cutoff;
  });
  const empty = data.length === 0;
  const width = 600;
  const height = 220;
  const padX = 40;
  const padY = 20;
  const chartW = width - padX - 20;
  const chartH = height - padY - 30;
  const points = (empty ? [{ day: "Today", pain: 0 }] : data).map((point, index, list) => {
    const x = padX + (index / Math.max(list.length - 1, 1)) * chartW;
    const y = padY + ((10 - point.pain) / 10) * chartH;
    return { ...point, x, y };
  });
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${line} ${points.at(-1)?.x},${padY + chartH} ${padX},${padY + chartH}`;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-headline text-xl font-semibold">Your body&apos;s journey</h2>
          <p className="text-sm text-text-muted">
            Every check-in helps you recognise patterns over time.
          </p>
        </div>
        <div className="inline-flex self-start rounded border border-border bg-surface-soft p-1">
          {(["30", "90"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRange(value)}
              className={
                range === value
                  ? "rounded-lg bg-surface px-3 py-1 text-sm font-semibold text-primary"
                  : "rounded-lg px-3 py-1 text-sm text-text-muted"
              }
            >
              {value} days
            </button>
          ))}
        </div>
      </div>
      {empty ? (
        <p className="mt-8 rounded-lg border border-dashed border-border bg-surface-soft px-4 py-10 text-center text-sm text-text-muted">
          Your pain chart will fill in after you record check-ins. Nothing here is sample data.
        </p>
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="mt-4 h-52 w-full"
          role="img"
          aria-label={`Pain level from 0 to 10 over ${range} days`}
        >
          {[0, 3, 5, 8, 10].map((tick) => {
            const y = padY + ((10 - tick) / 10) * chartH;
            return (
              <g key={tick}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - 20}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                />
                <text x="10" y={y + 4} fill="var(--text-muted)" fontSize="11">
                  {tick}
                </text>
              </g>
            );
          })}
          <polygon points={area} fill="var(--surface-soft)" />
          <polyline
            points={line}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {points.map((point) => (
            <circle key={`${point.day}-${point.x}`} cx={point.x} cy={point.y} r="3.5" fill="var(--primary)" />
          ))}
          {points.map((point, index) =>
            index === 0 || index === points.length - 1 || index === Math.floor(points.length / 2) ? (
              <text
                key={`${point.day}-label-${point.x}`}
                x={point.x}
                y={height - 4}
                fill="var(--text-muted)"
                fontSize="11"
                textAnchor="middle"
              >
                {point.day}
              </text>
            ) : null,
          )}
        </svg>
      )}
    </div>
  );
}
