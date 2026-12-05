import { PrintButton } from "@/components/print-button";
import { Card } from "@/components/ui/card";
import { Wordmark } from "@/components/wordmark";
import { getApiBaseUrl } from "@/lib/api";

type Pass = {
  shareToken: string;
  expiresAt: string;
  averagePain?: number;
  checkIns?: number;
  hardDays?: number;
  symptoms?: string[];
  clinicQuestion?: string;
};

async function loadPass(token: string): Promise<Pass | null> {
  const response = await fetch(`${getApiBaseUrl()}/public/share/${token}`, { cache: "no-store" });
  if (!response.ok) return null;
  return (await response.json()) as Pass;
}

export default async function PublicSharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const pass = await loadPass(token);

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="no-print flex items-center justify-between">
          <Wordmark />
          {pass ? <PrintButton /> : null}
        </div>
        {pass ? (
          <Card className="mt-8">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary">DOCTOR SHARE PASS</p>
            <h1 className="mt-2 font-headline text-3xl font-semibold">Clinical summary</h1>
            <p className="mt-2 text-sm text-text-muted">
              Shared by a DadaCare member. Expires{" "}
              {new Date(pass.expiresAt).toLocaleDateString("en-KE")}. This is a patient-authored
              record, not a diagnosis.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-surface-soft p-4">
                <p className="text-xs text-text-muted">Average pain</p>
                <p className="mt-1 font-headline text-2xl font-semibold text-primary">
                  {pass.averagePain ?? 0}/10
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-soft p-4">
                <p className="text-xs text-text-muted">Check-ins</p>
                <p className="mt-1 font-headline text-2xl font-semibold">{pass.checkIns ?? 0}</p>
              </div>
              <div className="rounded-xl border border-border bg-surface-soft p-4">
                <p className="text-xs text-text-muted">Hard days</p>
                <p className="mt-1 font-headline text-2xl font-semibold">{pass.hardDays ?? 0}</p>
              </div>
            </div>
            <h2 className="mt-6 font-headline text-lg font-semibold">Top recorded symptoms</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {(pass.symptoms ?? []).map((symptom) => (
                <span
                  key={symptom}
                  className="rounded-xl border border-border bg-surface-soft px-3 py-1 text-sm"
                >
                  {symptom}
                </span>
              ))}
            </div>
            {pass.clinicQuestion ? (
              <div className="mt-6 rounded-xl border border-calm bg-calm/10 p-4">
                <p className="text-sm font-semibold">Question prepared for clinic</p>
                <p className="mt-1 text-sm">{pass.clinicQuestion}</p>
              </div>
            ) : null}
          </Card>
        ) : (
          <Card className="mt-8">
            <h1 className="font-headline text-2xl font-semibold">This pass is not available</h1>
            <p className="mt-2 text-sm text-text-muted">
              The link may have expired or been revoked. Ask the patient to generate a new Doctor
              Share Pass.
            </p>
          </Card>
        )}
      </div>
    </main>
  );
}
