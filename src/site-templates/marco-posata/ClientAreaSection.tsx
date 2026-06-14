import Link from "next/link";
import { ArrowRight, Calendar, FileText, MessageSquare, Star } from "lucide-react";
import { Reveal, RevealItem, RevealStagger } from "@/site-templates/marco-posata/motion";

const CLIENT_AREA = [
  { icon: FileText, title: "Documenti", desc: "Planimetrie, render e preventivi" },
  { icon: Calendar, title: "Appuntamenti", desc: "Calendario condiviso aggiornato" },
  { icon: MessageSquare, title: "Comunicazioni", desc: "Messaggi diretti con lo studio" },
  { icon: Star, title: "Stato progetto", desc: "Avanzamento in tempo reale" },
] as const;

export function ClientAreaSection() {
  return (
    <section id="area-cliente" className="scroll-mt-24 border-t border-white/[0.06] bg-[#050505] py-24 lg:py-32">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <p className="mp-section-label">Modulo · Il mio sito</p>
            <h2 className="mp-display mt-4 text-4xl text-white lg:text-5xl">
              Segui il tuo progetto in tempo reale
            </h2>
            <p className="mt-6 text-sm font-light leading-relaxed text-white/55">
              Area riservata per clienti White Diamond: documenti, appuntamenti,
              comunicazioni e avanzamento lavori in un unico spazio.
            </p>
            <Link href="/login" className="mp-btn-gold-solid mp-btn-gold mt-10">
              Accedi all&apos;area cliente <ArrowRight className="size-3.5" />
            </Link>
          </Reveal>
          <RevealStagger className="grid gap-4 sm:grid-cols-2">
            {CLIENT_AREA.map(({ icon: Icon, title, desc }) => (
              <RevealItem key={title}>
                <div className="mp-glass h-full p-6">
                  <Icon className="size-5 text-[#c9a86a]" strokeWidth={1.25} />
                  <h3 className="mt-4 text-sm font-medium text-white">{title}</h3>
                  <p className="mt-2 text-xs font-light text-white/45">{desc}</p>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </div>
    </section>
  );
}
