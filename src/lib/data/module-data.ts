import "server-only";

import {
  getAiConversations,
  getAppointments,
  getAutomations,
  getBookingAvailability,
  getClientInvoices,
  getCustomModuleBySlug,
  getLeads,
  getMarketingCampaigns,
  getQuotes,
  getReviews,
  getSupportTickets,
  type AnalyticsSummary,
  getAnalyticsSummary,
} from "@/lib/data/records";
import { getSiteContentByUser } from "@/lib/data/site-content";

export type ModulePageData = {
  leads: Awaited<ReturnType<typeof getLeads>>;
  appointments: Awaited<ReturnType<typeof getAppointments>>;
  bookingAvailability: Awaited<ReturnType<typeof getBookingAvailability>>;
  aiConversations: Awaited<ReturnType<typeof getAiConversations>>;
  automations: Awaited<ReturnType<typeof getAutomations>>;
  reviews: Awaited<ReturnType<typeof getReviews>>;
  quotes: Awaited<ReturnType<typeof getQuotes>>;
  clientInvoices: Awaited<ReturnType<typeof getClientInvoices>>;
  marketingCampaigns: Awaited<ReturnType<typeof getMarketingCampaigns>>;
  supportTickets: Awaited<ReturnType<typeof getSupportTickets>>;
  customModule: Awaited<ReturnType<typeof getCustomModuleBySlug>>;
  siteContent: Awaited<ReturnType<typeof getSiteContentByUser>>;
  analytics: AnalyticsSummary | null;
};

const LEAD_SLUGS = new Set(["crm", "leads", "opportunity-radar", "quotes", "marketing", "analytics", "booking", "calendar"]);
const APPOINTMENT_SLUGS = new Set(["booking", "calendar", "analytics"]);
const AI_SLUGS = new Set(["ai-assistant", "analytics", "booking", "calendar"]);
const BOOKING_AVAIL_SLUGS = new Set(["booking", "calendar"]);
const AUTOMATION_SLUGS = new Set(["whatsapp", "automations", "analytics"]);

export async function loadModulePageData(
  utenteId: string,
  slug: string
): Promise<ModulePageData> {
  const isCustom = slug.startsWith("custom");

  const [
    leads,
    appointments,
    bookingAvailability,
    aiConversations,
    automations,
    reviews,
    quotes,
    clientInvoices,
    marketingCampaigns,
    supportTickets,
    customModule,
    siteContent,
    analytics,
  ] = await Promise.all([
    LEAD_SLUGS.has(slug) ? getLeads(utenteId) : Promise.resolve([]),
    APPOINTMENT_SLUGS.has(slug) ? getAppointments(utenteId) : Promise.resolve([]),
    BOOKING_AVAIL_SLUGS.has(slug)
      ? getBookingAvailability(utenteId)
      : Promise.resolve([]),
    AI_SLUGS.has(slug) ? getAiConversations(utenteId) : Promise.resolve([]),
    AUTOMATION_SLUGS.has(slug) ? getAutomations(utenteId) : Promise.resolve([]),
    slug === "reviews" || slug === "analytics"
      ? getReviews(utenteId)
      : Promise.resolve([]),
    slug === "quotes" || slug === "analytics"
      ? getQuotes(utenteId)
      : Promise.resolve([]),
    slug === "invoices" || slug === "analytics"
      ? getClientInvoices(utenteId)
      : Promise.resolve([]),
    slug === "marketing" || slug === "analytics"
      ? getMarketingCampaigns(utenteId)
      : Promise.resolve([]),
    slug === "support-tickets"
      ? getSupportTickets(utenteId)
      : Promise.resolve([]),
    isCustom ? getCustomModuleBySlug(utenteId, slug) : Promise.resolve(null),
    slug === "website" || slug === "ai-assistant"
      ? getSiteContentByUser(utenteId)
      : Promise.resolve(null),
    slug === "analytics" ? getAnalyticsSummary(utenteId) : Promise.resolve(null),
  ]);

  return {
    leads,
    appointments,
    bookingAvailability,
    aiConversations,
    automations,
    reviews,
    quotes,
    clientInvoices,
    marketingCampaigns,
    supportTickets,
    customModule,
    siteContent,
    analytics,
  };
}
