import Image from "next/image";
import Link from "next/link";
import {
  Instagram,
  Facebook,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { AiChatWidget } from "@/components/site/ai-chat-widget";
import { TenantContactForm } from "@/components/site/tenant-contact-form";
import { TenantBookingForm } from "@/components/site/tenant-booking-form";
import type { SiteTemplateProps } from "@/site-templates/types";

/** Layout base — modifica in src/site-templates/generic/template.tsx */
export function GenericTemplate({
  site,
  availabilityHint = null,
  showBooking = true,
  showAiChat = true,
}: SiteTemplateProps) {
  const social = site.social;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/40 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <p className="text-lg font-semibold tracking-tight">
            {site.nomeAttivita}
          </p>
          <nav className="hidden gap-6 text-sm text-muted-foreground sm:flex">
            <a href="#servizi">Servizi</a>
            {showBooking && <a href="#prenota">Prenota</a>}
            <a href="#contatti">Contatti</a>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        {site.heroImmagineUrl && (
          <div className="absolute inset-0">
            <Image
              src={site.heroImmagineUrl}
              alt=""
              fill
              className="object-cover opacity-30"
              priority
              unoptimized
            />
          </div>
        )}
        <div className="relative mx-auto max-w-5xl px-6 py-24 sm:py-32">
          <p className="text-sm font-medium uppercase tracking-widest text-primary">
            {site.categoria ?? "Professionista"}
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            {site.heroTitolo}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            {site.heroSottotitolo}
          </p>
          <a
            href="#contatti"
            className="mt-8 inline-flex rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
          >
            Richiedi un preventivo
          </a>
        </div>
      </section>

      {site.servizi.length > 0 && (
        <section id="servizi" className="border-t border-border/40 py-20">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-2xl font-bold">Servizi</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {site.servizi.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-border/60 bg-secondary/30 p-6"
                >
                  <h3 className="font-semibold">{s.nome}</h3>
                  {s.prezzo && (
                    <p className="mt-1 text-sm text-primary">{s.prezzo}</p>
                  )}
                  <p className="mt-3 text-sm text-muted-foreground">
                    {s.descrizione}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {site.aboutTesto && (
        <section id="chi-siamo" className="border-t border-border/40 py-20">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="text-2xl font-bold">Chi siamo</h2>
            <p className="mt-6 whitespace-pre-wrap leading-relaxed text-muted-foreground">
              {site.aboutTesto}
            </p>
          </div>
        </section>
      )}

      {showBooking && (
        <section id="prenota" className="border-t border-border/40 py-20">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="text-2xl font-bold">Prenota un appuntamento</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Scegli data e ora. La richiesta viene registrata nel calendario del
              professionista.
            </p>
            <div className="mt-6 rounded-2xl border border-border/60 bg-secondary/20 p-6">
              <TenantBookingForm
                siteSlug={site.siteSlug}
                availabilityHint={availabilityHint}
              />
            </div>
          </div>
        </section>
      )}

      <section id="contatti" className="border-t border-border/40 py-20">
        <div className="mx-auto grid max-w-5xl gap-12 px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold">Contatti</h2>
            <ul className="mt-6 space-y-4 text-sm text-muted-foreground">
              {site.email && (
                <li className="flex items-center gap-3">
                  <Mail className="size-4 text-primary" />
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
              )}
              {site.telefono && (
                <li className="flex items-center gap-3">
                  <Phone className="size-4 text-primary" />
                  <a href={`tel:${site.telefono}`}>{site.telefono}</a>
                </li>
              )}
              {site.indirizzo && (
                <li className="flex items-center gap-3">
                  <MapPin className="size-4 text-primary" />
                  {site.indirizzo}
                </li>
              )}
            </ul>
            <div className="mt-8 flex gap-4">
              {social.instagram && (
                <Link href={social.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                  <Instagram className="size-5" />
                </Link>
              )}
              {social.facebook && (
                <Link href={social.facebook} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                  <Facebook className="size-5" />
                </Link>
              )}
              {social.linkedin && (
                <Link href={social.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                  <Linkedin className="size-5" />
                </Link>
              )}
            </div>
          </div>
          <div className="rounded-2xl border border-border/60 bg-secondary/20 p-6">
            <TenantContactForm siteSlug={site.siteSlug} servizi={site.servizi} />
          </div>
        </div>
      </section>

      <footer className="border-t border-border/40 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {site.nomeAttivita} — Powered by GESTA
      </footer>

      {showAiChat && <AiChatWidget siteSlug={site.siteSlug} />}
    </div>
  );
}
