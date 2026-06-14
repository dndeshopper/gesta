import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { MARCO_ABOUT_BG } from "@/site-templates/marco-posata/content";
import { Reveal } from "@/site-templates/marco-posata/motion";

const GOLD = "#c5a059";

export type AboutSectionProps = {
  aboutText: string;
};

export function AboutSection({ aboutText }: AboutSectionProps) {
  return (
    <section id="chi-sono" className="scroll-mt-24 border-t border-white/[0.06]">
      <div className="grid lg:grid-cols-2">
        <Reveal className="order-2 flex flex-col justify-center bg-[#050505] px-5 py-14 sm:px-10 sm:py-20 lg:order-1 lg:px-16 lg:py-28 xl:px-20">
          <p className="mp-section-label">Chi sono</p>
          <h2 className="mp-display mt-5 text-[clamp(1.5rem,4.5vw,2.75rem)] leading-[1.2] text-white sm:mt-6 sm:leading-[1.18]">
            Non progetto semplicemente ambienti.
            <br />
            <span className="italic" style={{ color: GOLD }}>
              Progetto il modo in cui li vivrai.
            </span>
          </h2>
          <div className="mt-6 h-px w-12 sm:mt-8" style={{ backgroundColor: GOLD }} aria-hidden />
          <p className="mt-6 max-w-lg text-[13px] font-light leading-[1.8] text-white/70 sm:mt-8 sm:text-sm sm:leading-[1.85]">
            {aboutText}
          </p>
          <div className="mt-8 sm:mt-10">
            <a
              href="#portfolio"
              className="inline-flex items-center gap-2 border px-5 py-3 font-['Outfit',system-ui,sans-serif] text-[9px] font-medium uppercase tracking-[0.2em] transition-all duration-200 hover:bg-[rgba(197,160,89,0.08)] sm:gap-2.5 sm:px-6 sm:py-3.5 sm:text-[10px] sm:tracking-[0.22em]"
              style={{ borderColor: GOLD, color: GOLD }}
            >
              Scopri la mia storia
              <ArrowRight className="size-3 sm:size-3.5" strokeWidth={1.5} aria-hidden />
            </a>
          </div>
        </Reveal>

        <div className="relative order-1 min-h-[220px] sm:min-h-[300px] md:min-h-[380px] lg:order-2 lg:min-h-[520px]">
          <Image
            src={MARCO_ABOUT_BG}
            alt="Studio di progettazione con planimetria"
            fill
            className="object-cover object-[center_45%] sm:object-center lg:object-[center_42%]"
            sizes="(max-width: 1024px) 100vw, 50vw"
            unoptimized
          />
        </div>
      </div>
    </section>
  );
}
