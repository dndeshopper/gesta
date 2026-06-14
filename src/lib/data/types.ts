export type Plan = "starter" | "business" | "growth";

export type DomainStatus = "not_connected" | "pending" | "connected";

export type UserSession = {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  codiceCliente: string;
  pianoAttivo: Plan;
  isAdmin: boolean;
  azienda: {
    id: string;
    nomeAttivita: string;
    categoria: string | null;
    telefono: string | null;
    email: string | null;
    indirizzo: string | null;
    customDomain: string | null;
    domainStatus: DomainStatus;
    websiteUrl: string | null;
  };
};

export type DashboardStats = {
  leads: number;
  appointments: number;
  aiConversations: number;
  automationsActive: number;
  aiUsagePercent: number;
};

export type SubscriptionInfo = {
  piano: string;
  prezzoMensile: number;
  statoPagamento: string;
  prossimoRinnovo: string | null;
};

export type Invoice = {
  id: string;
  numero: string;
  importo: number;
  stato: string;
  dataFattura: string;
};

export type ModuleRecord = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  category: string;
  active: boolean;
};

export type ClientModuleEntry = {
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  category: string;
  isCustom: boolean;
};
