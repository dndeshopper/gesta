/** Politica dati Radar Immobiliare — vincoli obbligatori */

export const ACCURACY_FIRST_PRINCIPLE =
  "In caso di conflitto tra completezza e accuratezza, si privilegia sempre l'accuratezza. Meglio nessun risultato che dati inventati o non verificabili.";

export const REAL_ESTATE_UNAVAILABLE_MESSAGE =
  "Dati di mercato non disponibili o non verificabili per questa ricerca.";

export const DEMO_DATA_LABEL =
  "Dati dimostrativi — non rappresentano immobili, prezzi o statistiche reali.";

export const RADAR_IMMOBILIARE_RULES = [
  ACCURACY_FIRST_PRINCIPLE,
  "Solo appartamenti inseriti da privati — escluse agenzie immobiliari.",
  "Non inventare mai prezzi, immobili, rendimenti o statistiche di mercato.",
  "Mostrare solo informazioni da fonti reali e verificabili.",
  "Indicare sempre data aggiornamento, fonte, affidabilità e numero annunci analizzati.",
  "Le stime devono essere esplicitamente etichettate come stime.",
] as const;

export const INTERIOR_DESIGN_UNAVAILABLE_MESSAGE =
  "Dati non disponibili o non verificabili.";

export const VALUATION_ESTIMATE_DISCLAIMER =
  "Le stime sono indicative e non costituiscono valutazioni immobiliari ufficiali.";

export const RADAR_INTERIOR_DESIGN_RULES = [
  ACCURACY_FIRST_PRINCIPLE,
  "Solo appartamenti inseriti da privati — escluse agenzie immobiliari.",
  "Individuare immobili reali con potenziale commerciale per interior design e home staging.",
  "Analisi estetica solo su fotografie reali fornite dall'annuncio verificato.",
  "Non inventare immobili, prezzi, fotografie o statistiche di mercato.",
  "Le stime di valorizzazione sono sempre indicative e etichettate come tali.",
] as const;

export function isRealEstateProfession(
  profession: string | null | undefined
): boolean {
  return profession === "immobiliare";
}

export function isInteriorDesignProfession(
  profession: string | null | undefined
): boolean {
  return profession === "interior-designer" || profession === "architetto";
}

/** Professioni che usano solo dati immobiliari verificati (no mock). */
export function usesVerifiedPropertyDataOnly(
  profession: string | null | undefined
): boolean {
  return isRealEstateProfession(profession) || isInteriorDesignProfession(profession);
}

export const ALLOWED_REAL_ESTATE_SOURCES = [
  "Subito.it e Idealista.it (annunci pubblici)",
  "Ricerca web su portali immobiliari",
  "API immobiliari integrate (opzionale)",
] as const;

export const WEB_SEARCH_FALLBACK_NOTE =
  "Il radar recupera solo appartamenti inseriti da privati (no agenzie) da Subito.it e altri portali pubblici.";

export const PRIVATE_SELLERS_ONLY_NOTE =
  "Solo appartamenti in vendita da inserzionisti privati. Le inserzioni di agenzie immobiliari sono escluse.";
