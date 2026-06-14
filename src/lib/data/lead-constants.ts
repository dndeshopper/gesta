export const LEAD_STATI = [
  "nuovo",
  "contattato",
  "trattativa",
  "cliente",
] as const;

export type LeadStato = (typeof LEAD_STATI)[number];

export function isLeadStato(value: string): value is LeadStato {
  return LEAD_STATI.includes(value as LeadStato);
}
