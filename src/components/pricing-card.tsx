"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  "Assistente AI personalizzato per la tua attività",
  "Automazioni create su misura per il tuo flusso di lavoro",
  "Acquisizione automatica di nuovi clienti",
  "Prenotazioni gestite senza intervento manuale",
  "Promemoria automatici per ridurre le assenze",
  "Dashboard intelligente per clienti e appuntamenti",
  "Funzionalità personalizzate sviluppate in base alle tue esigenze",
  "Sito web professionale completamente personalizzato",
  "Configurazione e assistenza incluse",
] as const;

type PricingCardProps = {
  className?: string;
};

export function PricingCard({ className }: PricingCardProps) {
  return (
    <motion.article
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn("group relative w-full max-w-md", className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-[1.75rem] bg-gradient-to-b from-primary/70 via-accent/50 to-primary/20 opacity-80 blur-sm transition-opacity duration-500 group-hover:opacity-100"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 rounded-[2.25rem] bg-primary/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="relative overflow-hidden rounded-[1.65rem] border border-primary/25 bg-gradient-to-b from-card via-card to-card/90 p-8 shadow-[0_0_0_1px_hsl(180_51%_40%/0.15),0_24px_80px_-24px_hsl(180_51%_40%/0.35)] transition-shadow duration-500 group-hover:shadow-[0_0_0_1px_hsl(180_51%_40%/0.35),0_32px_100px_-20px_hsl(180_51%_40%/0.45)] sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/10 via-transparent to-transparent"
        />

        <Badge className="relative z-10 mb-6 border-0 bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          Più popolare
        </Badge>

        <div className="relative z-10 space-y-2">
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            GESTA Starter
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Tutto ciò che serve per gestire la tua attività con l&apos;AI.
          </p>
        </div>

        <div className="relative z-10 mt-8 flex items-end gap-1">
          <span className="text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
            99€
          </span>
          <span className="mb-2 text-base font-medium text-muted-foreground">
            /mese
          </span>
        </div>

        <ul className="relative z-10 mt-10 space-y-3.5">
          {features.map((feature, index) => (
            <motion.li
              key={feature}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.04, duration: 0.35 }}
              className="flex items-start gap-3 text-sm text-foreground/90"
            >
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 ring-1 ring-primary/30">
                <Check className="size-3 text-primary" strokeWidth={2.5} />
              </span>
              <span>{feature}</span>
            </motion.li>
          ))}
        </ul>

        <div className="relative z-10 mt-10 space-y-4">
          <Button
            asChild
            size="lg"
            className="h-12 w-full rounded-xl text-base font-semibold gesta-glow transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Link href="#contatti">Inizia ora</Link>
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Nessun contratto • Disdici quando vuoi
          </p>
        </div>
      </div>
    </motion.article>
  );
}
