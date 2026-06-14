import type { Opportunity, RadarInsight, RadarLearningEvent } from "@/modules/opportunity-radar/types";

/** Insight AI basato su pattern di conversione (mock) */
export function generateInsight(
  opportunities: Opportunity[],
  learningEvents: RadarLearningEvent[]
): RadarInsight {
  const converted = learningEvents.filter((e) => e.action === "converted");
  const addedCrm = learningEvents.filter((e) => e.action === "added_to_crm");

  const categoryCounts = new Map<string, number>();
  for (const opp of opportunities) {
    if (opp.stato === "convertita" || opp.stato === "contattata" || opp.stato === "salvata") {
      categoryCounts.set(opp.categoria, (categoryCounts.get(opp.categoria) ?? 0) + 1);
    }
  }

  const top = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0];

  if (top) {
    return {
      title: "Insight AI",
      body: `Nelle ultime settimane hai convertito principalmente opportunità nel segmento **${top[0]}**.`,
      recommendation: `Concentrati maggiormente su **${top[0]}** — è il segmento con più attività nel tuo radar.`,
    };
  }

  const highScore = opportunities.filter((o) => o.score >= 85);
  if (highScore.length > 0) {
    const cats = [...new Set(highScore.map((o) => o.categoria))].slice(0, 2);
    return {
      title: "Insight AI",
      body: `Hai ${highScore.length} opportunità ad alto punteggio in sospeso.`,
      recommendation: `Priorità su: ${cats.join(" e ")}. ${addedCrm.length > 0 ? `${addedCrm.length} lead già aggiunti al CRM.` : "Aggiungi le migliori al CRM per iniziare il follow-up."}`,
    };
  }

  return {
    title: "Insight AI",
    body: "Il radar sta analizzando il mercato in base al tuo profilo.",
    recommendation:
      converted.length > 0
        ? "Continua a segnare le conversioni per affinare i suggerimenti."
        : "Completa il profilo ideale e salva le opportunità più promettenti.",
  };
}
