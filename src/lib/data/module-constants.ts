export const QUOTE_STATI = [
  "bozza",
  "inviato",
  "accettato",
  "rifiutato",
] as const;
export type QuoteStato = (typeof QUOTE_STATI)[number];

export const INVOICE_STATI = [
  "bozza",
  "inviata",
  "pagata",
  "scaduta",
] as const;
export type InvoiceStato = (typeof INVOICE_STATI)[number];

export const TICKET_STATI = ["aperto", "in_lavorazione", "chiuso"] as const;
export type TicketStato = (typeof TICKET_STATI)[number];

export const TICKET_PRIORITA = ["bassa", "normale", "alta"] as const;
export type TicketPriorita = (typeof TICKET_PRIORITA)[number];

export const CAMPAIGN_STATI = ["bozza", "attiva", "completata"] as const;
export type CampaignStato = (typeof CAMPAIGN_STATI)[number];

export const CAMPAIGN_CANALI = ["email", "social", "sms", "whatsapp"] as const;
export type CampaignCanale = (typeof CAMPAIGN_CANALI)[number];

export function isQuoteStato(v: string): v is QuoteStato {
  return QUOTE_STATI.includes(v as QuoteStato);
}
export function isInvoiceStato(v: string): v is InvoiceStato {
  return INVOICE_STATI.includes(v as InvoiceStato);
}
export function isTicketStato(v: string): v is TicketStato {
  return TICKET_STATI.includes(v as TicketStato);
}
export function isTicketPriorita(v: string): v is TicketPriorita {
  return TICKET_PRIORITA.includes(v as TicketPriorita);
}
export function isCampaignStato(v: string): v is CampaignStato {
  return CAMPAIGN_STATI.includes(v as CampaignStato);
}
export function isCampaignCanale(v: string): v is CampaignCanale {
  return CAMPAIGN_CANALI.includes(v as CampaignCanale);
}
