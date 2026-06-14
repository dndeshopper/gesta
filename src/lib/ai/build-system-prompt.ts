import "server-only";
import type { SiteContent } from "@/lib/data/site-content";
import { buildKnowledgeContext } from "@/lib/ai/knowledge";
import { buildMarcoPosataSystemPrompt } from "@/lib/ai/prompts/marco-posata";

function buildDefaultSystemPrompt(site: SiteContent, knowledge: string): string {
  return `Sei l'assistente virtuale di ${site.nomeAttivita}.
Rispondi sempre in italiano, in modo professionale e cordiale.
Usa SOLO le informazioni della knowledge base qui sotto. Se non sai qualcosa, invita il cliente a lasciare nome, email e telefono per essere ricontattato.
Non inventare prezzi o servizi non elencati.

KNOWLEDGE BASE:
${knowledge}`;
}

export function buildAssistantSystemPrompt(site: SiteContent): string {
  const knowledge = buildKnowledgeContext(site);

  if (site.siteTemplate === "marco-posata") {
    return buildMarcoPosataSystemPrompt(knowledge);
  }

  return buildDefaultSystemPrompt(site, knowledge);
}
