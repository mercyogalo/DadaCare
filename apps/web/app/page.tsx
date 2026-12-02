import { HeroPhoto } from "@/components/hero-photo";
import { MarketingFooter } from "@/components/marketing-footer";
import { MarketingHeader } from "@/components/marketing-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const pillars = [
  {
    title: "Sema na Mwili",
    body: "Talk about how you are feeling. Record pain, symptoms, and emotions through voice or text check-ins.",
  },
  {
    title: "Kuelewa",
    body: "Understand what is happening in your body through plain-language explanations and questions to take to clinic.",
  },
  {
    title: "Dada Circle",
    body: "Connect with women who understand. Share, encourage one another, and celebrate small victories.",
  },
  {
    title: "Twende Pamoja",
    body: "Find a sister who can meet you in a hospital lobby. Sometimes having someone beside you is enough.",
  },
  {
    title: "Siku Ngumu",
    body: "On difficult days, let sisters know you need support. They can send short words of strength.",
  },
];

const steps = [
  {
    n: "1",
    title: "Create your safe space.",
    body: "Set up your private profile and tell us a little about your health journey.",
  },
  {
    n: "2",
    title: "Check in with your body.",
    body: "Use voice or text to record your symptoms and how you are feeling.",
  },
  {
    n: "3",
    title: "Understand your journey.",
    body: "Discover patterns and prepare for better conversations with your doctor.",
  },
  {
    n: "4",
    title: "Find your sisters.",
    body: "Connect with women who understand and find support when you need it.",
  },
];

export default function HomePage() {
  return (
    <>
      <MarketingHeader />
      <main>
        <section className="border-b border-border">
          <div className="mx-auto grid max-w-6xl items-stretch lg:grid-cols-2">
            <div className="flex flex-col justify-center px-4 py-16 md:px-8 md:py-24">
              <p className="text-xs font-semibold tracking-[0.16em] text-primary">
                FOR EVERY WOMAN WHO DESERVES TO BE HEARD
              </p>
              <h1 className="mt-4 font-headline text-4xl font-semibold tracking-tight md:text-6xl">
                Your body has a story. We are here to listen.
              </h1>
              <p className="mt-5 text-lg text-text-muted">
                Living with endometriosis, PCOS, fibroids, or adenomyosis can feel overwhelming.
                DadaCare helps you understand your body, track your symptoms, and find a community
                of women who truly understand your journey.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/sign-up">Start Your Journey</Button>
                <Button href="#how" variant="secondary">
                  Discover DadaCare
                </Button>
              </div>
            </div>
            <div className="relative min-h-[320px] lg:min-h-[640px]">
              <HeroPhoto priority sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          </div>
        </section>

        <section id="mission" className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary">
              WHY DADACARE EXISTS
            </p>
            <h2 className="mt-3 max-w-2xl font-headline text-3xl font-semibold">
              You should not have to fight to be believed.
            </h2>
            <p className="mt-4 max-w-3xl text-text-muted">
              DadaCare is an AI-powered reproductive health companion and sisterhood platform
              created for women living with endometriosis, PCOS, fibroids, and adenomyosis. This is
              a calm, private space — not a hospital portal.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                [
                  "Your pain is real.",
                  "You deserve to have your symptoms taken seriously, even when others cannot see them.",
                ],
                [
                  "Your story matters.",
                  "Your experiences deserve to be documented and communicated without judgment.",
                ],
                [
                  "You deserve support.",
                  "You should never have to navigate this journey feeling completely alone.",
                ],
              ].map(([title, body]) => (
                <Card key={title}>
                  <h3 className="font-headline text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm text-text-muted">{body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-primary py-10 text-on-primary">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center md:px-8">
            <p className="max-w-2xl font-headline text-2xl font-semibold">
              Your pain is real. Your voice matters. You deserve to be heard.
            </p>
            <Button href="/sign-up" variant="secondary">
              Join DadaCare Free
            </Button>
          </div>
        </section>

        <section className="bg-surface-soft">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary">
              MEET YOUR COMPANION
            </p>
            <h2 className="mt-3 font-headline text-3xl font-semibold">
              More than tracking symptoms.
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pillars.map((pillar) => (
                <Card key={pillar.title}>
                  <h3 className="font-headline text-lg font-semibold">{pillar.title}</h3>
                  <p className="mt-2 text-sm text-text-muted">{pillar.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary">GETTING STARTED</p>
          <h2 className="mt-3 font-headline text-3xl font-semibold">
            Your journey. Your pace. Your space.
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            {steps.map((step) => (
              <div key={step.n}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary font-mono text-sm font-bold text-on-primary">
                  {step.n}
                </span>
                <h3 className="mt-3 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-text-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="circle" className="border-t border-border bg-surface-soft">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:px-8 lg:grid-cols-12">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-border lg:col-span-7">
              <HeroPhoto sizes="(min-width: 1024px) 58vw, 100vw" />
            </div>
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.16em] text-primary">DADA CIRCLE</p>
              <h2 className="mt-3 font-headline text-3xl font-semibold">
                Sometimes you just need someone who gets it.
              </h2>
              <p className="mt-4 text-text-muted">
                Join a community where your experiences are understood and your victories are
                celebrated. You do not have to explain everything to be believed.
              </p>
              <div className="mt-8">
                <Button href="/sign-up">Find Your Sisters</Button>
              </div>
            </div>
          </div>
        </section>

        <section id="share-pass" className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary">
            BE HEARD. BE UNDERSTOOD.
          </p>
          <h2 className="mt-3 font-headline text-3xl font-semibold">
            Walk into your next appointment with your story in your hands.
          </h2>
          <p className="mt-4 max-w-2xl text-text-muted">
            DadaCare helps you organise pain history into a shareable summary. You choose exactly
            what to include and who sees it.
          </p>
          <Card className="mt-8 max-w-xl bg-surface-soft">
            <p className="font-semibold">Doctor Share Pass</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-text-muted">6-week avg pain</p>
                <p className="font-headline text-2xl font-semibold text-primary">6.5/10</p>
              </div>
              <div>
                <p className="text-xs text-text-muted">Check-ins logged</p>
                <p className="font-headline text-2xl font-semibold">18</p>
              </div>
            </div>
          </Card>
          <div className="mt-8">
            <Button href="/sign-up">Begin Your Journey</Button>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
