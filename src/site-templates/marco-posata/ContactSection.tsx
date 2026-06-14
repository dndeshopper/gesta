import { ArrowRight, Diamond, Mail, Phone } from "lucide-react";
import { TenantContactForm } from "@/components/site/tenant-contact-form";
import type { SiteContent } from "@/lib/data/site-content";
import { Reveal } from "@/site-templates/marco-posata/motion";

export type ContactSectionProps = {
  site: SiteContent;
};

export function ContactSection({ site }: ContactSectionProps) {
  return (
    <section id="contatti" className="scroll-mt-24 border-t border-white/[0.06] bg-[#050505] py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 lg:grid-cols-5 lg:gap-16 lg:px-10">
        <Reveal className="lg:col-span-2">
          <div className="mp-glass mp-gold-glow sticky top-24 p-8 lg:p-10">
            <p className="mp-section-label">Modulo · CRM</p>
            <Diamond className="mt-4 size-6 text-[#c9a86a]" strokeWidth={1.25} />
            <h2 className="mp-display mt-6 text-3xl text-white">Parliamo del tuo progetto</h2>
            <p className="mt-4 text-sm font-light text-white/50">
              Contattami per una consulenza personalizzata. Ogni richiesta viene registrata nel CRM dello studio.
            </p>
            <ul className="mt-8 space-y-5 text-sm font-light">
              {site.telefono && (
                <li className="flex items-center gap-3 text-white/80">
                  <Phone className="size-4 text-[#c9a86a]" />
                  <a href={`tel:${site.telefono}`}>{site.telefono}</a>
                </li>
              )}
              {site.email && (
                <li className="flex items-center gap-3 text-white/80">
                  <Mail className="size-4 text-[#c9a86a]" />
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
              )}
            </ul>
            <a href="#form-contatti" className="mp-btn-gold-solid mp-btn-gold mt-10 w-full justify-center">
              Invia un messaggio <ArrowRight className="size-3.5" />
            </a>
          </div>
        </Reveal>
        <Reveal className="mp-form-dark lg:col-span-3" delay={0.1}>
          <div id="form-contatti" className="border border-[#c9a86a]/15 bg-black/40 p-8 lg:p-10">
            <h3 className="mp-display mb-8 text-2xl text-[#c9a86a]">Richiedi informazioni</h3>
            <TenantContactForm siteSlug={site.siteSlug} servizi={site.servizi} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
