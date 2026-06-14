import "server-only";
import type { SiteService } from "@/lib/data/site-content";

export type SectorTemplateId = "interior-designer" | "generic";

export type SectorTemplate = {
  id: SectorTemplateId;
  label: string;
  categoria: string;
  heroSottotitolo: string;
  aboutTesto: string;
  knowledgeBase: string;
  servizi: SiteService[];
};

const interiorDesigner: SectorTemplate = {
  id: "interior-designer",
  label: "Interior Designer",
  categoria: "Interior Designer",
  heroSottotitolo:
    "Progetti d'interni su misura — dal concept alla realizzazione.",
  aboutTesto:
    "Studio specializzato in interior design residenziale e commerciale. " +
    "Accompagniamo ogni cliente dalla prima idea alla consegna chiavi in mano, " +
    "con attenzione a materiali, illuminazione e arredi.",
  knowledgeBase:
    "Offriamo consulenza iniziale, progetto 3D, scelta materiali e arredi, " +
    "coordinamento imprese e styling finale. " +
    "Tempi medi: concept 2 settimane, progetto esecutivo 4-6 settimane. " +
    "Zona operativa: Italia, sopralluoghi su appuntamento.",
  servizi: [
    {
      id: "svc-consulenza",
      nome: "Consulenza iniziale",
      descrizione: "Analisi spazi, moodboard e prima proposta stilistica.",
      prezzo: "Da 150€",
    },
    {
      id: "svc-progetto",
      nome: "Progetto d'interni completo",
      descrizione: "Layout, render 3D, planimetrie e selezione arredi.",
      prezzo: "Su preventivo",
    },
    {
      id: "svc-styling",
      nome: "Home staging & styling",
      descrizione: "Allestimento per vendita o shooting fotografico.",
      prezzo: "Su preventivo",
    },
  ],
};

const generic: SectorTemplate = {
  id: "generic",
  label: "Generico",
  categoria: "Professionista",
  heroSottotitolo: "Scopri i nostri servizi e contattaci per un preventivo.",
  aboutTesto: "",
  knowledgeBase: "",
  servizi: [
    {
      id: "svc-1",
      nome: "Servizio principale",
      descrizione: "Descrivi il tuo servizio principale.",
      prezzo: "",
    },
  ],
};

const TEMPLATES: Record<SectorTemplateId, SectorTemplate> = {
  "interior-designer": interiorDesigner,
  generic,
};

export function getSectorTemplate(id: SectorTemplateId): SectorTemplate {
  return TEMPLATES[id] ?? generic;
}

export function listSectorTemplates(): SectorTemplate[] {
  return Object.values(TEMPLATES);
}
