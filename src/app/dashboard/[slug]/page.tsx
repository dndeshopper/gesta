import { notFound } from "next/navigation";

import { getCurrentUser, isImpersonating } from "@/lib/data/access";

import { loadModulePageData } from "@/lib/data/module-data";

import { getEnabledSlugs } from "@/lib/data/modules";

import { ModuleRenderer } from "@/components/dashboard/module-renderer";



export default async function ModulePage({

  params,

}: {

  params: Promise<{ slug: string }>;

}) {

  const { slug } = await params;

  const user = await getCurrentUser();

  if (!user) notFound();



  const enabled = await getEnabledSlugs(user.id);

  if (!enabled.has(slug)) notFound();



  const [data, canEditSite] = await Promise.all([
    loadModulePageData(user.id, slug),
    isImpersonating(),
  ]);

  return (

    <ModuleRenderer

      slug={slug}

      clientName={user.azienda.nomeAttivita}

      websiteUrl={user.azienda.websiteUrl ?? undefined}

      customDomain={user.azienda.customDomain}

      domainStatus={user.azienda.domainStatus}

      leads={data.leads}

      appointments={data.appointments}

      bookingAvailability={data.bookingAvailability}

      aiConversations={data.aiConversations}

      siteContent={data.siteContent as Record<string, unknown> | null}

      automations={data.automations}

      reviews={data.reviews}

      quotes={data.quotes}

      clientInvoices={data.clientInvoices}

      marketingCampaigns={data.marketingCampaigns}

      supportTickets={data.supportTickets}

      customModule={data.customModule}

      analytics={data.analytics}

      canEditSite={canEditSite}

    />

  );

}

