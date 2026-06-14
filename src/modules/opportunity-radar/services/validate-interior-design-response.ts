import type { InteriorDesignRadarResult } from "@/modules/opportunity-radar/types";

export function hasVerifiableInteriorDesignData(
  result: InteriorDesignRadarResult | null | undefined
): boolean {
  return !!(
    result?.available &&
    result.meta?.source &&
    result.properties.length > 0
  );
}
