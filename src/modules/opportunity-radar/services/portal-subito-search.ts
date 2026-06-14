import "server-only";

import { enrichListingsWithSubitoPhones } from "@/modules/opportunity-radar/services/portal-subito-contact";
import { resolveItalianCity } from "@/modules/opportunity-radar/services/italian-city-resolver";
import type { RealEstateListing, RealEstateSearchParams } from "@/modules/opportunity-radar/types";
import type { WebSearchHit } from "@/modules/opportunity-radar/services/web-listing-search";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

type SubitoFeature = {
  label?: string;
  values?: { key?: string; value?: string }[];
};

type SubitoAdvertiser = {
  name?: string;
  type?: number;
  company?: boolean;
  shopId?: string;
  shopName?: string;
  phone?: string;
};

type SubitoAd = {
  urn?: string;
  subject?: string;
  body?: string;
  date?: string;
  urls?: { default?: string };
  category?: { label?: string; friendlyName?: string };
  features?: Record<string, SubitoFeature>;
  advertiser?: SubitoAdvertiser;
  geo?: {
    town?: { value?: string };
    city?: { value?: string };
  };
  images?: { cdnBaseUrl?: string }[];
};

/** Solo inserzioni da privati (no agenzie). */
export function isPrivateSubitoAd(ad: SubitoAd): boolean {
  const adv = ad.advertiser;
  if (!adv) return false;
  if (adv.company === true) return false;
  if (adv.type === 1) return false;
  if (adv.shopId || adv.shopName) return false;
  return adv.type === 0 && adv.company === false;
}

function isApartmentAd(ad: SubitoAd): boolean {
  const cat = (
    ad.category?.friendlyName ??
    ad.category?.label ??
    ""
  ).toLowerCase();
  return cat.includes("appartament") || cat === "";
}

function buildSubitoUrl(params: RealEstateSearchParams): string | null {
  const zona = params.zona?.trim();
  if (!zona) return null;
  const resolved = resolveItalianCity(zona);
  if (!resolved) return null;
  const { city, region } = resolved;
  // advt=0 → solo inserzioni da privati (Subito)
  return `https://www.subito.it/annunci-${region}/vendita/appartamenti/${city}/?advt=0`;
}

function featureNumber(ad: SubitoAd, uri: string): number {
  const values = ad.features?.[uri]?.values;
  const key = values?.[0]?.key;
  if (!key) return 0;
  const n = parseInt(String(key).replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

function hashId(url: string): string {
  let h = 0;
  for (let i = 0; i < url.length; i++) {
    h = (Math.imul(31, h) + url.charCodeAt(i)) | 0;
  }
  return `subito-${Math.abs(h).toString(36)}`;
}

function parseSubitoAds(html: string): SubitoAd[] {
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) return [];
  try {
    const data = JSON.parse(match[1]) as {
      props?: { pageProps?: { initialState?: { items?: { originalList?: SubitoAd[] } } } };
    };
    return data.props?.pageProps?.initialState?.items?.originalList ?? [];
  } catch {
    return [];
  }
}

function adToListing(ad: SubitoAd, params: RealEstateSearchParams): RealEstateListing | null {
  const url = ad.urls?.default?.trim();
  const title = ad.subject?.trim();
  if (!url || !title) return null;

  const price = featureNumber(ad, "/price");
  const surfaceSqm = featureNumber(ad, "/size");
  const zone =
    ad.geo?.town?.value ??
    ad.geo?.city?.value ??
    params.zona?.trim() ??
    "";

  const imageUrls =
    ad.images
      ?.map((img) => img.cdnBaseUrl?.trim())
      .filter((u): u is string => !!u)
      .map((u) => `${u}?rule=gallery-desktop-2x-auto`) ?? [];

  const furnishedVal = ad.features?.["/furnished"]?.values?.[0]?.value?.toLowerCase();
  const furnished =
    furnishedVal?.includes("arredat") && !furnishedVal.includes("non")
      ? true
      : furnishedVal?.includes("non arredat")
        ? false
        : null;

  const sellerName = ad.advertiser?.name?.trim() || undefined;
  const adUrn = ad.urn?.trim() || undefined;
  const listPhone = ad.advertiser?.phone?.trim();
  const sellerPhone =
    listPhone && listPhone !== "0" ? listPhone : undefined;

  return {
    id: hashId(url),
    title,
    address: zone,
    zone: params.zona?.trim() ?? zone,
    price,
    surfaceSqm,
    pricePerSqm:
      price > 0 && surfaceSqm > 0 ? Math.round(price / surfaceSqm) : 0,
    propertyType: "Appartamento",
    source: "subito.it (privato)",
    sourceUrl: url,
    publishedAt: ad.date
      ? new Date(ad.date.replace(" ", "T")).toISOString()
      : new Date().toISOString(),
    description: ad.body?.trim() || undefined,
    imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
    furnished,
    sellerName,
    sellerPhone,
    adUrn,
  };
}

/** Annunci reali da Subito.it (dati strutturati pubblici). */
export async function searchSubitoListings(
  params: RealEstateSearchParams
): Promise<RealEstateListing[]> {
  const pageUrl = buildSubitoUrl(params);
  if (!pageUrl) return [];

  try {
    const res = await fetch(pageUrl, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "it-IT,it;q=0.9",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) return [];

    const html = await res.text();
    const ads = parseSubitoAds(html);

    const listings = ads
      .filter((ad) => isPrivateSubitoAd(ad) && isApartmentAd(ad))
      .map((ad) => adToListing(ad, params))
      .filter((l): l is RealEstateListing => l !== null)
      .slice(0, 20);

    return enrichListingsWithSubitoPhones(listings);
  } catch {
    return [];
  }
}

/** Converte annunci Subito in WebSearchHit (compatibilità pipeline). */
export function listingsToWebHits(listings: RealEstateListing[]): WebSearchHit[] {
  return listings.map((l) => ({
    title: l.title,
    url: l.sourceUrl,
    snippet: l.description ?? "",
    source: l.source,
  }));
}
