import "server-only";

import {
  buildWebSearchMeta,
  extractListingsFromWebHits,
} from "@/modules/opportunity-radar/services/extract-listings-from-web";
import { resolveSearchCities } from "@/modules/opportunity-radar/services/italian-city-resolver";
import { searchIdealistaListings } from "@/modules/opportunity-radar/services/portal-idealista-search";
import { searchSubitoListings } from "@/modules/opportunity-radar/services/portal-subito-search";
import { fetchPropertyApiRaw } from "@/modules/opportunity-radar/services/property-api-client";
import { searchWebPropertyListings } from "@/modules/opportunity-radar/services/web-listing-search";
import { validateRealEstateResponse } from "@/modules/opportunity-radar/services/validate-real-estate-response";
import type {
  DataSourceMeta,
  RealEstateMarketReport,
  RealEstateRadarResult,
  RealEstateListing,
  RealEstateSearchParams,
} from "@/modules/opportunity-radar/types";

const NO_RESULTS_MESSAGE = "Nessun annuncio trovato per questa ricerca.";
const MAX_LISTINGS_MULTI_CITY = 40;

function buildPortalMeta(count: number, source: string): DataSourceMeta {
  return {
    updatedAt: new Date().toISOString(),
    source,
    reliability: "alta",
    listingsAnalyzed: count,
  };
}

function buildWebMarketReport(
  listings: RealEstateListing[],
  zone: string,
  meta: DataSourceMeta
): RealEstateMarketReport | null {
  if (listings.length === 0) return null;

  const withMetrics = listings.filter((l) => l.price > 0 && l.surfaceSqm > 0);
  const avgPricePerSqm =
    withMetrics.length > 0
      ? Math.round(
          withMetrics.reduce((s, l) => s + l.price / l.surfaceSqm, 0) /
            withMetrics.length
        )
      : null;

  return {
    zone,
    avgPricePerSqm,
    listingsCount: listings.length,
    demandSupplyNote:
      withMetrics.length > 0
        ? `Media €/mq calcolata su ${withMetrics.length} annunci con prezzo e metratura disponibili.`
        : "Prezzo al mq non calcolabile dai dati disponibili negli annunci trovati.",
    trendNote: null,
    investmentOpportunities: [],
    meta,
  };
}

function resultFromListings(
  listings: RealEstateListing[],
  meta: DataSourceMeta,
  zone: string
): RealEstateRadarResult {
  return {
    available: true,
    listings,
    marketReport: buildWebMarketReport(listings, zone, meta),
    meta,
  };
}

async function searchViaPortals(
  params: RealEstateSearchParams
): Promise<RealEstateRadarResult> {
  const zone = params.zona?.trim() ?? "";

  const [subito, idealista] = await Promise.all([
    searchSubitoListings(params),
    searchIdealistaListings(params),
  ]);

  const merged = new Map<string, RealEstateListing>();
  for (const l of [...subito, ...idealista]) {
    if (!merged.has(l.sourceUrl)) merged.set(l.sourceUrl, l);
  }

  const listings = [...merged.values()].slice(0, 20);

  if (listings.length === 0) {
    return {
      available: false,
      message: NO_RESULTS_MESSAGE,
      listings: [],
      marketReport: null,
      meta: null,
    };
  }

  const sources = [...new Set(listings.map((l) => l.source))].join(", ");
  return resultFromListings(
    listings,
    buildPortalMeta(
      listings.length,
      `Appartamenti da privati — portali pubblici (${sources})`
    ),
    zone
  );
}

async function searchViaWeb(
  params: RealEstateSearchParams
): Promise<RealEstateRadarResult> {
  try {
    const hits = await searchWebPropertyListings(params);
    const listings = await extractListingsFromWebHits(hits, params);

    if (listings.length === 0) {
      return {
        available: false,
        message: NO_RESULTS_MESSAGE,
        listings: [],
        marketReport: null,
        meta: null,
      };
    }

    const meta = buildWebSearchMeta(listings.length);
    return resultFromListings(listings, meta, params.zona?.trim() ?? "");
  } catch {
    return {
      available: false,
      message: NO_RESULTS_MESSAGE,
      listings: [],
      marketReport: null,
      meta: null,
    };
  }
}

async function fetchPropertyListingsForCity(
  params: RealEstateSearchParams
): Promise<RealEstateRadarResult> {
  const apiRaw = await fetchPropertyApiRaw(params);
  if (apiRaw) {
    const validated = validateRealEstateResponse(apiRaw);
    if (validated.available) return validated;
  }

  const portalResult = await searchViaPortals(params);
  if (portalResult.available) return portalResult;

  return await searchViaWeb(params);
}

function mergeMultiCityResults(
  results: RealEstateRadarResult[],
  zoneLabel: string
): RealEstateRadarResult {
  const merged = new Map<string, RealEstateListing>();
  let totalAnalyzed = 0;

  for (const result of results) {
    if (!result.available) continue;
    totalAnalyzed += result.meta?.listingsAnalyzed ?? result.listings.length;
    for (const listing of result.listings) {
      if (!merged.has(listing.sourceUrl)) merged.set(listing.sourceUrl, listing);
    }
  }

  const listings = [...merged.values()].slice(0, MAX_LISTINGS_MULTI_CITY);
  if (listings.length === 0) {
    return {
      available: false,
      message: NO_RESULTS_MESSAGE,
      listings: [],
      marketReport: null,
      meta: null,
    };
  }

  const meta = buildPortalMeta(
    totalAnalyzed,
    `Appartamenti da privati — ${zoneLabel}`
  );

  return resultFromListings(listings, meta, zoneLabel);
}

/**
 * Recupera annunci: API → portali diretti (Subito/Idealista) → ricerca web.
 */
export async function fetchPropertyListings(
  params: RealEstateSearchParams
): Promise<RealEstateRadarResult> {
  try {
    const cities = resolveSearchCities(params);
    if (cities.length === 0) {
      return {
        available: false,
        message: "Inserisci almeno una città.",
        listings: [],
        marketReport: null,
        meta: null,
      };
    }

    if (cities.length === 1) {
      return fetchPropertyListingsForCity({ ...params, zona: cities[0] });
    }

    const perCity = await Promise.all(
      cities.map((city) =>
        fetchPropertyListingsForCity({ ...params, zona: city })
      )
    );

    return mergeMultiCityResults(perCity, cities.join(", "));
  } catch {
    return {
      available: false,
      message: NO_RESULTS_MESSAGE,
      listings: [],
      marketReport: null,
      meta: null,
    };
  }
}
