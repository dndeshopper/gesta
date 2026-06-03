"use client";

import {
  Bot,
  CalendarClock,
  Globe,
  MessageSquare,
  Workflow,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MotionSection, FadeUp } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";

const services = [
  {
    icon: Globe,
    title: "Siti web con AI",
    description:
      "Siti moderni, veloci e ottimizzati per Google. Testi e struttura pensati per convertire, con supporto dell'intelligenza artificiale.",
  },
  {
    icon: Workflow,
    title: "Automazioni",
    description:
      "Collegamenti tra form, email, CRM e strumenti che usi già. Meno lavoro manuale, più tempo per i clienti.",
  },
  {
    icon: CalendarClock,
    title: "Gestionale appuntamenti",
    description:
      "Prenotazioni online 24/7 per parrucchieri, studi, centri estetici e professionisti. Promemoria automatici inclusi.",
  },
  {
    icon: MessageSquare,
    title: "Acquisizione clienti",
    description:
      "Landing page, WhatsApp, lead magnet e funnel semplici per portare contatti qualificati alla tua attività.",
  },
  {
    icon: Bot,
    title: "Assistenti virtuali",
    description:
      "Chatbot e risposte automatiche per FAQ, orari e preventivi. Il cliente trova subito ciò che cerca.",
  },
];

export function ServicesSection() {
  return (
    <MotionSection id="servizi" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="Servizi"
          title="Tutto ciò che serve per essere online"
          description="Soluzioni concrete per bar, negozi, studi professionali e artigiani che vogliono risultati, non solo una vetrina."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <FadeUp key={service.title}>
              <Card className="h-full border-border/80 bg-card/80 transition-colors hover:border-primary/40">
                <CardHeader>
                  <div className="mb-2 flex size-11 items-center justify-center rounded-lg bg-primary/15">
                    <service.icon className="size-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{service.title}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            </FadeUp>
          ))}
        </div>
      </div>
    </MotionSection>
  );
}
