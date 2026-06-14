"use client";



import { resolveModuleComponent } from "@/lib/modules/registry";

import type { AnalyticsSummary } from "@/lib/data/analytics-types";

import type { DomainStatus } from "@/lib/data/types";



type DbRow = Record<string, unknown>;



export function ModuleRenderer({

  slug,

  clientName,

  websiteUrl,

  customDomain,

  domainStatus,

  leads = [],

  appointments = [],

  bookingAvailability = [],

  aiConversations = [],

  siteContent = null,

  automations = [],

  reviews = [],

  quotes = [],

  clientInvoices = [],

  marketingCampaigns = [],

  supportTickets = [],

  customModule = null,

  analytics = null,

  canEditSite = false,

}: {

  slug: string;

  clientName: string;

  websiteUrl?: string;

  customDomain?: string | null;

  domainStatus?: DomainStatus;

  leads?: DbRow[];

  appointments?: DbRow[];

  bookingAvailability?: DbRow[];

  aiConversations?: DbRow[];

  siteContent?: DbRow | null;

  automations?: DbRow[];

  reviews?: DbRow[];

  quotes?: DbRow[];

  clientInvoices?: DbRow[];

  marketingCampaigns?: DbRow[];

  supportTickets?: DbRow[];

  customModule?: DbRow | null;

  analytics?: AnalyticsSummary | null;

  canEditSite?: boolean;

}) {

  const Component = resolveModuleComponent(slug);



  if (!Component) {

    return (

      <p className="text-sm text-muted-foreground">

        Nessun componente registrato per il modulo &ldquo;{slug}&rdquo;.

      </p>

    );

  }



  return (

    <Component

      slug={slug}

      clientName={clientName}

      websiteUrl={websiteUrl}

      customDomain={customDomain}

      domainStatus={domainStatus}

      leads={leads}

      appointments={appointments}

      bookingAvailability={bookingAvailability}

      aiConversations={aiConversations}

      siteContent={siteContent}

      automations={automations}

      reviews={reviews}

      quotes={quotes}

      clientInvoices={clientInvoices}

      marketingCampaigns={marketingCampaigns}

      supportTickets={supportTickets}

      customModule={customModule}

      analytics={analytics}

      canEditSite={canEditSite}

    />

  );

}

