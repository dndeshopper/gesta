import "server-only";

import type {
  RealEstateRadarResult,
  RealEstateSearchParams,
} from "@/modules/opportunity-radar/types";

/** Fetch grezzo dall'API immobiliare integrata (senza validazione). */
export async function fetchPropertyApiRaw(
  params: RealEstateSearchParams
): Promise<RealEstateRadarResult | null> {
  const apiUrl = process.env.REAL_ESTATE_API_URL?.trim();
  const apiKey = process.env.REAL_ESTATE_API_KEY?.trim();

  if (!apiUrl || !apiKey) return null;

  try {
    const res = await fetch(`${apiUrl.replace(/\/$/, "")}/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(params),
      cache: "no-store",
    });

    if (!res.ok) return null;
    return (await res.json()) as RealEstateRadarResult;
  } catch {
    return null;
  }
}

export function isPropertyApiConfigured(): boolean {
  return !!(
    process.env.REAL_ESTATE_API_URL?.trim() &&
    process.env.REAL_ESTATE_API_KEY?.trim()
  );
}
