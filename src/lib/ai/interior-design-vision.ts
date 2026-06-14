import "server-only";

import OpenAI from "openai";
import { VALUATION_ESTIMATE_DISCLAIMER } from "@/modules/opportunity-radar/services/radar-data-policy";
import type {
  InteriorDesignAnalysis,
  InteriorDesignSuggestions,
  RealEstateListing,
} from "@/modules/opportunity-radar/types";

const MAX_IMAGES = 4;

type VisionPayload = {
  aestheticSummary: string | null;
  designPotentialScore: number | null;
  homeStagingScore: number | null;
  commercialOpportunityScore: number | null;
  scoreRationale: string[];
  recommendedStyle: string | null;
  priorityInterventions: string[];
  colorPalette: string[];
  materials: string[];
  lighting: string[];
  investmentLevel: string | null;
  perceivedValueIncrease: string | null;
  commercialAppeal: string | null;
  photoAppeal: string | null;
  saleVelocity: string | null;
  sellableServices: string[];
};

function getClient(): OpenAI | null {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function priorityFromScores(
  d: number | null,
  s: number | null,
  c: number | null
): "alta" | "media" | "bassa" | null {
  if (d == null || s == null || c == null) return null;
  const avg = (d + s + c) / 3;
  if (avg >= 70) return "alta";
  if (avg >= 45) return "media";
  return "bassa";
}

function parseVisionJson(raw: string): VisionPayload | null {
  try {
    const cleaned = raw.replace(/```json\n?|\n?```/g, "").trim();
    const data = JSON.parse(cleaned) as VisionPayload;
    return data;
  } catch {
    return null;
  }
}

/**
 * Analisi visiva su fotografie reali dell'annuncio.
 * Non analizza se non ci sono URL immagine verificabili.
 */
export async function analyzeInteriorDesignPhotos(
  listing: RealEstateListing,
  baseAnalysis: InteriorDesignAnalysis
): Promise<InteriorDesignAnalysis> {
  const urls = (listing.imageUrls ?? []).slice(0, MAX_IMAGES);
  if (urls.length === 0) return baseAnalysis;

  const client = getClient();
  if (!client) return baseAnalysis;

  const model = process.env.OPENAI_MODEL ?? "gpt-4o";

  const prompt = `Sei un esperto interior designer. Analizza SOLO ciò che è visibile nelle fotografie reali di questo annuncio immobiliare verificato.
NON inventare stanze, arredi o caratteristiche non visibili nelle foto.
Se non puoi valutare un aspetto, usa null.

Immobile: ${listing.title}
Tipologia: ${listing.propertyType}
Zona: ${listing.zone}

Rispondi SOLO con JSON valido:
{
  "aestheticSummary": "sintesi professionale in italiano o null",
  "designPotentialScore": 0-100 o null,
  "homeStagingScore": 0-100 o null,
  "commercialOpportunityScore": 0-100 o null,
  "scoreRationale": ["motivazione basata su ciò che vedi"],
  "recommendedStyle": "stringa o null",
  "priorityInterventions": ["interventi"],
  "colorPalette": ["colori"],
  "materials": ["materiali"],
  "lighting": ["illuminazione"],
  "investmentLevel": "basso|medio|alto o null",
  "perceivedValueIncrease": "stima indicativa testuale o null",
  "commercialAppeal": "stringa o null",
  "photoAppeal": "stringa o null",
  "saleVelocity": "stringa o null",
  "sellableServices": ["servizi vendibili"]
}`;

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            ...urls.map((url) => ({
              type: "image_url" as const,
              image_url: { url, detail: "low" as const },
            })),
          ],
        },
      ],
      temperature: 0.3,
      max_tokens: 1200,
    });

    const content = completion.choices[0]?.message?.content?.trim();
    if (!content) return baseAnalysis;

    const vision = parseVisionJson(content);
    if (!vision) return baseAnalysis;

    const designScore =
      vision.designPotentialScore != null
        ? clamp(vision.designPotentialScore)
        : baseAnalysis.designPotentialScore;
    const stagingScore =
      vision.homeStagingScore != null
        ? clamp(vision.homeStagingScore)
        : baseAnalysis.homeStagingScore;
    const commercialScore =
      vision.commercialOpportunityScore != null
        ? clamp(vision.commercialOpportunityScore)
        : baseAnalysis.commercialOpportunityScore;

    const suggestions: InteriorDesignSuggestions | null =
      vision.recommendedStyle ||
      vision.priorityInterventions?.length ||
      vision.colorPalette?.length
        ? {
            recommendedStyle: vision.recommendedStyle,
            priorityInterventions: vision.priorityInterventions ?? [],
            colorPalette: vision.colorPalette ?? [],
            materials: vision.materials ?? [],
            lighting: vision.lighting ?? [],
            investmentLevel: vision.investmentLevel,
          }
        : null;

    return {
      designPotentialScore: designScore,
      homeStagingScore: stagingScore,
      commercialOpportunityScore: commercialScore,
      commercialPriority: priorityFromScores(
        designScore,
        stagingScore,
        commercialScore
      ),
      aestheticSummary: vision.aestheticSummary,
      photoAnalysisPerformed: true,
      scoreBasedOn: "foto-verificate",
      scoreRationale: [
        "Analisi basata su fotografie reali dell'annuncio verificato.",
        ...(vision.scoreRationale ?? []),
      ],
      valuationEstimate: {
        perceivedValueIncrease: vision.perceivedValueIncrease,
        commercialAppeal: vision.commercialAppeal,
        photoAppeal: vision.photoAppeal,
        saleVelocity: vision.saleVelocity,
        disclaimer: VALUATION_ESTIMATE_DISCLAIMER,
        isEstimate: true,
      },
      designSuggestions: suggestions,
      sellableServices:
        vision.sellableServices?.length > 0
          ? vision.sellableServices
          : baseAnalysis.sellableServices,
    };
  } catch {
    return baseAnalysis;
  }
}
