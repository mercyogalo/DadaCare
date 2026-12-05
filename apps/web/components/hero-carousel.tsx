"use client";

import { useEffect, useState } from "react";

import { IconArrow, IconChevron } from "@/components/icons";
import { HeroPhoto } from "@/components/hero-photo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const slides = [
  "object-[center_18%]",
  "object-center",
  "object-[center_40%]",
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative flex min-h-[580px] items-center overflow-hidden border-b border-border lg:min-h-[640px]">
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((objectClass, slideIndex) => (
          <div
            key={objectClass}
            className={cn(
              "absolute inset-0 transition-opacity duration-500",
              slideIndex === index ? "opacity-100" : "opacity-0",
            )}
          >
            <HeroPhoto className={objectClass} sizes="100vw" priority={slideIndex === 0} />
          </div>
        ))}
        <div className="absolute inset-0 bg-surface/80" />
      </div>
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:flex-row lg:items-end">
        <div className="flex max-w-2xl flex-col gap-5 rounded-lg border border-border bg-surface p-6 sm:p-10">
          <span className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            For every woman who deserves to be heard
          </span>
          <h1 className="font-headline text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            Your body has a story. We&apos;re here to listen.
          </h1>
          <p className="max-w-prose text-lg text-text-muted">
            Living with endometriosis, PCOS, fibroids or adenomyosis can feel overwhelming. DadaCare
            helps you understand your body, track your symptoms and find a community of women who
            truly understand your journey.
          </p>
          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <Button href="/sign-up">
              Start Your Journey
              <IconArrow className="h-5 w-5" />
            </Button>
            <Button href="#about" variant="secondary">
              Discover DadaCare
            </Button>
          </div>
        </div>
        <div className="flex flex-col items-start gap-4 lg:items-end">
          <div className="flex max-w-xs items-start gap-3 rounded-md border border-border bg-surface p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-soft text-primary">
              ♥
            </span>
            <div>
              <p className="font-semibold">You&apos;re not alone.</p>
              <p className="text-sm text-text-muted">Your story matters. Your voice matters.</p>
            </div>
          </div>
          <div
            className="inline-flex items-center gap-2 rounded-md border border-border bg-surface p-1.5"
            role="group"
            aria-label="Hero image carousel"
          >
            <button
              type="button"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-hover"
              onClick={() => setIndex((current) => (current - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
            >
              <IconChevron className="h-5 w-5 rotate-180" />
            </button>
            {slides.map((_, slideIndex) => (
              <button
                key={slideIndex}
                type="button"
                aria-label={`Slide ${slideIndex + 1}`}
                onClick={() => setIndex(slideIndex)}
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  slideIndex === index ? "bg-primary" : "bg-border-strong",
                )}
              />
            ))}
            <button
              type="button"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-hover"
              onClick={() => setIndex((current) => (current + 1) % slides.length)}
              aria-label="Next slide"
            >
              <IconChevron className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
