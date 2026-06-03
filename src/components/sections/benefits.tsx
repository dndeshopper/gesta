"use client";

import { CheckCircle2 } from "lucide-react";
import { MotionSection, FadeUp } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";

const outcomes = [
  "Più persone che ti trovano online",
  "Più richieste da WhatsApp, Google e social",
  "Prenotazioni più semplici da gestire",
  "Meno tempo perso tra chiamate e messaggi",
  "Un'immagine più professionale per la tua attività",
];

export function BenefitsSection() {
  return (
    <MotionSection
      id="vantaggi"
      className="border-y border-border bg-card/30 py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="Vantaggi"
          title="Perché scegliere GESTA"
          description="Un approccio professionale con l'attenzione di chi conosce le piccole imprese italiane."
        />

        <FadeUp className="mx-auto max-w-xl">
          <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-accent/5 p-8 gesta-glow">
            <h3 className="text-xl font-bold">Cosa ottieni davvero</h3>
            <ul className="mt-6 space-y-4">
              {outcomes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </FadeUp>
      </div>
    </MotionSection>
  );
}
