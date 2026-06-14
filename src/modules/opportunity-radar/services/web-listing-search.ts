import "server-only";

import type { RealEstateSearchParams } from "@/modules/opportunity-radar/types";

export type WebSearchHit = {
  title: string;
  url: string;
  snippet: string;
  source: string;
};

const ALLOWED_DOMAINS = [
  "immobiliare.it",
  "idealista.it",
  "casa.it",
  "subito.it",
  "wikicasa.it",
  "bakeca.it",
];

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function buildSearchQuery(params: RealEstateSearchParams): string {
  const terms = [
    "vendita",
    "appartamento",
    "privato",
    "senza agenzia",
    params.zona?.trim() ?? "",
  ];
  if (params.prezzoMax) terms.push(`${params.prezzoMax} euro`);
  const siteFilter = ALLOWED_DOMAINS.slice(0, 4)
    .map((d) => `site:${d}`)
    .join(" OR ");
  return `${terms.join(" ")} (${siteFilter})`;
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function decodeRedirectUrl(href: string): string {
  try {
    const url = new URL(href, "https://duckduckgo.com");
    const uddg = url.searchParams.get("uddg");
    if (uddg) return safeDecodeURIComponent(uddg);
    const r = url.searchParams.get("r") ?? url.searchParams.get("url");
    if (r) return safeDecodeURIComponent(r);
    return href;
  } catch {
    return href;
  }
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "web";
  }
}

function isAllowedListingUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return false;
    const host = parsed.hostname.replace(/^www\./, "");
    return ALLOWED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

function isListingPath(url: string): boolean {
  try {
    const path = new URL(url).pathname.toLowerCase();
    if (path === "/" || path.length < 4) return false;
    const skip = ["/ricerca", "/search", "/cerca", "/list", "/agenzie", "/blog"];
    return !skip.some((s) => path.startsWith(s));
  } catch {
    return true;
  }
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function titleFromUrl(url: string, zone: string): string {
  try {
    const path = new URL(url).pathname.split("/").filter(Boolean).pop() ?? "";
    const cleaned = decodeURIComponent(path)
      .replace(/[-_+]/g, " ")
      .replace(/\.\w+$/, "")
      .trim();
    if (cleaned.length > 8) {
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
  } catch {
    /* ignore */
  }
  return `Annuncio immobiliare — ${zone}`;
}

function addHit(
  map: Map<string, WebSearchHit>,
  rawUrl: string,
  title: string,
  snippet: string,
  zone: string
) {
  const url = decodeRedirectUrl(rawUrl).split("#")[0];
  if (!isAllowedListingUrl(url) || !isListingPath(url)) return;
  if (map.has(url)) return;
  map.set(url, {
    url,
    title: title.trim() || titleFromUrl(url, zone),
    snippet: snippet.trim(),
    source: hostname(url),
  });
}

function parseDuckDuckGoHtml(html: string, zone: string): WebSearchHit[] {
  const map = new Map<string, WebSearchHit>();

  const blockRegex =
    /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(html)) !== null) {
    const after = html.slice(match.index, match.index + 1500);
    const snippetMatch = after.match(
      /class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\//
    );
    addHit(
      map,
      match[1],
      stripHtml(match[2]),
      snippetMatch ? stripHtml(snippetMatch[1]) : "",
      zone
    );
  }

  extractLinksFromHtml(html, zone, map);
  return [...map.values()].slice(0, 20);
}

function parseBingHtml(html: string, zone: string): WebSearchHit[] {
  const map = new Map<string, WebSearchHit>();

  const blockRegex = /<li class="b_algo"[\s\S]*?<\/li>/gi;
  let block: RegExpExecArray | null;
  while ((block = blockRegex.exec(html)) !== null) {
    const chunk = block[0];
    const link = chunk.match(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    const snippet = chunk.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    if (link) {
      addHit(
        map,
        link[1],
        stripHtml(link[2]),
        snippet ? stripHtml(snippet[1]) : "",
        zone
      );
    }
  }

  extractLinksFromHtml(html, zone, map);
  return [...map.values()].slice(0, 20);
}

function extractLinksFromHtml(
  html: string,
  zone: string,
  map: Map<string, WebSearchHit>
) {
  const hrefRegex = /href=["']([^"']+)["']/gi;
  let m: RegExpExecArray | null;
  while ((m = hrefRegex.exec(html)) !== null) {
    addHit(map, m[1], "", "", zone);
  }
}

async function fetchHtml(
  url: string,
  init: RequestInit
): Promise<string | null> {
  try {
    const res = await fetch(url, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function searchDuckDuckGo(query: string, zone: string): Promise<WebSearchHit[]> {
  const html = await fetchHtml("https://html.duckduckgo.com/html/", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
      Accept: "text/html",
    },
    body: new URLSearchParams({ q: query }),
  });
  if (!html) return [];
  return parseDuckDuckGoHtml(html, zone);
}

async function searchBing(query: string, zone: string): Promise<WebSearchHit[]> {
  const html = await fetchHtml(
    `https://www.bing.com/search?${new URLSearchParams({ q: query, setlang: "it-IT" })}`,
    {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html",
        "Accept-Language": "it-IT,it;q=0.9",
      },
    }
  );
  if (!html) return [];
  return parseBingHtml(html, zone);
}

function mergeHits(...lists: WebSearchHit[][]): WebSearchHit[] {
  const map = new Map<string, WebSearchHit>();
  for (const list of lists) {
    for (const hit of list) {
      if (!map.has(hit.url)) map.set(hit.url, hit);
    }
  }
  return [...map.values()].slice(0, 20);
}

/** Ricerca web su portali immobiliari pubblici. */
export async function searchWebPropertyListings(
  params: RealEstateSearchParams
): Promise<WebSearchHit[]> {
  const query = buildSearchQuery(params);
  const zone = params.zona?.trim() ?? "";

  const [ddg, bing] = await Promise.all([
    searchDuckDuckGo(query, zone),
    searchBing(query, zone),
  ]);

  const merged = mergeHits(ddg, bing);

  if (merged.length > 0) return merged;

  const simpleQuery = `vendita appartamento privato ${zone} site:subito.it`;
  const [ddg2, bing2] = await Promise.all([
    searchDuckDuckGo(simpleQuery, zone),
    searchBing(simpleQuery, zone),
  ]);

  return mergeHits(ddg2, bing2);
}
