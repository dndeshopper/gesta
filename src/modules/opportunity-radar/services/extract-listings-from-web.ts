import "server-only";

import OpenAI from "openai";
import type {
  DataSourceMeta,
  RealEstateListing,
  RealEstateSearchParams,
} from "@/modules/opportunity-radar/types";
import type { WebSearchHit } from "@/modules/opportunity-radar/services/web-listing-search";

function hashId(url: string): string {
  let h = 0;
  for (let i = 0; i < url.length; i++) {
    h = (Math.imul(31, h) + url.charCodeAt(i)) | 0;
  }
  return `web-${Math.abs(h).toString(36)}`;
}

function extractPrice(text: string): number | null {
  const m = text.match(
    /€\s*([\d.]+(?:,\d+)?)|([\d.]+(?:,\d+)?)\s*€|(\d[\d.]*)\s*euro/i
  );
  if (!m) return null;
  const raw = (m[1] || m[2] || m[3]).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(raw);
  return Number.isFinite(n) && n > 1000 ? Math.round(n) : null;
}

function extractSurface(text: string): number | null {
  const m = text.match(/(\d+)\s*m[²2q]/i);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

const AGENCY_KEYWORDS = [
  "tecnocasa",
  "tempocasa",
  "gabetti",
  "remax",
  "re/max",
  "immobiliare srl",
  "mediazioni",
  "agenzia immobiliare",
  "affiliato",
  "sotheby",
  "engel & volkers",
  "coldwell",
];

function isLikelyAgencyListing(text: string): boolean {
  const t = text.toLowerCase();
  return AGENCY_KEYWORDS.some((kw) => t.includes(kw));
}

function isApartmentListing(text: string): boolean {
  const t = text.toLowerCase();
  if (t.includes("villa") || t.includes("ufficio") || t.includes("negozio")) {
    return false;
  }
  return (
    t.includes("appartament") ||
    t.includes("bilocale") ||
    t.includes("trilocale") ||
    t.includes("monolocale") ||
    t.includes("loft")
  );
}

function hitToListing(
  hit: WebSearchHit,
  params: RealEstateSearchParams
): RealEstateListing {
  const combined = `${hit.title} ${hit.snippet}`;
  const price = extractPrice(combined);
  const surfaceSqm = extractSurface(combined);
  const pricePerSqm =
    price != null && surfaceSqm != null && surfaceSqm > 0
      ? Math.round(price / surfaceSqm)
      : 0;

  return {
    id: hashId(hit.url),
    title: hit.title,
    address: params.zona?.trim() ?? "",
    zone: params.zona?.trim() ?? "",
    price: price ?? 0,
    pricePerSqm,
    surfaceSqm: surfaceSqm ?? 0,
    propertyType: "Appartamento",
    source: hit.source,
    sourceUrl: hit.url,
    publishedAt: new Date().toISOString(),
    description: hit.snippet || undefined,
  };
}

type AiExtracted = {
  sourceUrl: string;
  title?: string;
  description?: string;
  price?: number | null;
  surfaceSqm?: number | null;
  propertyType?: string | null;
};

async function enrichWithOpenAI(
  hits: WebSearchHit[],
  params: RealEstateSearchParams
): Promise<Map<string, AiExtracted>> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key || hits.length === 0) return new Map();

  const client = new OpenAI({ apiKey: key });
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  const payload = hits.map((h) => ({
    sourceUrl: h.url,
    title: h.title,
    snippet: h.snippet,
    source: h.source,
  }));

  try {
    const completion = await client.chat.completions.create({
      model,
      temperature: 0.1,
      max_tokens: 2000,
      messages: [
        {
          role: "system",
          content:
            "Estrai SOLO dati esplicitamente presenti nei risultati di ricerca web forniti. Non inventare prezzi, metrature o caratteristiche. Usa null per campi assenti.",
        },
        {
          role: "user",
          content: `Zona ricerca: ${params.zona ?? ""}
Risultati:
${JSON.stringify(payload, null, 2)}

Rispondi SOLO con JSON array:
[{"sourceUrl":"...","title":"...","description":"...","price":number|null,"surfaceSqm":number|null,"propertyType":"..."}]`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content?.trim();
    if (!raw) return new Map();

    const cleaned = raw.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(cleaned) as AiExtracted[] | AiExtracted;
    const list = Array.isArray(parsed) ? parsed : [parsed];
    const map = new Map<string, AiExtracted>();
    for (const item of list) {
      if (item?.sourceUrl) map.set(item.sourceUrl, item);
    }
    return map;
  } catch {
    return new Map();
  }
}

function mergeAiExtract(
  listing: RealEstateListing,
  ai: AiExtracted | undefined
): RealEstateListing {
  if (!ai) return listing;

  const price =
    ai.price != null && ai.price > 0 ? Math.round(ai.price) : listing.price;
  const surfaceSqm =
    ai.surfaceSqm != null && ai.surfaceSqm > 0
      ? Math.round(ai.surfaceSqm)
      : listing.surfaceSqm;

  return {
    ...listing,
    title: ai.title?.trim() || listing.title,
    description: ai.description?.trim() || listing.description,
    propertyType: ai.propertyType?.trim() || listing.propertyType,
    price,
    surfaceSqm,
    pricePerSqm:
      price > 0 && surfaceSqm > 0 ? Math.round(price / surfaceSqm) : listing.pricePerSqm,
  };
}

export function buildWebSearchMeta(count: number): DataSourceMeta {
  return {
    updatedAt: new Date().toISOString(),
    source: "Ricerca web — annunci pubblici (portali immobiliari)",
    reliability: "media",
    listingsAnalyzed: count,
  };
}

/** Converte risultati web in annunci strutturati (senza inventare dati). */
export async function extractListingsFromWebHits(
  hits: WebSearchHit[],
  params: RealEstateSearchParams
): Promise<RealEstateListing[]> {
  if (hits.length === 0) return [];

  const aiMap =
    hits.length <= 12 ? await enrichWithOpenAI(hits, params) : new Map();

  return hits
    .filter((hit) => {
      const text = `${hit.title} ${hit.snippet}`;
      if (isLikelyAgencyListing(text)) return false;
      return isApartmentListing(text) || text.toLowerCase().includes("privat");
    })
    .map((hit) => mergeAiExtract(hitToListing(hit, params), aiMap.get(hit.url)))
    .filter((l) => l.title && l.sourceUrl);
}
