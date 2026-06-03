"use client";

import { PricingCard } from "@/components/pricing-card";
import { MotionSection, FadeUp } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";

export function PricingSection() {
  return (
    <MotionSection
      id="prezzi"
      className="relative overflow-hidden border-y border-border py-20 md:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 gesta-grid opacity-40"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 translate-x-1/3 translate-y-1/3 rounded-full bg-accent/10 blur-[80px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="Prezzi"
          title="Un prezzo semplice per la tua attività"
          description="Una piattaforma completa per gestire clienti, prenotazioni e automazioni AI."
        />

        <FadeUp className="flex justify-center">
          <PricingCard />
        </FadeUp>
      </div>
    </MotionSection>
  );
}
