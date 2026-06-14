"use client";

import { SiteAiChatProvider } from "@/components/site/ai-chat-context";
import { AiChatWidget } from "@/components/site/ai-chat-widget";
import type { SiteContent } from "@/lib/data/site-content";
import { AboutSection } from "@/site-templates/marco-posata/AboutSection";
import { AiConsultationSection } from "@/site-templates/marco-posata/AiConsultationSection";
import { BookingSection } from "@/site-templates/marco-posata/BookingSection";
import { ClientAreaSection } from "@/site-templates/marco-posata/ClientAreaSection";
import { ContactSection } from "@/site-templates/marco-posata/ContactSection";
import { DEFAULT_ABOUT, MARCO_HERO_BG } from "@/site-templates/marco-posata/content";
import { FooterSection } from "@/site-templates/marco-posata/FooterSection";
import { HeroSection } from "@/site-templates/marco-posata/HeroSection";
import { PortfolioSection } from "@/site-templates/marco-posata/PortfolioSection";
import { ServicesSection } from "@/site-templates/marco-posata/ServicesSection";
import { StatsSection } from "@/site-templates/marco-posata/StatsSection";
import { TestimonialsSection } from "@/site-templates/marco-posata/TestimonialsSection";
import "./theme.css";

export type HomePageProps = {
  site: SiteContent;
  availabilityHint?: string | null;
  showCrm?: boolean;
  showBooking?: boolean;
  showAiChat?: boolean;
  showWebsite?: boolean;
};

export function HomePage({
  site,
  availabilityHint = null,
  showCrm = true,
  showBooking = true,
  showAiChat = true,
  showWebsite = true,
}: HomePageProps) {
  const heroImage = MARCO_HERO_BG;
  const heroParagraph =
    site.heroSottotitolo ||
    "Interior design su misura per trasformare ogni ambiente in un'esperienza di vita unica ed emozionante.";
  const aboutText = site.aboutTesto.trim() || DEFAULT_ABOUT;
  const bookingHref = showBooking ? "#prenota" : "#contatti";

  const page = (
    <div className="mp-root min-h-screen overflow-x-hidden">
      {/* Hero + Stats */}
      <section id="hero" className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <HeroSection
          heroImageUrl={heroImage}
          description={heroParagraph}
          bookingHref={bookingHref}
        />
        <StatsSection />
      </section>

      <AboutSection aboutText={aboutText} />
      {showAiChat && <AiConsultationSection />}
      {showBooking && (
        <BookingSection siteSlug={site.siteSlug} availabilityHint={availabilityHint} />
      )}
      {showWebsite && <ClientAreaSection />}
      <ServicesSection />
      <PortfolioSection />
      <TestimonialsSection />
      {showCrm && <ContactSection site={site} />}
      <FooterSection businessName={site.nomeAttivita} social={site.social} />

      {showAiChat && <AiChatWidget siteSlug={site.siteSlug} variant="luxury" />}
    </div>
  );

  if (showAiChat) {
    return (
      <SiteAiChatProvider siteSlug={site.siteSlug}>{page}</SiteAiChatProvider>
    );
  }

  return page;
}