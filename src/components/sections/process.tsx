"use client";

import { MotionSection, FadeUp } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";

const steps = [
  {
    num: "01",
    title: "Conoscenza",
    description:
      "Capire attività, clienti e obiettivi con una call gratuita o un messaggio WhatsApp.",
  },
  {
    num: "02",
    title: "Proposta",
    description:
      "Ti presentiamo struttura, tempi e investimento in modo chiaro. Scegli il pacchetto adatto a te.",
  },
  {
    num: "03",
    title: "Creazione",
    description:
      "Sviluppiamo sito, testi e automazioni con AI e revisioni rapide fino al via libera.",
  },
  {
    num: "04",
    title: "Lancio",
    description:
      "Pubblicazione, formazione base e supporto post-lancio per partire con il piede giusto.",
  },
  {
    num: "05",
    title: "Crescita",
    description:
      "Ottimizzazioni, nuove funzioni e campagne per acquisire sempre più clienti nel tempo.",
  },
  {
    num: "06",
    title: "Assistenza",
    description:
      "Aggiornamenti, backup e risposte rapide. Il tuo progetto resta sempre sotto controllo.",
  },
];

export function ProcessSection() {
  return (
    <MotionSection id="processo" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="Processo"
          title="Come iniziare con GESTA"
          description="Sei passi semplici, ispirati al nostro metodo: accompagnamento diretto dall'attivazione al risultato."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step) => (
            <FadeUp key={step.num}>
              <div className="group relative rounded-xl border border-border bg-card/60 p-6 transition-colors hover:border-primary/50">
                <span className="text-4xl font-bold text-primary/30 transition-colors group-hover:text-primary">
                  {step.num}
                </span>
                <h3 className="mt-3 text-lg font-semibold uppercase tracking-wide">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </MotionSection>
  );
}
