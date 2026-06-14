import type { RadarProfile } from "@/modules/opportunity-radar/types";

/** Genera sintesi profilo cliente ideale (mock — futuro: OpenAI) */
export function generateIdealProfileSummary(profile: RadarProfile): string {
  const lines: string[] = [];

  if (profile.profession) {
    const labels: Record<string, string> = {
      "interior-designer": "Interior Designer",
      architetto: "Architetto",
      "impresa-edile": "Impresa Edile",
      "agenzia-marketing": "Agenzia Marketing",
      commercialista: "Commercialista",
      consulente: "Consulente",
      fotovoltaico: "Fotovoltaico",
      domotica: "Domotica",
      immobiliare: "Immobiliare",
      altro: "Professionista",
    };
    lines.push(`Professione: ${labels[profile.profession] ?? profile.profession}`);
  }

  if (profile.specializations.length > 0) {
    lines.push(`Focus: ${profile.specializations.join(", ")}`);
  }

  if (profile.idealClientDescription.trim()) {
    lines.push(profile.idealClientDescription.trim());
  }

  if (profile.bestClients.length > 0) {
    const avg =
      profile.bestClients
        .map((c) => parseInt(c.valoreProgetto.replace(/\D/g, ""), 10) || 0)
        .filter((n) => n > 0);
    if (avg.length > 0) {
      const mean = Math.round(avg.reduce((a, b) => a + b, 0) / avg.length);
      lines.push(`Valore medio progetti migliori: circa €${mean.toLocaleString("it-IT")}`);
    }
    const settori = [...new Set(profile.bestClients.map((c) => c.settore).filter(Boolean))];
    if (settori.length > 0) {
      lines.push(`Settori ad alta conversione: ${settori.join(", ")}`);
    }
  }

  if (lines.length === 0) {
    return "Completa l'onboarding per generare il profilo cliente ideale.";
  }

  return lines.join("\n\n");
}
