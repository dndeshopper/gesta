import type { Opportunity, RadarFilters } from "@/modules/opportunity-radar/types";

export function filterOpportunities(
  opportunities: Opportunity[],
  filters: RadarFilters
): Opportunity[] {
  return opportunities.filter((o) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !o.nome.toLowerCase().includes(q) &&
        !o.categoria.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    if (filters.categoria && filters.categoria !== "tutte" && o.categoria !== filters.categoria) {
      return false;
    }
    if (o.compatibilita < filters.compatibilitaMin) return false;
    if (o.score < filters.scoreMin) return false;
    if (o.budgetStimato < filters.budgetMin) return false;
    if (filters.stato && filters.stato !== "tutti" && o.stato !== filters.stato) {
      return false;
    }
    if (filters.dataDa) {
      const from = new Date(filters.dataDa).getTime();
      if (new Date(o.createdAt).getTime() < from) return false;
    }
    return true;
  });
}

export function computeRadarStats(opportunities: Opportunity[]): {
  foundToday: number;
  highPriority: number;
  totalBudget: number;
  avgConversion: number;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const foundToday = opportunities.filter(
    (o) => new Date(o.createdAt) >= today
  ).length;

  const highPriority = opportunities.filter((o) => o.score >= 90).length;
  const totalBudget = opportunities.reduce((s, o) => s + o.budgetStimato, 0);
  const avgConversion =
    opportunities.length === 0
      ? 0
      : Math.round(
          opportunities.reduce((s, o) => s + o.compatibilita, 0) /
            opportunities.length
        );

  return { foundToday, highPriority, totalBudget, avgConversion };
}
