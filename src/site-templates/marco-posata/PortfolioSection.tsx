import Image from "next/image";
import { PORTFOLIO } from "@/site-templates/marco-posata/content";
import { Reveal, RevealItem, RevealStagger } from "@/site-templates/marco-posata/motion";

export function PortfolioSection() {
  return (
    <section id="portfolio" className="scroll-mt-24 border-t border-white/[0.06] bg-[#050505] py-24 lg:py-32">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
        <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mp-section-label">Portfolio</p>
            <h2 className="mp-display mt-4 text-4xl text-white">Progetti selezionati</h2>
          </div>
          <a href="#contatti" className="mp-btn-gold !text-[9px]">
            Richiedi portfolio completo
          </a>
        </Reveal>
        <RevealStagger className="mt-12 grid auto-rows-[200px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[180px]">
          {PORTFOLIO.map((p) => (
            <RevealItem key={p.title} className={p.span}>
              <div className="group relative h-full min-h-[200px] overflow-hidden border border-[#c9a86a]/15">
                <Image
                  src={p.image}
                  alt={p.title}
                  fill
                  className="object-cover transition duration-700 group-hover:scale-105"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute bottom-0 p-5">
                  <p className="text-sm font-medium text-white">{p.title}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.15em] text-[#c9a86a]">
                    {p.tag}
                  </p>
                </div>
              </div>
            </RevealItem>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}
