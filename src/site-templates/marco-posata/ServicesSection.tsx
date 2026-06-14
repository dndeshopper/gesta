import { ArrowRight, Film, Layers, Orbit, Palette, Ruler, type LucideIcon } from "lucide-react";
import { TAILOR_SERVICES, type TailorServiceIcon } from "@/site-templates/marco-posata/content";
import { Reveal, RevealItem, RevealStagger } from "@/site-templates/marco-posata/motion";

const ICONS: Record<TailorServiceIcon, LucideIcon> = {
  palette: Palette,
  film: Film,
  orbit: Orbit,
  ruler: Ruler,
  layers: Layers,
};

export function ServicesSection() {
  return (
    <section id="servizi" className="scroll-mt-24 border-t border-white/[0.06] py-24 lg:py-32">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
        <Reveal className="text-center">
          <p className="mp-section-label">Expertise</p>
          <h2 className="mp-display mt-4 text-4xl text-white">Servizi su misura</h2>
        </Reveal>
        <RevealStagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TAILOR_SERVICES.map((s, i) => {
            const Icon = ICONS[s.icon];
            return (
              <RevealItem key={s.id}>
                <div className="mp-glass relative h-full overflow-hidden p-8">
                  <span className="mp-display absolute -right-2 -top-4 text-8xl text-[#c9a86a]/[0.07]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon
                    className="relative size-7 text-[#c9a86a]"
                    strokeWidth={1.25}
                    aria-hidden
                  />
                  <h3 className="mp-display relative mt-5 text-xl text-[#c9a86a] sm:text-2xl">
                    {s.nome}
                  </h3>
                  <p className="relative mt-4 text-sm font-light leading-relaxed text-white/55">
                    {s.descrizione}
                  </p>
                  <a
                    href="#contatti"
                    className="relative mt-8 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#c9a86a]"
                  >
                    Richiedi info <ArrowRight className="size-3" />
                  </a>
                </div>
              </RevealItem>
            );
          })}
        </RevealStagger>
      </div>
    </section>
  );
}
