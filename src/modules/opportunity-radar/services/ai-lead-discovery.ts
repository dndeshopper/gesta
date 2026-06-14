import { MOCK_OPPORTUNITIES } from "@/modules/opportunity-radar/data/mock-opportunities";
import { usesVerifiedPropertyDataOnly } from "@/modules/opportunity-radar/services/radar-data-policy";
import type { Opportunity, RadarProfile } from "@/modules/opportunity-radar/types";

/** Scoperta lead — professioni immobiliari/interior design: solo API reali; altre: demo etichettato */
export function discoverOpportunities(profile: RadarProfile): Opportunity[] {
  if (usesVerifiedPropertyDataOnly(profile.profession)) {
    return [];
  }

  let opps = [...MOCK_OPPORTUNITIES];

  if (profile.specializations.length > 0) {
    opps = opps.map((o) => {
      const match = profile.specializations.some(
        (s) =>
          o.categoria.toLowerCase().includes(s.toLowerCase()) ||
          s.toLowerCase().includes(o.categoria.toLowerCase())
      );
      return match
        ? { ...o, compatibilita: Math.min(99, o.compatibilita + 3) }
        : o;
    });
  }

  return opps.sort((a, b) => b.score - a.score);
}
