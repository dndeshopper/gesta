import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { demoStore } from "@/lib/data/demo";
import type {
  Client,
  ClientModuleEntry,
  CustomModule,
  ModuleRecord,
  Plan,
} from "@/lib/data/types";

/** All active modules in the catalog. */
export async function listModules(): Promise<ModuleRecord[]> {
  if (!isSupabaseConfigured) {
    return demoStore.modules.filter((m) => m.active);
  }
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("modules")
    .select("*")
    .eq("active", true)
    .order("category");
  return (data ?? []).map(mapModule);
}

export async function listAllClients(): Promise<Client[]> {
  if (!isSupabaseConfigured) return demoStore.clients;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("clients").select("*").order("company_name");
  return (data ?? []).map(mapClient);
}

export async function getClientById(id: string): Promise<Client | null> {
  if (!isSupabaseConfigured) {
    return demoStore.clients.find((c) => c.id === id) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("clients").select("*").eq("id", id).single();
  return data ? mapClient(data) : null;
}

/** The navigation entries (catalog + custom) a client is allowed to see. */
export async function getEnabledEntries(
  clientId: string
): Promise<ClientModuleEntry[]> {
  if (!isSupabaseConfigured) {
    const enabledModuleIds = demoStore.links
      .filter((l) => l.clientId === clientId && l.enabled)
      .map((l) => l.moduleId);

    const catalog: ClientModuleEntry[] = demoStore.modules
      .filter((m) => m.active && enabledModuleIds.includes(m.id))
      .map((m) => ({
        slug: m.slug,
        name: m.name,
        description: m.description,
        icon: m.icon,
        category: m.category,
        isCustom: false,
      }));

    const custom: ClientModuleEntry[] = demoStore.customModules
      .filter((c) => c.clientId === clientId)
      .map((c) => ({
        slug: c.slug,
        name: c.name,
        description: c.description,
        icon: "Puzzle",
        category: "custom",
        isCustom: true,
      }));

    return [...catalog, ...custom];
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: links }, { data: customs }] = await Promise.all([
    supabase
      .from("client_modules")
      .select("enabled, modules(*)")
      .eq("client_id", clientId)
      .eq("enabled", true),
    supabase.from("custom_modules").select("*").eq("client_id", clientId),
  ]);

  const catalog: ClientModuleEntry[] = (links ?? [])
    .map((row) => row.modules as unknown as RawModule | null)
    .filter((m): m is RawModule => Boolean(m && m.active))
    .map((m) => ({
      slug: m.slug,
      name: m.name,
      description: m.description,
      icon: m.icon,
      category: m.category,
      isCustom: false,
    }));

  const custom: ClientModuleEntry[] = (customs ?? []).map((c) => ({
    slug: c.slug,
    name: c.name,
    description: c.description,
    icon: "Puzzle",
    category: "custom",
    isCustom: true,
  }));

  return [...catalog, ...custom];
}

export async function getEnabledSlugs(clientId: string): Promise<Set<string>> {
  const entries = await getEnabledEntries(clientId);
  return new Set(entries.map((e) => e.slug));
}

/** Module ids currently enabled for a client (used by the admin matrix). */
export async function getEnabledModuleIds(
  clientId: string
): Promise<string[]> {
  if (!isSupabaseConfigured) {
    return demoStore.links
      .filter((l) => l.clientId === clientId && l.enabled)
      .map((l) => l.moduleId);
  }
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("client_modules")
    .select("module_id")
    .eq("client_id", clientId)
    .eq("enabled", true);
  return (data ?? []).map((row) => row.module_id as string);
}

// --- Admin mutations -------------------------------------------------------

export async function setModuleEnabled(
  clientId: string,
  moduleId: string,
  enabled: boolean
): Promise<void> {
  if (!isSupabaseConfigured) {
    const existing = demoStore.links.find(
      (l) => l.clientId === clientId && l.moduleId === moduleId
    );
    if (existing) existing.enabled = enabled;
    else
      demoStore.links.push({
        id: `l-${Date.now()}`,
        clientId,
        moduleId,
        enabled,
      });
    return;
  }
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("client_modules")
    .upsert(
      { client_id: clientId, module_id: moduleId, enabled },
      { onConflict: "client_id,module_id" }
    );
}

export async function createCustomModule(input: {
  clientId: string;
  name: string;
  description?: string;
}): Promise<CustomModule> {
  const slug = `custom-${slugify(input.name)}`;
  if (!isSupabaseConfigured) {
    const created: CustomModule = {
      id: `custom-${Date.now()}`,
      clientId: input.clientId,
      name: input.name,
      slug,
      description: input.description ?? null,
      componentPath: "custom",
    };
    demoStore.customModules.push(created);
    return created;
  }
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("custom_modules")
    .insert({
      client_id: input.clientId,
      name: input.name,
      slug,
      description: input.description ?? null,
      component_path: "custom",
    })
    .select("*")
    .single();
  return mapCustom(data);
}

// --- mappers ---------------------------------------------------------------

type RawModule = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  category: string;
  active: boolean;
};

function mapModule(row: RawModule): ModuleRecord {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    icon: row.icon,
    category: row.category,
    active: row.active,
  };
}

function mapClient(row: {
  id: string;
  company_name: string;
  email: string;
  plan: string;
  is_admin: boolean;
}): Client {
  return {
    id: row.id,
    companyName: row.company_name,
    email: row.email,
    plan: (row.plan as Plan) ?? "starter",
    isAdmin: row.is_admin,
  };
}

function mapCustom(row: {
  id: string;
  client_id: string;
  name: string;
  slug: string;
  description: string | null;
  component_path: string;
}): CustomModule {
  return {
    id: row.id,
    clientId: row.client_id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    componentPath: row.component_path,
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
