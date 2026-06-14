import { REAL_ESTATE_UNAVAILABLE_MESSAGE } from "@/modules/opportunity-radar/services/radar-data-policy";
import type {
  DataSourceMeta,
  RealEstateListing,
  RealEstateMarketReport,
  RealEstateRadarResult,
} from "@/modules/opportunity-radar/types";

const UNAVAILABLE: RealEstateRadarResult = {
  available: false,
  message: REAL_ESTATE_UNAVAILABLE_MESSAGE,
  listings: [],
  marketReport: null,
  meta: null,
};

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidDate(value: string): boolean {
  const t = Date.parse(value);
  return Number.isFinite(t);
}

function isValidMeta(meta: DataSourceMeta | null | undefined): meta is DataSourceMeta {
  if (!meta?.source?.trim()) return false;
  if (!meta.updatedAt || !isValidDate(meta.updatedAt)) return false;
  if (!["alta", "media", "bassa"].includes(meta.reliability)) return false;
  if (!Number.isFinite(meta.listingsAnalyzed) || meta.listingsAnalyzed < 1) {
    return false;
  }
  return true;
}

function normalizeListing(raw: RealEstateListing): RealEstateListing | null {
  if (!raw.id?.trim()) return null;
  if (!raw.title?.trim()) return null;
  if (!raw.address?.trim()) return null;
  if (!raw.zone?.trim()) return null;
  if (!raw.source?.trim()) return null;
  if (!raw.sourceUrl?.trim() || !isHttpUrl(raw.sourceUrl)) return null;
  if (!raw.propertyType?.trim()) return null;
  if (!raw.publishedAt || !isValidDate(raw.publishedAt)) return null;
  if (!Number.isFinite(raw.price) || raw.price <= 0) return null;
  if (!Number.isFinite(raw.surfaceSqm) || raw.surfaceSqm <= 0) return null;

  const pricePerSqm =
    Number.isFinite(raw.pricePerSqm) && raw.pricePerSqm > 0
      ? raw.pricePerSqm
      : Math.round(raw.price / raw.surfaceSqm);

  const imageUrls = (raw.imageUrls ?? [])
    .filter((u): u is string => typeof u === "string" && isHttpUrl(u.trim()))
    .map((u) => u.trim());

  return {
    ...raw,
    pricePerSqm,
    comparisonNote: raw.comparisonNote?.trim() || undefined,
    description: raw.description?.trim() || undefined,
    imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
    furnished: typeof raw.furnished === "boolean" ? raw.furnished : null,
    daysOnMarket:
      raw.daysOnMarket != null && Number.isFinite(raw.daysOnMarket)
        ? raw.daysOnMarket
        : null,
    yearBuilt:
      raw.yearBuilt != null && Number.isFinite(raw.yearBuilt)
        ? raw.yearBuilt
        : null,
    condition: raw.condition?.trim() || undefined,
  };
}

function normalizeMarketReport(
  report: RealEstateMarketReport | null | undefined,
  listingsCount: number
): RealEstateMarketReport | null {
  if (!report?.zone?.trim()) return null;
  if (!isValidMeta(report.meta)) return null;

  const avgPricePerSqm =
    report.avgPricePerSqm != null &&
    Number.isFinite(report.avgPricePerSqm) &&
    report.avgPricePerSqm > 0
      ? report.avgPricePerSqm
      : null;

  const listingsCountValid =
    Number.isFinite(report.listingsCount) && report.listingsCount > 0
      ? report.listingsCount
      : listingsCount;

  if (listingsCountValid < listingsCount) return null;

  return {
    zone: report.zone.trim(),
    avgPricePerSqm,
    listingsCount: listingsCountValid,
    demandSupplyNote: report.demandSupplyNote?.trim() || null,
    trendNote: report.trendNote?.trim() || null,
    investmentOpportunities: Array.isArray(report.investmentOpportunities)
      ? report.investmentOpportunities.filter((s) => typeof s === "string" && s.trim())
      : [],
    meta: report.meta,
  };
}

/**
 * Valida la risposta API. Se i dati non sono verificabili, restituisce unavailable.
 * Priorità: accuratezza > completezza — nessun risultato parziale o dubbio.
 */
export function validateRealEstateResponse(
  raw: RealEstateRadarResult
): RealEstateRadarResult {
  if (!raw.available) return UNAVAILABLE;
  if (!isValidMeta(raw.meta)) return UNAVAILABLE;

  const listings = (raw.listings ?? [])
    .map(normalizeListing)
    .filter((l): l is RealEstateListing => l !== null);

  if (listings.length === 0) return UNAVAILABLE;
  if (raw.meta.listingsAnalyzed < listings.length) return UNAVAILABLE;

  const marketReport = normalizeMarketReport(raw.marketReport, listings.length);

  return {
    available: true,
    listings,
    marketReport,
    meta: raw.meta,
  };
}

/** Controllo client-side: mostra risultati solo se verificabili */
export function hasVerifiableRealEstateData(
  result: RealEstateRadarResult | null | undefined
): boolean {
  return !!(
    result?.available &&
    result.meta?.source &&
    result.listings.length > 0 &&
    result.listings.every((l) => l.sourceUrl && l.title)
  );
}

export function emptyRealEstateResult(): RealEstateRadarResult {
  return { ...UNAVAILABLE };
}
