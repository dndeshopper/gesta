"use client";

import { Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { MotionSection, FadeUp } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";

const testimonials = [
  {
    name: "Marco B.",
    role: "Barbiere — Forlì",
    text: "In due settimane avevo il sito e le prenotazioni online. I clienti prenotano da soli e io risparmio tempo ogni giorno.",
  },
  {
    name: "Laura R.",
    role: "Centro estetico — Cesena",
    text: "GESTA ha capito subito cosa serviva alla mia attività. Professionali, chiari sui costi e sempre disponibili su WhatsApp.",
  },
  {
    name: "Andrea P.",
    role: "Studio professionale — Ravenna",
    text: "Automazioni e modulo contatti integrati: ricevo più richieste qualificate senza dover rispondere alle stesse domande.",
  },
];

export function TestimonialsSection() {
  return (
    <MotionSection id="testimonianze" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="Clienti"
          title="Chi si è già affidato a noi"
          description="Storie reali di attività locali che hanno scelto il digitale senza stress."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <FadeUp key={t.name}>
              <Card className="h-full border-border/80 bg-card/80">
                <CardContent className="pt-6">
                  <Quote className="size-8 text-primary/50" />
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div className="mt-6 border-t border-border pt-4">
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            </FadeUp>
          ))}
        </div>
      </div>
    </MotionSection>
  );
}
