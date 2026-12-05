import { HeroCarousel } from "@/components/hero-carousel";
import { HeroPhoto } from "@/components/hero-photo";
import {
  IconArrow,
  IconBook,
  IconCircle,
  IconFile,
  IconHandshake,
  IconHeart,
  IconMic,
  IconShield,
} from "@/components/icons";
import { MarketingFooter } from "@/components/marketing-footer";
import { MarketingHeader } from "@/components/marketing-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const mission = [
  {
    icon: IconShield,
    title: "Your pain is real.",
    body: "You deserve to have your symptoms taken seriously, even when others cannot see what you're experiencing.",
  },
  {
    icon: IconFile,
    title: "Your story matters.",
    body: "Your experiences deserve to be documented, understood and communicated without judgment.",
  },
  {
    icon: IconCircle,
    title: "You deserve support.",
    body: "You should never have to navigate your reproductive health journey feeling completely alone.",
  },
];

const pillars = [
  {
    icon: IconMic,
    title: "Sema na Mwili",
    body: "Talk about how you're feeling. Record your pain, symptoms and emotions through simple voice or text check-ins.",
    span: "lg:col-span-2",
  },
  {
    icon: IconBook,
    title: "Kuelewa",
    body: "Understand what's happening in your body through simple, supportive explanations and helpful questions to ask your doctor.",
    span: "lg:col-span-2",
  },
  {
    icon: IconCircle,
    title: "Dada Circle",
    body: "Connect with women who understand your journey. Share your experiences, encourage one another and celebrate small victories.",
    span: "lg:col-span-2",
  },
  {
    icon: IconHandshake,
    title: "Twende Pamoja",
    body: "Find a sister who can accompany you to a clinic appointment. Because sometimes having someone beside you makes all the difference.",
    span: "lg:col-span-3",
  },
  {
    icon: IconHeart,
    title: "Siku Ngumu",
    body: "On difficult days, let your community know you need support. Your sisters can send encouragement and remind you that you're not alone.",
    span: "lg:col-span-3",
  },
];

const steps = [
  {
    n: "1",
    title: "Create your safe space.",
    body: "Sign in and go straight to your dashboard. We use the details from your account.",
    filled: true,
  },
  {
    n: "2",
    title: "Check in with your body.",
    body: "Use voice or text to record your symptoms and how you're feeling.",
    filled: false,
  },
  {
    n: "3",
    title: "Understand your journey.",
    body: "Discover patterns, learn about your symptoms and prepare for better conversations with your doctor.",
    filled: false,
  },
  {
    n: "4",
    title: "Find your sisters.",
    body: "Connect with women who understand and find support when you need it.",
    filled: false,
  },
];

