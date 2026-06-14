import "server-only";

import type { RealEstateListing, RealEstateSearchParams } from "@/modules/opportunity-radar/types";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const CITY_SLUG: Record<string, string> = {
  roma: "roma-roma",
  milano: "milano-milano",
  napoli: "napoli-napoli",
  torino: "torino-torino",
  firenze: "firenze-firenze",
  bologna: "bologna-bologna",
  palermo: "palermo-palermo",
  genova: "genova-genova",
};

function normalizeCity(zona: string): string {
  return zona
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function buildIdealistaUrl(params: RealEstateSearchParams): string | null {
  const city = normalizeCity(params.zona ?? "");
  const slug = CITY_SLUG[city] ?? `${city}-${city}`;
  // /privati/ → solo inserzioni da privati
  return `https://www.idealista.it/vendita-case/${slug}/lista/privati`;
}

function hashId(url: string): string {
  let h = 0;
  for (let i = 0; i < url.length; i++) {
    h = (Math.imul(31, h) + url.charCodeAt(i)) | 0;
  }
  return `idealista-${Math.abs(h).toString(36)}`;
}

function extractPrice(text: string): number {
  const m = text.match(/(\d{1,3}(?:\.\d{3})+)\s*€/);
  if (!m) return 0;
  return parseInt(m[1].replace(/\./g, ""), 10);
}

function extractSurface(text: string): number {
  const m = text.match(/(\d+)\s*m[²2]/i);
  return m ? parseInt(m[1], 10) : 0;
}

/** Annunci da Idealista.it (quando accessibile). */
export async function searchIdealistaListings(
  params: RealEstateSearchParams
): Promise<RealEstateListing[]> {
  const pageUrl = buildIdealistaUrl(params);
  if (!pageUrl) return [];

  try {
    const res = await fetch(pageUrl, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html",
        "Accept-Language": "it-IT,it;q=0.9",
        Referer: "https://www.google.com/",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) return [];

    const html = await res.text();
    const listings: RealEstateListing[] = [];
    const seen = new Set<string>();

    const linkRegex =
      /<a[^>]+href="(\/immobile\/(\d+)\/)"[^>]*>([^<]+)<\/a>/gi;
    let match: RegExpExecArray | null;

    while ((match = linkRegex.exec(html)) !== null && listings.length < 20) {
      const id = match[2];
      if (seen.has(id)) continue;
      seen.add(id);

      const title = match[3].trim();
      const url = `https://www.idealista.it/immobile/${id}/`;
      const context = html.slice(match.index, match.index + 800);
      const price = extractPrice(context);
      const surfaceSqm = extractSurface(context);

      listings.push({
        id: hashId(url),
        title,
        address: params.zona?.trim() ?? "",
        zone: params.zona?.trim() ?? "",
        price,
        surfaceSqm,
        pricePerSqm:
          price > 0 && surfaceSqm > 0 ? Math.round(price / surfaceSqm) : 0,
        propertyType: "Appartamento",
        source: "idealista.it (privato)",
        sourceUrl: url,
        publishedAt: new Date().toISOString(),
      });
    }

    return listings;
  } catch {
    return [];
  }
}
