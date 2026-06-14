"use client";

import { motion } from "framer-motion";
import { Diamond } from "lucide-react";

const GOLD = "#c5a059";
const GOLD_GLOW = "rgba(197, 160, 89, 0.85)";

const easeLuxury = [0.22, 1, 0.36, 1] as const;

type BrandLogoSize = "default" | "compact";

const SIZE = {
  default: {
    title:
      "text-[clamp(2rem,4.2vw,3.75rem)] sm:text-[clamp(2.25rem,3.8vw,4rem)]",
    tagline: "text-[9px] sm:text-[10px] tracking-[0.34em] sm:tracking-[0.38em]",
    divider: "w-[min(100%,240px)] sm:w-[min(100%,280px)] my-3.5 sm:my-5",
    glow: "h-[min(38vw,280px)] w-[min(72vw,460px)] sm:h-[min(42vw,300px)] sm:w-[min(80vw,480px)]",
    diamond: "size-[1.1rem] sm:size-[1.3rem]",
  },
  compact: {
    title: "text-[clamp(1.5rem,6.5vw,2.25rem)] sm:text-[clamp(1.75rem,5vw,2.5rem)]",
    tagline: "text-[7px] sm:text-[8px] tracking-[0.28em] sm:tracking-[0.32em]",
    divider: "w-[min(100%,190px)] sm:w-[min(100%,220px)] my-2.5 sm:my-3.5",
    glow: "h-[min(44vw,200px)] w-[min(80vw,300px)] sm:h-[min(48vw,220px)] sm:w-[min(85vw,340px)]",
    diamond: "size-[0.95rem] sm:size-[1.1rem]",
  },
} as const;

export function BrandLogo({
  className = "",
  size = "default",
}: {
  className?: string;
  size?: BrandLogoSize;
}) {
  const s = SIZE[size];

  return (
    <motion.div
      className={`relative flex max-w-[92vw] flex-col items-center text-center sm:max-w-none ${className}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.1, ease: easeLuxury }}
    >
      <div
        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${s.glow}`}
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(197,160,89,0.16) 0%, rgba(197,160,89,0.05) 45%, transparent 72%)",
        }}
        aria-hidden
      />
      <p
        className={`relative font-['Playfair_Display',Georgia,serif] font-medium leading-[0.92] tracking-[0.05em] sm:tracking-[0.06em] ${s.title}`}
        style={{
          color: GOLD,
          textShadow:
            "0 1px 0 rgba(255,255,255,0.12), 0 2px 12px rgba(0,0,0,0.45), 0 0 24px rgba(197,160,89,0.15)",
        }}
      >
        WHITE
        <br />
        DIAMOND
      </p>
      <div className={`relative flex items-center gap-2.5 sm:gap-3 ${s.divider}`}>
        <span
          className="h-px flex-1"
          style={{
            background: `linear-gradient(90deg, transparent, ${GOLD_GLOW} 20%, ${GOLD_GLOW} 80%, transparent)`,
          }}
        />
        <Diamond
          className={`shrink-0 ${s.diamond}`}
          strokeWidth={1.15}
          style={{
            color: GOLD,
            filter: `drop-shadow(0 0 8px ${GOLD_GLOW}) drop-shadow(0 0 16px rgba(244,208,63,0.45))`,
          }}
        />
        <span
          className="h-px flex-1"
          style={{
            background: `linear-gradient(90deg, transparent, ${GOLD_GLOW} 20%, ${GOLD_GLOW} 80%, transparent)`,
          }}
        />
      </div>
      <p
        className={`relative font-['Outfit',system-ui,sans-serif] font-medium uppercase ${s.tagline}`}
        style={{ color: GOLD }}
      >
        Emotional Design
      </p>
    </motion.div>
  );
}
