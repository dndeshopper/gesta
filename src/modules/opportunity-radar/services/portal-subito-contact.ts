import "server-only";

import type { RealEstateListing } from "@/modules/opportunity-radar/types";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

/** Recupera il telefono del venditore privato da Subito (API pubblica annuncio). */
export async function fetchSubitoSellerPhone(
  adUrn: string
): Promise<string | null> {
  const urn = adUrn.trim();
  if (!urn) return null;

  try {
    const res = await fetch(
      `https://www.subito.it/hades/v1/contacts/ads/${encodeURIComponent(urn)}`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": USER_AGENT,
          "Accept-Language": "it-IT,it;q=0.9",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) return null;

    const data = (await res.json()) as { phone_number?: string };
    const phone = data.phone_number?.trim();
    if (!phone || phone === "0") return null;
    return phone;
  } catch {
    return null;
  }
}

/** Arricchisce gli annunci Subito con il numero del venditore privato. */
export async function enrichListingsWithSubitoPhones(
  listings: RealEstateListing[]
): Promise<RealEstateListing[]> {
  const needsPhone = listings.filter((l) => l.adUrn && !l.sellerPhone);
  if (needsPhone.length === 0) return listings;

  const phoneByUrn = new Map<string, string>();
  const batchSize = 5;

  for (let i = 0; i < needsPhone.length; i += batchSize) {
    const batch = needsPhone.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (l) => {
        const phone = await fetchSubitoSellerPhone(l.adUrn!);
        return { urn: l.adUrn!, phone };
      })
    );
    for (const { urn, phone } of results) {
      if (phone) phoneByUrn.set(urn, phone);
    }
  }

  return listings.map((l) => {
    if (!l.adUrn || l.sellerPhone) return l;
    const phone = phoneByUrn.get(l.adUrn);
    return phone ? { ...l, sellerPhone: phone } : l;
  });
}
