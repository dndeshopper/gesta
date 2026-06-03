"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MotionSection, FadeUp } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";

const packages = [
  {
    name: "Start",
    price: "da 890 €",
    description: "Ideale per aprire o rinnovare la presenza online.",
    popular: false,
    features: [
      "Sito vetrina fino a 5 pagine",
      "Design responsive e veloce",
      "Modulo contatti + WhatsApp",
      "Ottimizzazione SEO base",
      "1 mese di assistenza",
    ],
  },
  {
    name: "Business",
    price: "da 1.490 €",
    description: "Per attività che vogliono prenotazioni e automazioni.",
    popular: true,
    features: [
      "Tutto del pacchetto Start",
      "Gestionale appuntamenti",
      "Automazioni email / form",
      "Google Business integrato",
      "3 mesi di assistenza",
    ],
  },
  {
    name: "Growth",
    price: "su misura",
    description: "Acquisizione clienti e sistemi avanzati.",
    popular: false,
    features: [
      "Landing e funnel dedicati",
      "Chatbot / assistente AI",
      "CRM e integrazioni custom",
      "Report e analisi KPI",
      "Supporto prioritario",
    ],
  },
];

export function PackagesSection() {
  return (
    <MotionSection
      id="pacchetti"
      className="border-y border-border bg-card/30 py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="Pacchetti"
          title="Soluzioni per ogni fase"
          description="Prezzi indicativi, personalizzabili in base alle esigenze della tua attività."
        />

        <div className="grid gap-8 lg:grid-cols-3">
          {packages.map((pkg) => (
            <FadeUp key={pkg.name}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
              >
                <Card
                  className={`relative h-full ${
                    pkg.popular
                      ? "border-primary gesta-glow"
                      : "border-border"
                  }`}
                >
                  {pkg.popular && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                      Più richiesto
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                    <p className="text-3xl font-bold text-primary">{pkg.price}</p>
                    <CardDescription>{pkg.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {pkg.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button
                      asChild
                      variant={pkg.popular ? "default" : "outline"}
                      className="w-full"
                    >
                      <Link href="#contatti">
                        Richiedi {pkg.name}
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </MotionSection>
  );
}
