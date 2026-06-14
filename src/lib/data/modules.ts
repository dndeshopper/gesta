import "server-only";

import { createSupabaseAdmin } from "@/lib/supabase/admin";

import { isDatabaseConfigured } from "@/lib/supabase/config";

import {
  CLIENT_MODULE_SLUGS,
  filterClientModules,
  isClientModuleSlug,
  MODULE_CATALOG,
} from "@/lib/data/module-catalog";

import {

  localConnectAziendaDomain,

  localCreateUserCustomModule,

  localGetEnabledEntries,

  localGetEnabledModuleIds,

  localListAllUsersForAdmin,

  localSetModuleEnabled,

} from "@/lib/data/local-store";

import type { ClientModuleEntry, ModuleRecord } from "@/lib/data/types";

/** Registra moduli core mancanti e li abilita per utenti esistenti */
async function ensureClientModulesSynced(utenteId: string): Promise<void> {
  const db = createSupabaseAdmin();

  for (const mod of MODULE_CATALOG) {
    await db.from("modules").upsert(
      {
        slug: mod.slug,
        name: mod.name,
        description: mod.description,
        icon: mod.icon,
        category: mod.category,
        active: true,
      },
      { onConflict: "slug" }
    );
  }

  const { data: catalogRows } = await db
    .from("modules")
    .select("id, slug")
    .in("slug", [...CLIENT_MODULE_SLUGS]);

  if (!catalogRows?.length) return;

  const { data: existing } = await db
    .from("user_modules")
    .select("module_id, modules(slug)")
    .eq("utente_id", utenteId);

  const linkedSlugs = new Set(
    (existing ?? [])
      .map((row) => {
        const mod = row.modules as { slug?: string } | null;
        return mod?.slug ?? null;
      })
      .filter((s): s is string => Boolean(s))
  );

  for (const mod of catalogRows) {
    if (linkedSlugs.has(mod.slug)) continue;
    await db.from("user_modules").upsert(
      {
        utente_id: utenteId,
        module_id: mod.id,
        enabled: true,
      },
      { onConflict: "utente_id,module_id" }
    );
  }
}

export async function getEnabledEntries(

  utenteId: string

): Promise<ClientModuleEntry[]> {

  if (!isDatabaseConfigured()) {

    return localGetEnabledEntries(utenteId);

  }

  await ensureClientModulesSynced(utenteId);

  const { syncTrialExpiration } = await import(
    "@/lib/data/subscription-lifecycle"
  );
  await syncTrialExpiration(utenteId);

  const db = createSupabaseAdmin();



  const { data: links } = await db
    .from("user_modules")
    .select("enabled, modules(*)")
    .eq("utente_id", utenteId)
    .eq("enabled", true);



  type RawMod = {

    slug: string;

    name: string;

    description: string | null;

    icon: string | null;

    category: string;

    active: boolean;

  };



  const catalog: ClientModuleEntry[] = (links ?? [])
    .map((row) => row.modules as unknown as RawMod | null)
    .filter((m): m is RawMod => Boolean(m?.active && isClientModuleSlug(m.slug)))
    .map((m) => ({
      slug: m.slug,
      name: m.name,
      description: m.description,
      icon: m.icon,
      category: m.category,
      isCustom: false,
    }));

  // Ordine fisso: CRM → Radar → Booking → AI → Sito
  catalog.sort(
    (a, b) =>
      CLIENT_MODULE_SLUGS.indexOf(a.slug as (typeof CLIENT_MODULE_SLUGS)[number]) -
      CLIENT_MODULE_SLUGS.indexOf(b.slug as (typeof CLIENT_MODULE_SLUGS)[number])
  );

  return catalog;

}



export async function getEnabledSlugs(utenteId: string): Promise<Set<string>> {

  const entries = await getEnabledEntries(utenteId);

  return new Set(entries.map((e) => e.slug));

}

export async function isModuleEnabledForUser(
  utenteId: string,
  slug: string
): Promise<boolean> {
  const slugs = await getEnabledSlugs(utenteId);
  return slugs.has(slug);
}



