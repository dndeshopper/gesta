import type { ModuleRecord } from "@/lib/data/types";

/** Catalogo moduli cliente — solo i 4 moduli core GESTA */
export const MODULE_CATALOG: ModuleRecord[] = [
  {
    id: "crm",
    slug: "crm",
    name: "CRM",
    description: "Gestione lead e pipeline di vendita.",
    icon: "Users",
    category: "sales",
    active: true,
  },
  {
    id: "opportunity-radar",
    slug: "opportunity-radar",
    name: "Radar Opportunità",
    description:
      "Motore AI che individua opportunità di business ad alta conversione.",
    icon: "Target",
    category: "ai",
    active: true,
  },
  {
    id: "booking",
    slug: "booking",
    name: "Booking",
    description: "Calendario e prenotazioni appuntamenti.",
    icon: "CalendarDays",
    category: "operations",
    active: true,
  },
  {
    id: "ai-assistant",
    slug: "ai-assistant",
    name: "AI Assistant",
    description: "Assistente AI con knowledge base cliente.",
    icon: "Bot",
    category: "ai",
    active: true,
  },
  {
    id: "website",
    slug: "website",
    name: "Il mio sito",
    description: "Anteprima e gestione del tuo sito web GESTA.",
    icon: "Globe",
    category: "content",
    active: true,
  },
];

/** I 4 moduli core per clienti paganti — unico set visibile in dashboard cliente */
export const STARTER_MODULE_SLUGS = [
  "crm",
  "opportunity-radar",
  "booking",
  "ai-assistant",
  "website",
] as const;

export const CLIENT_MODULE_SLUGS = STARTER_MODULE_SLUGS;

export type ClientModuleSlug = (typeof CLIENT_MODULE_SLUGS)[number];

const CLIENT_MODULE_SET = new Set<string>(CLIENT_MODULE_SLUGS);

export function isClientModuleSlug(slug: string): slug is ClientModuleSlug {
  return CLIENT_MODULE_SET.has(slug);
}

export function filterClientModules<T extends { slug: string }>(
  modules: T[]
): T[] {
  return modules
    .filter((m) => isClientModuleSlug(m.slug))
    .sort(
      (a, b) =>
        CLIENT_MODULE_SLUGS.indexOf(a.slug as ClientModuleSlug) -
        CLIENT_MODULE_SLUGS.indexOf(b.slug as ClientModuleSlug)
    );
}
