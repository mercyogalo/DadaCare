import { Wordmark } from "@/components/wordmark";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-surface py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-5">
            <Wordmark size="sm" />
            <p className="max-w-sm text-sm text-text-muted">
              An AI-powered reproductive health companion and sisterhood space for Kenyan women living
              with endometriosis, PCOS, fibroids, and adenomyosis.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 md:col-span-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Platform</span>
            <a href="#mission" className="text-sm text-text-muted hover:text-primary">
              Our Mission
            </a>
            <a href="#how" className="text-sm text-text-muted hover:text-primary">
              How It Works
            </a>
            <a href="#circle" className="text-sm text-text-muted hover:text-primary">
              Dada Circle
            </a>
            <a href="#share-pass" className="text-sm text-text-muted hover:text-primary">
              Find Care
            </a>
          </div>
          <div className="flex flex-col gap-2.5 md:col-span-4">
            <span className="text-xs font-semibold uppercase tracking-wider">Trust & Support</span>
            <p className="text-sm text-text-muted">
              Built with women, for women. Your pain is real. Your voice matters.
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="text-sm text-text-muted">Built with women, for women.</p>
          <p className="text-sm text-text-muted">
            © 2026 DadaCare Kenya. Your pain is real. Your voice matters.
          </p>
        </div>
      </div>
    </footer>
  );
}
