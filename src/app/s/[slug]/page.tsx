import { notFound } from "next/navigation";
import { getSiteContentBySlug } from "@/lib/data/site-content";
import {
  formatBookingAvailabilitySummary,
  getBookingAvailability,
} from "@/lib/data/records";
import { isModuleEnabledForUser } from "@/lib/data/modules";
import { resolveSiteTemplate } from "@/site-templates/registry";

export const dynamic = "force-dynamic";

export default async function ClientSitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const site = await getSiteContentBySlug(slug);
    if (!site) notFound();

    const [availability, crmOn, bookingOn, aiOn, websiteOn] = await Promise.all([
      getBookingAvailability(site.utenteId),
      isModuleEnabledForUser(site.utenteId, "crm"),
      isModuleEnabledForUser(site.utenteId, "booking"),
      isModuleEnabledForUser(site.utenteId, "ai-assistant"),
      isModuleEnabledForUser(site.utenteId, "website"),
    ]);
    const availabilityHint = bookingOn
      ? formatBookingAvailabilitySummary(availability)
      : null;

    const Template = resolveSiteTemplate(site.siteTemplate);

    return (
      <Template
        site={site}
        availabilityHint={availabilityHint}
        showCrm={crmOn}
        showBooking={bookingOn}
        showAiChat={aiOn}
        showWebsite={websiteOn}
      />
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Errore caricamento sito";
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-8">
        <div className="max-w-md rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center">
          <h1 className="text-lg font-semibold text-destructive">
            Sito non disponibile
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">{msg}</p>
          <p className="mt-4 text-xs text-muted-foreground">
            Esegui{" "}
            <code className="rounded bg-secondary px-1">
              supabase/setup-parte4-production-features.sql
            </code>{" "}
            nel SQL Editor di Supabase, poi ricarica.
          </p>
        </div>
      </div>
    );
  }
}
