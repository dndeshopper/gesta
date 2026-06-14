import "server-only";
import type { SiteContent } from "@/lib/data/site-content";

export function buildKnowledgeContext(site: SiteContent): string {
  const parts: string[] = [
    `Nome attività: ${site.nomeAttivita}`,
    site.categoria ? `Categoria: ${site.categoria}` : "",
    site.aboutTesto ? `Chi siamo: ${site.aboutTesto}` : "",
  ];

  if (site.servizi.length > 0) {
    parts.push(
      "Servizi offerti:",
      ...site.servizi.map(
        (s) =>
          `- ${s.nome}${s.prezzo ? ` (${s.prezzo})` : ""}: ${s.descrizione}`
      )
    );
  }

  if (site.telefono) parts.push(`Telefono: ${site.telefono}`);
  if (site.email) parts.push(`Email: ${site.email}`);
  if (site.indirizzo) parts.push(`Indirizzo: ${site.indirizzo}`);

  if (site.knowledgeBase.trim()) {
    parts.push(`Informazioni aggiuntive:\n${site.knowledgeBase.trim()}`);
  }

  return parts.filter(Boolean).join("\n");
}
