import Link from "next/link";

import { Wordmark } from "@/components/wordmark";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-surface-soft">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3 md:px-8">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-sm text-sm text-text-muted">
            An AI-powered reproductive health companion and sisterhood space for Kenyan women living
            with endometriosis, PCOS, fibroids, and adenomyosis.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Platform</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-text-muted">
            <a href="#mission">Our Mission</a>
            <a href="#how">How It Works</a>
            <Link href="/circle">Dada Circle</Link>
            <a href="#share-pass">Find Care</a>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">Trust</p>
          <p className="mt-3 text-sm text-text-muted">
            Built with women, for women. Your pain is real. Your voice matters.
          </p>
        </div>
      </div>
      <p className="border-t border-border px-4 py-4 text-center text-xs text-text-muted">
        © 2026 DadaCare Kenya.
      </p>
    </footer>
  );
}
