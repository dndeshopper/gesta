import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Instagram,
  Facebook,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { AiChatWidget } from "@/components/site/ai-chat-widget";
import { TenantContactForm } from "@/components/site/tenant-contact-form";
import { TenantBookingForm } from "@/components/site/tenant-booking-form";
import type { SiteTemplateProps } from "@/site-templates/types";

/**
 * Template Interior Designer — layout luxury/portfolio.
 * Personalizza liberamente in src/site-templates/interior-designer/template.tsx
 */
export function InteriorDesignerTemplate({
  site,
  availabilityHint = null,
  showBooking = true,
  showAiChat = true,
}: SiteTemplateProps) {
  const social = site.social;

  return (
    <div className="min-h-screen bg-[#0c0b0a] text-[#f5f0eb]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c0b0a]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <p className="font-serif text-xl tracking-wide">{site.nomeAttivita}</p>
          <nav className="hidden gap-8 text-xs uppercase tracking-[0.2em] text-[#c4b5a5] sm:flex">
            <a href="#servizi" className="transition hover:text-[#e8dcc8]">Servizi</a>
            <a href="#chi-siamo" className="transition hover:text-[#e8dcc8]">Studio</a>
            {showBooking && (
              <a href="#prenota" className="transition hover:text-[#e8dcc8]">Prenota</a>
            )}
            <a href="#contatti" className="transition hover:text-[#e8dcc8]">Contatti</a>
          </nav>
        </div>
      </header>

      <section className="relative min-h-[85vh] overflow-hidden">
        {site.heroImmagineUrl ? (
          <>
            <Image
              src={site.heroImmagineUrl}
              alt=""
              fill
              className="object-cover"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c0b0a]/95 via-[#0c0b0a]/70 to-[#0c0b0a]/30" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1a1816] to-[#0c0b0a]" />
        )}
        <div className="relative mx-auto flex min-h-[85vh] max-w-6xl flex-col justify-center px-6 py-20">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#c9a96e]">
            <Sparkles className="size-3.5" />
            {site.categoria ?? "Interior Design"}
          </div>
          <h1 className="mt-6 max-w-3xl font-serif text-5xl leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
            {site.heroTitolo}
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#c4b5a5]">
            {site.heroSottotitolo}
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#contatti"
              className="inline-flex items-center gap-2 rounded-none border border-[#c9a96e] bg-[#c9a96e] px-8 py-3 text-sm font-medium uppercase tracking-wider text-[#0c0b0a] transition hover:bg-[#e8dcc8]"
            >
              Richiedi consulenza
              <ArrowRight className="size-4" />
            </a>
            <a
              href="#servizi"
              className="inline-flex items-center gap-2 border border-white/20 px-8 py-3 text-sm uppercase tracking-wider text-[#e8dcc8] transition hover:border-[#c9a96e]/50"
            >
              I servizi
            </a>
          </div>
        </div>
      </section>

      {site.servizi.length > 0 && (
        <section id="servizi" className="border-t border-white/10 py-24">
          <div className="mx-auto max-w-6xl px-6">
            <p className="text-xs uppercase tracking-[0.25em] text-[#c9a96e]">Cosa offriamo</p>
            <h2 className="mt-3 font-serif text-4xl">Servizi</h2>
            <div className="mt-14 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
              {site.servizi.map((s, i) => (
                <div
                  key={s.id}
                  className="group bg-[#0c0b0a] p-8 transition hover:bg-[#141210]"
                >
                  <span className="font-serif text-3xl text-[#c9a96e]/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-serif text-xl text-[#f5f0eb]">{s.nome}</h3>
                  {s.prezzo && (
                    <p className="mt-2 text-sm text-[#c9a96e]">{s.prezzo}</p>
                  )}
                  <p className="mt-4 text-sm leading-relaxed text-[#9a8f82]">
                    {s.descrizione}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {site.aboutTesto && (
        <section id="chi-siamo" className="border-t border-white/10 py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#c9a96e]">Lo studio</p>
              <h2 className="mt-3 font-serif text-4xl">Chi siamo</h2>
            </div>
            <p className="whitespace-pre-wrap text-base leading-relaxed text-[#c4b5a5]">
              {site.aboutTesto}
            </p>
          </div>
        </section>
      )}

      {showBooking && (
        <section id="prenota" className="border-t border-white/10 bg-[#141210] py-24">
          <div className="mx-auto max-w-2xl px-6">
            <p className="text-center text-xs uppercase tracking-[0.25em] text-[#c9a96e]">
              Appuntamento
            </p>
            <h2 className="mt-3 text-center font-serif text-4xl">Prenota una consulenza</h2>
            <p className="mt-4 text-center text-sm text-[#9a8f82]">
              Scegli data e ora per un primo incontro nello studio o in video call.
            </p>
            <div className="mt-10 border border-white/10 bg-[#0c0b0a] p-8">
              <TenantBookingForm
                siteSlug={site.siteSlug}
                availabilityHint={availabilityHint}
              />
            </div>
          </div>
        </section>
      )}

      <section id="contatti" className="border-t border-white/10 py-24">
        <div className="mx-auto grid max-w-6xl gap-16 px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#c9a96e]">Parliamone</p>
            <h2 className="mt-3 font-serif text-4xl">Contatti</h2>
            <ul className="mt-10 space-y-5 text-sm text-[#c4b5a5]">
              {site.email && (
                <li className="flex items-center gap-3">
                  <Mail className="size-4 text-[#c9a96e]" />
                  <a href={`mailto:${site.email}`} className="hover:text-[#f5f0eb]">{site.email}</a>
                </li>
              )}
              {site.telefono && (
                <li className="flex items-center gap-3">
                  <Phone className="size-4 text-[#c9a96e]" />
                  <a href={`tel:${site.telefono}`} className="hover:text-[#f5f0eb]">{site.telefono}</a>
                </li>
              )}
              {site.indirizzo && (
                <li className="flex items-center gap-3">
                  <MapPin className="size-4 text-[#c9a96e]" />
                  {site.indirizzo}
                </li>
              )}
            </ul>
            <div className="mt-10 flex gap-5">
              {social.instagram && (
                <Link href={social.instagram} target="_blank" rel="noopener noreferrer" className="text-[#9a8f82] hover:text-[#c9a96e]">
                  <Instagram className="size-5" />
                </Link>
              )}
              {social.facebook && (
                <Link href={social.facebook} target="_blank" rel="noopener noreferrer" className="text-[#9a8f82] hover:text-[#c9a96e]">
                  <Facebook className="size-5" />
                </Link>
              )}
              {social.linkedin && (
                <Link href={social.linkedin} target="_blank" rel="noopener noreferrer" className="text-[#9a8f82] hover:text-[#c9a96e]">
                  <Linkedin className="size-5" />
                </Link>
              )}
            </div>
          </div>
          <div className="border border-white/10 bg-[#141210] p-8">
            <TenantContactForm siteSlug={site.siteSlug} servizi={site.servizi} />
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-10 text-center text-xs text-[#6b635a]">
        © {new Date().getFullYear()} {site.nomeAttivita} — Powered by GESTA
      </footer>

      {showAiChat && <AiChatWidget siteSlug={site.siteSlug} />}
    </div>
  );
}
