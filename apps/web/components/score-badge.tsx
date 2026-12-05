import { cn } from "@/lib/cn";

export function painLabel(score: number) {
  if (score >= 8) return "Hard Day";
  if (score >= 5) return "Moderate";
  return "Manageable";
}

export function ScoreBadge({ score, showLabel = true }: { score: number; showLabel?: boolean }) {
  const tone =
    score >= 8
      ? "border-danger bg-danger-tint text-danger"
      : score >= 5
        ? "border-accent bg-warning-tint text-on-warning"
        : "border-hope bg-hope-tint text-on-hope";

  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center rounded border px-2.5 text-xs font-semibold tabular-nums",
        tone,
      )}
    >
      {showLabel ? `${painLabel(score)} · ${score}/10` : `${score}/10`}
    </span>
  );
}
