import "server-only";

import { analyzeInteriorDesignPhotos } from "@/lib/ai/interior-design-vision";
import {
  scoreFromListingMetadata,
  sortByOpportunityScore,
} from "@/modules/opportunity-radar/services/interior-design-metadata-scoring";
import { fetchPropertyListings } from "@/modules/opportunity-radar/services/property-listing-provider";
import type {
  InteriorDesignProperty,
  InteriorDesignRadarResult,
  InteriorDesignSearchParams,
} from "@/modules/opportunity-radar/types";

const MAX_PHOTO_ANALYSIS = 3;

function passesMinScore(
  property: InteriorDesignProperty,
  minScore?: number
): boolean {
  if (minScore == null || minScore <= 0) return true;
  const score = property.analysis.commercialOpportunityScore;
  if (score == null) return false;
  return score >= minScore;
}

/** Radar Opportunità Interior Design™ */
export async function searchInteriorDesignOpportunities(
  params: InteriorDesignSearchParams
): Promise<InteriorDesignRadarResult> {
  try {
    const listingsResult = await fetchPropertyListings(params);

    if (!listingsResult.available || !listingsResult.meta) {
      return {
        available: false,
        message: listingsResult.message ?? "Nessun annuncio trovato per questa ricerca.",
        properties: [],
        meta: null,
      };
    }

    let properties: InteriorDesignProperty[] = listingsResult.listings.map(
      (listing) => ({
        ...listing,
        analysis: scoreFromListingMetadata(listing),
      })
    );

    properties = properties.filter((p) =>
      passesMinScore(p, params.minDesignScore)
    );

    if (properties.length === 0) {
      return {
        available: false,
        message:
          params.minDesignScore && params.minDesignScore > 0
            ? `Nessun immobile con score commerciale ≥ ${params.minDesignScore}.`
            : (listingsResult.message ?? "Nessun annuncio trovato per questa ricerca."),
        properties: [],
        meta: null,
      };
    }

    const withPhotos = properties.filter((p) => (p.imageUrls?.length ?? 0) > 0);
    if (
      params.analyzePhotos !== false &&
      process.env.OPENAI_API_KEY?.trim() &&
      withPhotos.length > 0
    ) {
      const toAnalyze = sortByOpportunityScore(withPhotos).slice(
        0,
        MAX_PHOTO_ANALYSIS
      );

      const analyzed = await Promise.all(
        toAnalyze.map(async (property) => {
          try {
            const analysis = await analyzeInteriorDesignPhotos(
              property,
              property.analysis
            );
            return { ...property, analysis };
          } catch {
            return property;
          }
        })
      );

      const analyzedIds = new Set(analyzed.map((p) => p.id));
      properties = sortByOpportunityScore([
        ...analyzed,
        ...properties.filter((p) => !analyzedIds.has(p.id)),
      ]);
    } else {
      properties = sortByOpportunityScore(properties);
    }

    return {
      available: true,
      properties,
      meta: listingsResult.meta,
    };
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Errore durante l'analisi";
    return {
      available: false,
      message: msg,
      properties: [],
      meta: null,
    };
  }
}