function mapModuleRow(row: {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  category: string;
  active: boolean;
}): ModuleRecord {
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

export async function listModules(): Promise<ModuleRecord[]> {
  const all = await listCatalogModules();
  return all.filter((m) => m.active);
}

/** Catalogo moduli piattaforma — moduli core cliente (admin + clienti). */
export async function listCatalogModules(): Promise<ModuleRecord[]> {
  if (!isDatabaseConfigured()) {
    return MODULE_CATALOG;
  }

  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("modules")
    .select("*")
    .in("slug", [...CLIENT_MODULE_SLUGS])
    .eq("active", true)
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return filterClientModules((data ?? []).map(mapModuleRow));
}

export async function createCatalogModule(
  _input: {
    name: string;
    slug?: string;
    description?: string;
    icon?: string;
    category?: string;
  }
): Promise<ModuleRecord> {
  throw new Error(
    "La piattaforma supporta solo i moduli core: CRM, Radar Opportunità, Booking, AI Assistant, Il mio sito."
  );
}



export async function getEnabledModuleIds(utenteId: string): Promise<string[]> {

  if (!isDatabaseConfigured()) {

    return localGetEnabledModuleIds(utenteId);

  }

  const db = createSupabaseAdmin();

  const { data } = await db

    .from("user_modules")

    .select("module_id")

    .eq("utente_id", utenteId)

    .eq("enabled", true);

  return (data ?? []).map((row) => row.module_id as string);

}



export async function setModuleEnabled(

  utenteId: string,

  moduleId: string,

  enabled: boolean

): Promise<void> {

  if (!isDatabaseConfigured()) {
    return localSetModuleEnabled(utenteId, moduleId, enabled);
  }

  const db = createSupabaseAdmin();
  const { data: mod } = await db
    .from("modules")
    .select("slug")
    .eq("id", moduleId)
    .maybeSingle();

  if (!mod?.slug || !isClientModuleSlug(mod.slug)) {
    throw new Error("Solo i moduli core possono essere assegnati ai clienti.");
  }

  await db.from("user_modules").upsert(
    { utente_id: utenteId, module_id: moduleId, enabled },
    { onConflict: "utente_id,module_id" }
  );
}



export type AdminUserRow = {

  id: string;

  nome: string;

  cognome: string;

  email: string;

  codiceCliente: string;

  pianoAttivo: string;

  nomeAttivita: string;

};



export async function listAllUsersForAdmin(): Promise<AdminUserRow[]> {

  if (!isDatabaseConfigured()) {

    return localListAllUsersForAdmin();

  }

  const db = createSupabaseAdmin();

  const { data: users } = await db

    .from("users")

    .select("id, nome, cognome, email, codice_cliente, piano_attivo")

    .eq("is_admin", false)

    .order("created_at", { ascending: false });



  if (!users?.length) return [];



  const ids = users.map((u) => u.id);

  const { data: aziende } = await db

    .from("aziende")

    .select("utente_id, nome_attivita")

    .in("utente_id", ids);



  const byUser = new Map(

    (aziende ?? []).map((a) => [a.utente_id, a.nome_attivita])

  );



  return users.map((u) => ({

    id: u.id,

    nome: u.nome,

    cognome: u.cognome,

    email: u.email,

    codiceCliente: u.codice_cliente,

    pianoAttivo: u.piano_attivo,

    nomeAttivita: byUser.get(u.id) ?? "—",

  }));

}



export async function createUserCustomModule(input: {

  utenteId: string;

  name: string;

  description?: string;

}): Promise<void> {

  if (!isDatabaseConfigured()) {

    return localCreateUserCustomModule(input);

  }

  const slug = `custom-${slugify(input.name)}`;

  const db = createSupabaseAdmin();

  await db.from("user_custom_modules").insert({

    utente_id: input.utenteId,

    name: input.name.trim(),

    slug,

    description: input.description?.trim() || null,

    component_path: "custom",

  });

}



function slugify(value: string): string {

  return value

    .toLowerCase()

    .normalize("NFD")

    .replace(/[\u0300-\u036f]/g, "")

    .replace(/[^a-z0-9]+/g, "-")

    .replace(/^-+|-+$/g, "");

}



export async function connectAziendaDomain(

  utenteId: string,

  domain: string

): Promise<void> {

  if (!isDatabaseConfigured()) {

    return localConnectAziendaDomain(utenteId, domain);

  }

  const normalized = domain

    .trim()

    .toLowerCase()

    .replace(/^https?:\/\//, "")

    .replace(/\/$/, "");



  if (!normalized) throw new Error("Dominio non valido");



  const db = createSupabaseAdmin();

  await db

    .from("aziende")

    .update({

      custom_domain: normalized,

      domain_status: "pending",

    })

    .eq("utente_id", utenteId);

}


