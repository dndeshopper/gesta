import { VALUATION_ESTIMATE_DISCLAIMER } from "@/modules/opportunity-radar/services/radar-data-policy";
import type {
  InteriorDesignAnalysis,
  InteriorDesignProperty,
  RealEstateListing,
} from "@/modules/opportunity-radar/types";

const HIGH_PRIORITY_KEYWORDS = [
  "datato",
  "datata",
  "da ristrutturare",
  "ristrutturare",
  "vuoto",
  "vuota",
  "non arredato",
  "non arredata",
  "obsoleto",
  "obsoleta",
  "anni '60",
  "anni '70",
  "anni '80",
  "anni '90",
  "anni 60",
  "anni 70",
  "anni 80",
  "anni 90",
  "foto scadenti",
  "invenduto",
  "loft",
  "industriale",
];

const LOW_PRIORITY_KEYWORDS = [
  "ristrutturato",
  "ristrutturata",
  "moderno",
  "moderna",
  "design",
  "lusso",
  "di pregio",
  "arredato con gusto",
  "recentemente",
];

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function collectText(listing: RealEstateListing): string {
  return [listing.title, listing.description, listing.condition, listing.propertyType]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function keywordScore(text: string): {
  design: number;
  staging: number;
  commercial: number;
  rationale: string[];
} {
  let design = 40;
  let staging = 35;
  let commercial = 30;
  const rationale: string[] = [];

  for (const kw of HIGH_PRIORITY_KEYWORDS) {
    if (text.includes(kw)) {
      design += 8;
      staging += 7;
      commercial += 6;
      rationale.push(`Segnale annuncio verificato: "${kw}"`);
    }
  }

  for (const kw of LOW_PRIORITY_KEYWORDS) {
    if (text.includes(kw)) {
      design -= 10;
      staging -= 8;
      commercial -= 6;
      rationale.push(`Segnale di immobile già valorizzato: "${kw}"`);
    }
  }

  return { design, staging, commercial, rationale };
}

function priorityFromScores(
  design: number,
  staging: number,
  commercial: number
): "alta" | "media" | "bassa" {
  const avg = (design + staging + commercial) / 3;
  if (avg >= 70) return "alta";
  if (avg >= 45) return "media";
  return "bassa";
}

function sellableServices(
  priority: "alta" | "media" | "bassa",
  text: string
): string[] {
  const services = new Set<string>();
  if (priority !== "bassa") {
    services.add("Consulenza redesign");
    services.add("Home staging");
  }
  if (text.includes("vuot") || text.includes("non arredat")) {
    services.add("Progettazione arredi su misura");
  }
  if (text.includes("ristruttur")) {
    services.add("Coordinamento restyling post-ristrutturazione");
  }
  if (priority === "alta") {
    services.add("Valorizzazione immobiliare per vendita");
    services.add("Shooting fotografico post-intervento");
  }
  return [...services];
}

export function scoreFromListingMetadata(
  listing: RealEstateListing
): InteriorDesignAnalysis {
  const text = collectText(listing);
  const { design, staging, commercial, rationale } = keywordScore(text);

  if (listing.furnished === false) {
    rationale.push("Annuncio indica immobile non arredato — potenziale staging elevato");
  }

  if (listing.daysOnMarket != null && listing.daysOnMarket >= 90) {
    rationale.push(
      `Immobile sul mercato da ${listing.daysOnMarket} giorni (dato annuncio)`
    );
  }

  if (listing.yearBuilt != null && listing.yearBuilt <= 1995) {
    rationale.push(`Anno costruzione ${listing.yearBuilt} (dato annuncio)`);
  }

  const hasSignals = rationale.length > 0 || text.length > 10;

  if (!hasSignals) {
    return {
      designPotentialScore: null,
      homeStagingScore: null,
      commercialOpportunityScore: null,
      commercialPriority: null,
      aestheticSummary: null,
      photoAnalysisPerformed: false,
      scoreBasedOn: "non-disponibile",
      scoreRationale: [
        "Metadati annuncio insufficienti per una valutazione affidabile senza fotografie.",
      ],
      valuationEstimate: null,
      designSuggestions: null,
      sellableServices: [],
    };
  }

  let d = design;
  let s = staging;
  let c = commercial;

  if (listing.furnished === false) {
    s += 15;
    d += 10;
  }
  if (listing.daysOnMarket != null && listing.daysOnMarket >= 60) {
    c += 12;
    s += 8;
  }
  if (listing.yearBuilt != null && listing.yearBuilt <= 1990) {
    d += 10;
  }

  const designScore = clampScore(d);
  const stagingScore = clampScore(s);
  const commercialScore = clampScore(c);
  const priority = priorityFromScores(designScore, stagingScore, commercialScore);

  return {
    designPotentialScore: designScore,
    homeStagingScore: stagingScore,
    commercialOpportunityScore: commercialScore,
    commercialPriority: priority,
    aestheticSummary: null,
    photoAnalysisPerformed: false,
    scoreBasedOn: "metadati-annuncio",
    scoreRationale: [
      "Punteggi basati esclusivamente su metadati dell'annuncio verificato.",
      ...rationale,
    ],
    valuationEstimate: {
      perceivedValueIncrease:
        priority === "alta"
          ? "Potenziale incremento percepito medio-alto (stima indicativa)"
          : priority === "media"
            ? "Potenziale incremento percepito moderato (stima indicativa)"
            : "Potenziale incremento limitato (stima indicativa)",
      commercialAppeal:
        priority !== "bassa"
          ? "Miglioramento attrattività commerciale possibile con intervento mirato"
          : null,
      photoAppeal:
        listing.imageUrls?.length
          ? "Analisi fotografica disponibile su richiesta"
          : "Fotografie annuncio non disponibili per analisi visiva",
      saleVelocity:
        listing.daysOnMarket != null && listing.daysOnMarket >= 90
          ? "Staging potrebbe accelerare la vendita (stima indicativa)"
          : null,
      disclaimer: VALUATION_ESTIMATE_DISCLAIMER,
      isEstimate: true,
    },
    designSuggestions: null,
    sellableServices: sellableServices(priority, text),
  };
}

export function sortByOpportunityScore(
  properties: InteriorDesignProperty[]
): InteriorDesignProperty[] {
  return [...properties].sort((a, b) => {
    const scoreA = a.analysis.commercialOpportunityScore ?? 0;
    const scoreB = b.analysis.commercialOpportunityScore ?? 0;
    return scoreB - scoreA;
  });
}
