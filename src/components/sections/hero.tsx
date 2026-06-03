"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bot,
  Calendar,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SITE } from "@/lib/constants";

const highlights = [
  { icon: TrendingUp, label: "Trova nuovi clienti" },
  { icon: Zap, label: "Automatizza le tue task" },
  { icon: Calendar, label: "Gestisci appuntamenti e richieste" },
  { icon: Sparkles, label: "Rispondi più velocemente" },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
      <div className="gesta-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <Badge className="mb-6 border-0 bg-primary/15 text-primary">
            <Bot className="size-3.5" />
            La web agency che non c&apos;era
          </Badge>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl">
            Tutto ciò che serve per far crescere la tua{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              attività
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            {SITE.heroDescription}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" className="gesta-glow w-full sm:w-auto">
              <Link href="#contatti">Prenota una consulenza gratuita</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href="#prezzi">Scopri i prezzi</Link>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {highlights.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-4 text-center backdrop-blur-sm"
            >
              <Icon className="size-5 text-primary" />
              <span className="text-xs font-medium sm:text-sm">{label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
