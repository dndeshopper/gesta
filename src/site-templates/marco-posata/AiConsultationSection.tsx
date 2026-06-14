import { Diamond, MapPin, Ruler, Sparkles } from "lucide-react";
import { SiteAiChatPanelLuxury } from "@/components/site/site-ai-chat-panel";
import { Reveal, RevealItem, RevealStagger } from "@/site-templates/marco-posata/motion";

const AI_FEATURES = [
  { icon: Sparkles, title: "Analisi esigenze", desc: "Comprendiamo stile di vita e obiettivi dello spazio." },
  { icon: Ruler, title: "Raccolta budget", desc: "Allineamento trasparente su investimento e fasi." },
  { icon: MapPin, title: "Valutazione metrature", desc: "Prime indicazioni su layout e potenziale." },
  { icon: Diamond, title: "Definizione stile", desc: "Moodboard emotiva e direzione estetica." },
] as const;

export function AiConsultationSection() {
  return (
    <section id="consulenza-ai" className="relative scroll-mt-24 border-t border-white/[0.06] py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(201,168,106,0.06),transparent_60%)]" />
      <div className="relative mx-auto grid max-w-[1440px] gap-16 px-5 lg:grid-cols-2 lg:gap-20 lg:px-10">
        <Reveal>
          <p className="mp-section-label">Modulo · AI Assistant</p>
          <h2 className="mp-display mt-4 text-4xl text-white lg:text-5xl">
            Ricevi una prima consulenza in pochi minuti
          </h2>
          <p className="mt-6 text-sm font-light leading-relaxed text-white/55">
            L&apos;assistente White Diamond raccoglie le informazioni essenziali del tuo progetto
            e prepara una prima valutazione personalizzata.
          </p>
          <RevealStagger className="mt-12 grid gap-4 sm:grid-cols-2">
            {AI_FEATURES.map(({ icon: Icon, title, desc }) => (
              <RevealItem key={title}>
                <div className="mp-glass group h-full p-5 transition hover:border-[#c9a86a]/40">
                  <Icon className="size-5 text-[#c9a86a]" strokeWidth={1.25} />
                  <h3 className="mt-4 text-sm font-medium text-white">{title}</h3>
                  <p className="mt-2 text-xs font-light leading-relaxed text-white/50">{desc}</p>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </Reveal>

        <Reveal delay={0.15}>
          <SiteAiChatPanelLuxury />
        </Reveal>
      </div>
    </section>
  );
}
