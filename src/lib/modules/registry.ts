import dynamic from "next/dynamic";

import type { ComponentType } from "react";



import type { AnalyticsSummary } from "@/lib/data/analytics-types";

import type { DomainStatus } from "@/lib/data/types";



export type ModuleComponentProps = {

  slug: string;

  clientName: string;

  websiteUrl?: string;

  customDomain?: string | null;

  domainStatus?: DomainStatus;

  leads?: Record<string, unknown>[];

  appointments?: Record<string, unknown>[];

  bookingAvailability?: Record<string, unknown>[];

  aiConversations?: Record<string, unknown>[];

  siteContent?: Record<string, unknown> | null;

  automations?: Record<string, unknown>[];

  reviews?: Record<string, unknown>[];

  quotes?: Record<string, unknown>[];

  clientInvoices?: Record<string, unknown>[];

  marketingCampaigns?: Record<string, unknown>[];

  supportTickets?: Record<string, unknown>[];

  customModule?: Record<string, unknown> | null;

  analytics?: AnalyticsSummary | null;

  /** Solo admin in impersonificazione può modificare sito/template */
  canEditSite?: boolean;

};



const ModuleLoading = () => null;



const loaders: Record<string, ComponentType<ModuleComponentProps>> = {

  crm: dynamic(() => import("@/modules/crm/component"), { loading: ModuleLoading }),

  leads: dynamic(() => import("@/modules/crm/component"), { loading: ModuleLoading }),

  booking: dynamic(() => import("@/modules/booking/component"), { loading: ModuleLoading }),

  calendar: dynamic(() => import("@/modules/booking/component"), { loading: ModuleLoading }),

  "ai-assistant": dynamic(() => import("@/modules/ai-assistant/component"), { loading: ModuleLoading }),

  "opportunity-radar": dynamic(() => import("@/modules/opportunity-radar/component"), {
    loading: ModuleLoading,
  }),

  reviews: dynamic(() => import("@/modules/reviews/component"), { loading: ModuleLoading }),

  whatsapp: dynamic(() => import("@/modules/whatsapp/component"), { loading: ModuleLoading }),

  automations: dynamic(() => import("@/modules/automations/component"), { loading: ModuleLoading }),

  website: dynamic(() => import("@/modules/website/component"), { loading: ModuleLoading }),

  quotes: dynamic(() => import("@/modules/quotes/component"), { loading: ModuleLoading }),

  invoices: dynamic(() => import("@/modules/invoices/component"), { loading: ModuleLoading }),

  analytics: dynamic(() => import("@/modules/analytics/component"), { loading: ModuleLoading }),

  marketing: dynamic(() => import("@/modules/marketing/component"), { loading: ModuleLoading }),

  "support-tickets": dynamic(() => import("@/modules/support-tickets/component"), {

    loading: ModuleLoading,

  }),

};



const CustomModule = dynamic(() => import("@/modules/custom/component"), {

  loading: ModuleLoading,

});



const GenericModule = dynamic(() => import("@/modules/generic/component"), {

  loading: ModuleLoading,

});



export function resolveModuleComponent(

  slug: string

): ComponentType<ModuleComponentProps> | null {

  if (loaders[slug]) return loaders[slug];

  if (slug.startsWith("custom")) return CustomModule;

  return GenericModule;

}