export default function HomePage() {
  return (
    <>
      <MarketingHeader />
      <main>
        <HeroCarousel />

        <section id="about" className="bg-surface py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="flex flex-col gap-3 lg:col-span-5">
              <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                About DadaCare
              </span>
              <h2 className="font-headline text-3xl font-semibold text-balance lg:text-4xl">
                Built with Kenyan women, for Kenyan women.
              </h2>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-7">
              <p className="text-lg text-text-muted">
                DadaCare is an AI-powered reproductive health companion and sisterhood platform
                created for women living with endometriosis, PCOS, fibroids, and adenomyosis.
              </p>
              <p className="text-text-muted">
                This is not just another medical application. It is a calm, private space where you
                can document your symptoms in your own words, understand what your body is
                experiencing, prepare for clinic visits, and stand beside sisters who truly
                understand.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-primary py-10 text-on-primary sm:py-12">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="font-headline text-2xl font-semibold">
                &ldquo;Your pain is real. Your voice matters. You deserve to be heard.&rdquo;
              </p>
              <p className="mt-1.5 text-on-primary/90">
                Private symptom tracking, plain-language guidance, and sisterhood across Kenya.
              </p>
            </div>
            <Button href="/sign-up" variant="secondary" className="shrink-0">
              Join DadaCare Free
              <IconArrow className="h-5 w-5" />
            </Button>
          </div>
        </section>

        <section id="mission" className="border-t border-border bg-surface py-16 lg:py-24">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
            <div className="flex max-w-2xl flex-col gap-4">
              <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                Why DadaCare exists
              </span>
              <h2 className="font-headline text-3xl font-semibold text-balance lg:text-4xl">
                You shouldn&apos;t have to fight to be believed.
              </h2>
              <p className="text-lg text-text-muted">
                For too many women, reproductive health journeys are filled with unanswered
                questions, misunderstood symptoms and pain that goes unnoticed. We believe every
                woman deserves to be heard.
              </p>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {mission.map((item) => (
                <Card key={item.title} className="flex h-full flex-col gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface-soft text-primary">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm text-text-muted">{item.body}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-surface-soft py-16 lg:py-24">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
            <div className="flex max-w-2xl flex-col gap-4">
              <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                Meet your companion
              </span>
              <h2 className="font-headline text-3xl font-semibold text-balance lg:text-4xl">
                More than tracking symptoms. A space that understands you.
              </h2>
              <p className="text-lg text-text-muted">
                Everything you need to better understand your body, advocate for your health and
                connect with women who understand.
              </p>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-6">
              {pillars.map((pillar) => (
                <Card key={pillar.title} className={`flex h-full flex-col gap-4 ${pillar.span}`}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface-soft text-primary">
                    <pillar.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{pillar.title}</h3>
                    <p className="mt-2 text-sm text-text-muted">{pillar.body}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="border-t border-border bg-surface py-16 lg:py-24">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
            <div className="flex max-w-2xl flex-col gap-4">
              <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                Getting started
              </span>
              <h2 className="font-headline text-3xl font-semibold lg:text-4xl">
                Your journey. Your pace. Your space.
              </h2>
            </div>
            <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-4">
              {steps.map((step) => (
                <div key={step.n} className="flex items-start gap-4 lg:flex-col">
                  <div className="flex w-auto items-center gap-3 lg:w-full">
                    <span
                      className={
                        step.filled
                          ? "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-sm font-bold text-on-primary"
                          : "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary font-mono text-sm font-bold text-primary"
                      }
                    >
                      {step.n}
                    </span>
                    {step.n !== "4" ? (
                      <div className="hidden h-px flex-1 bg-border lg:block" />
                    ) : null}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1.5 text-sm text-text-muted">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="circle" className="border-t border-border bg-surface py-16 lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-surface-soft lg:col-span-7">
              <HeroPhoto sizes="(min-width: 1024px) 58vw, 100vw" />
            </div>
            <div className="flex flex-col gap-5 lg:col-span-5">
              <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                Dada Circle
              </span>
              <h2 className="font-headline text-3xl font-semibold text-balance lg:text-4xl">
                Sometimes, you just need someone who gets it.
              </h2>
              <p className="text-lg text-text-muted">
                Join a community where your experiences are understood, your struggles are
                acknowledged and your victories are celebrated. You don&apos;t have to explain
                everything to be understood.
              </p>
              <div className="pt-2">
                <Button href="/sign-up">Find Your Sisters</Button>
              </div>
            </div>
          </div>
        </section>

        <section id="share-pass" className="border-t border-border bg-surface-soft py-16 lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
            <Card className="flex flex-col gap-6 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-2.5">
                  <IconFile className="h-5 w-5 text-primary" />
                  <span className="font-semibold">Doctor Share Pass</span>
                </div>
                <span className="inline-flex items-center rounded-lg border border-hope bg-hope-tint px-2.5 py-1 text-xs font-semibold text-hope">
                  You control what you share
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded border border-border bg-surface-soft p-4">
                  <span className="text-xs font-semibold uppercase text-text-muted">
                    6-Week Avg Pain
                  </span>
                  <p className="mt-1 font-headline text-2xl font-semibold text-primary">6.5/10</p>
                </div>
                <div className="rounded border border-border bg-surface-soft p-4">
                  <span className="text-xs font-semibold uppercase text-text-muted">
                    Check-Ins Logged
                  </span>
                  <p className="mt-1 font-headline text-2xl font-semibold">18</p>
                </div>
              </div>
              <div>
                <span className="text-sm font-semibold">Top Recorded Symptoms</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["Pelvic pain (14 days)", "Fatigue (11 days)", "Lower back ache (8 days)"].map(
                    (item) => (
                      <span
                        key={item}
                        className="rounded border border-border bg-surface px-3 py-1 text-sm"
                      >
                        {item}
                      </span>
                    ),
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3 rounded border border-calm bg-calm-tint p-4">
                <p className="text-sm">
                  Prepared questions for clinic: “Could these recurring pelvic flares around day 18
                  indicate endometriosis progression?”
                </p>
              </div>
            </Card>
            <div className="flex flex-col gap-5 lg:col-span-6">
              <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                Be heard. Be understood.
              </span>
              <h2 className="font-headline text-3xl font-semibold text-balance lg:text-4xl">
                Walk into your next appointment with your story in your hands.
              </h2>
              <p className="text-lg text-text-muted">
                DadaCare helps you organise your symptoms, pain history and experiences into a
                shareable health summary that makes conversations with healthcare professionals
                easier. You choose exactly what to include and who sees it.
              </p>
              <div className="pt-2">
                <Button href="/sign-up">Discover Doctor Share Pass</Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-surface py-20 lg:py-28">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-6">
            <div className="h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
            <h2 className="font-headline text-3xl font-semibold text-balance lg:text-4xl">
              You deserve to feel heard. You deserve to feel supported.
            </h2>
            <p className="max-w-xl text-lg text-text-muted">
              Take the first step towards understanding your body and finding a community that
              stands with you.
            </p>
            <Button href="/sign-up">Begin Your Journey</Button>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
