import "server-only";

import { fetchPropertyListings } from "@/modules/opportunity-radar/services/property-listing-provider";
import type {
  RealEstateRadarResult,
  RealEstateSearchParams,
} from "@/modules/opportunity-radar/types";

/** Radar Immobiliare — API dedicata o ricerca web su annunci pubblici. */
export async function searchRealEstateMarket(
  params: RealEstateSearchParams
): Promise<RealEstateRadarResult> {
  return fetchPropertyListings(params);
}
