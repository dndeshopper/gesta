"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/site-templates/marco-posata/BrandLogo";
import { MARCO_HERO_BG } from "@/site-templates/marco-posata/content";
import "./theme.css";

const GOLD = "#c5a059";

const NAV_LINKS: ReadonlyArray<{
  href: string;
  label: string;
  active?: boolean;
}> = [
  { href: "#hero", label: "Home", active: true },
  { href: "#chi-sono", label: "Chi sono" },
  { href: "#servizi", label: "Servizi" },
  { href: "#portfolio", label: "Progetti" },
  { href: "#metodo", label: "Metodo" },
  { href: "#contatti", label: "Contatti" },
];

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
};

const easeLuxury = [0.22, 1, 0.36, 1] as const;

const HERO_HEADLINES = [
  "Spazi che raccontano chi sei.",
  "Spazi che raccontano come vivi.",
  "Spazi che raccontano ciò che ami.",
  "Spazi che raccontano la tua storia.",
] as const;

const HEADLINE_INTERVAL_MS = 4500;

export type HeroSectionProps = {
  heroImageUrl?: string;
  description?: string;
  bookingHref?: string;
};

function DynamicHeroHeadline() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      if (!paused) {
        setIndex((i) => (i + 1) % HERO_HEADLINES.length);
      }
    }, HEADLINE_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [paused]);

  const line = HERO_HEADLINES[index];

  return (
    <h1
      className="min-h-[2.4em] font-['Playfair_Display',Georgia,serif] text-[clamp(1.625rem,5.2vw,3.35rem)] font-normal leading-[1.16] tracking-[0.01em] text-white sm:min-h-[2.2em] sm:leading-[1.14]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={line}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.65, ease: easeLuxury }}
          className="block"
        >
          {line}
        </motion.span>
      </AnimatePresence>
    </h1>
  );
}

function HeroCopy({
  description,
  bookingHref,
}: {
  description: string;
  bookingHref: string;
}) {
  return (
    <>
      <DynamicHeroHeadline />
      <p
        className="mt-2.5 font-['Playfair_Display',Georgia,serif] text-[clamp(1.35rem,4vw,2.65rem)] font-normal italic leading-[1.14] tracking-[0.01em] sm:mt-3 sm:leading-[1.12]"
        style={{ color: GOLD }}
      >
        Progettati intorno a te.
      </p>
      <div className="mt-5 h-px w-10 sm:mt-7" style={{ backgroundColor: GOLD }} aria-hidden />
      <p className="mt-5 max-w-[400px] font-['Outfit',system-ui,sans-serif] text-[12px] font-light leading-[1.8] text-white/78 sm:mt-7 sm:text-[13px] sm:leading-[1.85] lg:text-sm">
        {description}
      </p>
      <div className="mt-7 sm:mt-9">
        <a
          href={bookingHref}
          className="inline-flex items-center gap-2 border px-5 py-3 font-['Outfit',system-ui,sans-serif] text-[9px] font-medium uppercase tracking-[0.2em] transition-all duration-200 hover:bg-[rgba(197,160,89,0.08)] sm:gap-2.5 sm:px-6 sm:py-3.5 sm:text-[10px] sm:tracking-[0.22em]"
          style={{ borderColor: GOLD, color: GOLD }}
        >
          Prenota una consulenza
          <ArrowRight className="size-3 sm:size-3.5" strokeWidth={1.5} aria-hidden />
        </a>
      </div>
    </>
  );
}

export function HeroSection({
  heroImageUrl = MARCO_HERO_BG,
  description = "Interior design su misura per trasformare ogni ambiente in un'esperienza di vita unica ed emozionante.",
  bookingHref = "#contatti",
}: HeroSectionProps) {
  return (
    <>
      {/* ── Sfondo responsive ── */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
        <Image
          src={heroImageUrl}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[center_24%] max-sm:scale-105 sm:object-[center_28%] md:object-[center_30%] lg:object-[center_32%] xl:object-[center_30%]"
          priority
          unoptimized
        />
        <div className="absolute inset-0 bg-black/20 max-sm:bg-black/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/12 to-black/60 sm:from-black/35 sm:via-black/10 sm:to-black/55" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_36%,rgba(0,0,0,0)_0%,rgba(0,0,0,0.38)_100%)]" />
      </div>

      {/* ── Navigation ── */}
      <header className="absolute inset-x-0 top-0 z-30 pt-5 sm:pt-7 lg:pt-9">
        <div className="mx-auto flex max-w-[1440px] justify-center px-4 sm:px-5 lg:px-10">
          <nav
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 sm:gap-x-5 sm:gap-y-2 lg:gap-x-8"
            aria-label="Navigazione principale"
          >
            {NAV_LINKS.map(({ href, label, active }) => (
              <a
                key={label}
                href={href}
                className="group relative text-[8px] font-medium uppercase tracking-[0.14em] text-white/90 transition-colors duration-200 hover:text-[#c5a059] min-[400px]:text-[9px] sm:text-[10px] sm:tracking-[0.16em] lg:text-[11px] lg:tracking-[0.14em]"
                style={active ? { color: GOLD } : undefined}
              >
                {label}
                {active && (
                  <span
                    className="absolute -bottom-1 left-0 right-0 h-px"
                    style={{ backgroundColor: GOLD }}
                    aria-hidden
                  />
                )}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* ── MOBILE / TABLET: logo + testi impilati (no overlap) ── */}
      <div className="relative z-10 flex min-h-[100svh] flex-col lg:hidden">
        <div className="flex flex-1 flex-col items-center justify-center px-4 pb-6 pt-[5.5rem] sm:px-5 sm:pt-28">
          <BrandLogo size="compact" />
        </div>
        <div className="px-4 pb-14 sm:px-5 sm:pb-16">
          <motion.div className="w-full max-w-[550px]" {...fadeUp} transition={{ duration: 0.9, ease: easeLuxury }}>
            <HeroCopy description={description} bookingHref={bookingHref} />
          </motion.div>
        </div>
      </div>

      {/* ── DESKTOP: logo centrato + testi basso-sinistra ── */}
      <div className="relative z-10 hidden min-h-[100svh] lg:block">
        <div
          className="pointer-events-none absolute inset-x-0 top-[40%] z-[5] flex -translate-y-1/2 justify-center px-10"
          aria-label="White Diamond Emotional Design"
        >
          <BrandLogo />
        </div>
        <div className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-end px-10 pb-24 pt-32">
          <motion.div className="w-full max-w-[550px]" {...fadeUp} transition={{ duration: 0.9, ease: easeLuxury }}>
            <HeroCopy description={description} bookingHref={bookingHref} />
          </motion.div>
        </div>
      </div>
    </>
  );
}
