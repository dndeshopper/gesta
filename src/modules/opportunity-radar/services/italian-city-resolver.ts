import {
  ITALIAN_CITY_LABELS,
  ITALIAN_CITY_REGION,
} from "@/modules/opportunity-radar/data/italian-cities-region";

const NEIGHBORHOOD_TO_CITY: Record<string, string> = {
  brera: "milano",
  navigli: "milano",
  "porta romana": "milano",
  trastevere: "roma",
  prati: "roma",
  eur: "roma",
  testaccio: "roma",
  monti: "roma",
  parioli: "roma",
  balduina: "roma",
  ostiense: "roma",
  chiaia: "napoli",
  vomero: "napoli",
};

export function normalizeCityKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/'/g, "")
    .replace(/\s+/g, "_");
}

export function resolveItalianCity(
  value: string
): { city: string; region: string; label: string } | null {
  const raw = value.trim().toLowerCase();
  const neighborhood =
    NEIGHBORHOOD_TO_CITY[raw] ?? NEIGHBORHOOD_TO_CITY[normalizeCityKey(value).replace(/_/g, " ")];

  const key = neighborhood ? normalizeCityKey(neighborhood) : normalizeCityKey(value);
  const region = ITALIAN_CITY_REGION[key];
  if (!region) return null;

  const label = ITALIAN_CITY_LABELS[key] ?? value.trim();
  const city = key.replace(/_/g, "-");

  return { city, region, label };
}

export function searchItalianCities(
  query: string,
  limit = 12
): { label: string; key: string }[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const qKey = normalizeCityKey(query);
  const results: { label: string; key: string }[] = [];
  const seen = new Set<string>();

  for (const [key, label] of Object.entries(ITALIAN_CITY_LABELS)) {
    if (seen.has(key)) continue;
    const match =
      label.toLowerCase().startsWith(q) ||
      label.toLowerCase().includes(q) ||
      key.startsWith(qKey);
    if (!match) continue;
    seen.add(key);
    results.push({ label, key });
    if (results.length >= limit) break;
  }

  results.sort((a, b) => {
    const aStarts = a.label.toLowerCase().startsWith(q) ? 0 : 1;
    const bStarts = b.label.toLowerCase().startsWith(q) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;
    return a.label.localeCompare(b.label, "it");
  });

  return results;
}

export function resolveSearchCities(params: {
  zona?: string;
  citta?: string[];
}): string[] {
  const fromList = params.citta?.map((c) => c.trim()).filter(Boolean) ?? [];
  if (fromList.length > 0) return [...new Set(fromList)];
  const single = params.zona?.trim();
  return single ? [single] : [];
}
