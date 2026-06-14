import type { SiteContent } from "@/lib/data/site-content";

export const SITE_TEMPLATE_IDS = [
  "generic",
  "interior-designer",
  "marco-posata",
] as const;

export type SiteTemplateId = (typeof SITE_TEMPLATE_IDS)[number];

export type SiteTemplateMeta = {
  id: SiteTemplateId;
  label: string;
  description: string;
  /** Cartella sorgente per sviluppo in Cursor */
  folder: string;
};

export type SiteTemplateProps = {
  site: SiteContent;
  availabilityHint?: string | null;
  showCrm?: boolean;
  showBooking?: boolean;
  showAiChat?: boolean;
  showWebsite?: boolean;
};

export function isSiteTemplateId(value: string): value is SiteTemplateId {
  return (SITE_TEMPLATE_IDS as readonly string[]).includes(value);
}

export function normalizeSiteTemplateId(value: string | null | undefined): SiteTemplateId {
  if (value && isSiteTemplateId(value)) return value;
  return "generic";
}
