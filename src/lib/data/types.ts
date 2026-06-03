export type Plan = "starter" | "business" | "growth";

export type Client = {
  id: string;
  companyName: string;
  email: string;
  plan: Plan;
  isAdmin: boolean;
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

export type CustomModule = {
  id: string;
  clientId: string;
  name: string;
  slug: string;
  description: string | null;
  componentPath: string;
};

/** A resolved navigation entry derived from enabled modules. */
export type ClientModuleEntry = {
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  category: string;
  isCustom: boolean;
};
