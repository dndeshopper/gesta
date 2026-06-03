import type { Client, CustomModule, ModuleRecord } from "@/lib/data/types";

type ClientModuleLink = {
  id: string;
  clientId: string;
  moduleId: string;
  enabled: boolean;
};

type DemoStore = {
  clients: Client[];
  modules: ModuleRecord[];
  links: ClientModuleLink[];
  customModules: CustomModule[];
};

function seed(): DemoStore {
  const clients: Client[] = [
    {
      id: "client-a",
      companyName: "Barbiere Forlì",
      email: "clientea@gesta.app",
      plan: "business",
      isAdmin: true,
    },
    {
      id: "client-b",
      companyName: "Studio Dentista",
      email: "clientb@gesta.app",
      plan: "growth",
      isAdmin: false,
    },
  ];

  const modules: ModuleRecord[] = [
    {
      id: "mod-crm",
      slug: "crm",
      name: "CRM",
      description: "Gestione lead e pipeline di vendita.",
      icon: "Users",
      category: "sales",
      active: true,
    },
    {
      id: "mod-booking",
      slug: "booking",
      name: "Booking",
      description: "Calendario e prenotazioni appuntamenti.",
      icon: "CalendarDays",
      category: "operations",
      active: true,
    },
    {
      id: "mod-ai",
      slug: "ai-assistant",
      name: "AI Assistant",
      description: "Assistente AI con knowledge base cliente.",
      icon: "Bot",
      category: "ai",
      active: true,
    },
    {
      id: "mod-reviews",
      slug: "reviews",
      name: "Reviews",
      description: "Raccolta e gestione recensioni.",
      icon: "Star",
      category: "marketing",
      active: true,
    },
    {
      id: "mod-whatsapp",
      slug: "whatsapp",
      name: "WhatsApp",
      description: "Conversazioni e automazioni WhatsApp.",
      icon: "MessageCircle",
      category: "communication",
      active: true,
    },
  ];

  const links: ClientModuleLink[] = [
    { id: "l1", clientId: "client-a", moduleId: "mod-crm", enabled: true },
    { id: "l2", clientId: "client-a", moduleId: "mod-booking", enabled: true },
    { id: "l3", clientId: "client-a", moduleId: "mod-ai", enabled: true },
    { id: "l4", clientId: "client-b", moduleId: "mod-crm", enabled: true },
    { id: "l5", clientId: "client-b", moduleId: "mod-booking", enabled: true },
    { id: "l6", clientId: "client-b", moduleId: "mod-reviews", enabled: true },
    { id: "l7", clientId: "client-b", moduleId: "mod-whatsapp", enabled: true },
  ];

  const customModules: CustomModule[] = [
    {
      id: "custom-1",
      clientId: "client-b",
      name: "Custom Dentista",
      slug: "custom-dentista",
      description: "Modulo su misura per lo studio dentistico.",
      componentPath: "custom",
    },
  ];

  return { clients, modules, links, customModules };
}

// Persist across hot reloads / requests in the dev server process.
const globalForDemo = globalThis as unknown as { __gestaDemo?: DemoStore };
export const demoStore: DemoStore = globalForDemo.__gestaDemo ?? seed();
globalForDemo.__gestaDemo = demoStore;

export type { ClientModuleLink };
