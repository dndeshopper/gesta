import "server-only";

import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { isDatabaseConfigured } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/data/access";
import { isClientModuleSlug } from "@/lib/data/module-catalog";
import { hashPassword } from "@/lib/auth/password";
import type { Plan } from "@/lib/data/types";

export type PlatformOverview = {
  totalClients: number;
  activeClients: number;
  disabledClients: number;
  totalLeads: number;
  totalAppointments: number;
  totalAiConversations: number;
  activeAutomations: number;
  openTickets: number;
  totalInvoices: number;
};

export type AdminClientRow = {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  telefono: string | null;
  nomeAttivita: string;
  codiceCliente: string;
  pianoAttivo: string;
  accountStatus: string;
  statoPagamento: string | null;
  trialEndsAt: string | null;
  isAdmin: boolean;
  createdAt: string;
  enabledModuleSlugs: string[];
};

export type AdminClientDetail = AdminClientRow & {
  categoria: string | null;
  indirizzo: string | null;
  subscription: {
    piano: string;
    prezzoMensile: number;
    statoPagamento: string;
    prossimoRinnovo: string | null;
  } | null;
};

async function assertAdminAccess() {
  await requireAdmin();
}

export async function getPlatformOverview(): Promise<PlatformOverview> {
  await assertAdminAccess();
  if (!isDatabaseConfigured()) {
    return {
      totalClients: 0,
      activeClients: 0,
      disabledClients: 0,
      totalLeads: 0,
      totalAppointments: 0,
      totalAiConversations: 0,
      activeAutomations: 0,
      openTickets: 0,
      totalInvoices: 0,
    };
  }

  const db = createSupabaseAdmin();

  const [
    users,
    disabled,
    leads,
    appointments,
    ai,
    automations,
    tickets,
    invoices,
  ] = await Promise.all([
    db.from("users").select("id", { count: "exact", head: true }).eq("is_admin", false),
    db
      .from("users")
      .select("id", { count: "exact", head: true })
      .eq("is_admin", false)
      .eq("account_status", "disabled"),
    db.from("leads").select("id", { count: "exact", head: true }),
    db.from("appointments").select("id", { count: "exact", head: true }),
    db.from("ai_conversations").select("id", { count: "exact", head: true }),
    db
      .from("automations")
      .select("id", { count: "exact", head: true })
      .eq("attiva", true),
    db
      .from("support_tickets")
      .select("id", { count: "exact", head: true })
      .neq("stato", "chiuso"),
    db.from("invoices").select("id", { count: "exact", head: true }),
  ]);

  const total = users.count ?? 0;
  const dis = disabled.count ?? 0;

  return {
    totalClients: total,
    activeClients: total - dis,
    disabledClients: dis,
    totalLeads: leads.count ?? 0,
    totalAppointments: appointments.count ?? 0,
    totalAiConversations: ai.count ?? 0,
    activeAutomations: automations.count ?? 0,
    openTickets: tickets.count ?? 0,
    totalInvoices: invoices.count ?? 0,
  };
}

export async function listAdminClients(filters?: {
  q?: string;
  status?: string;
  plan?: string;
}): Promise<AdminClientRow[]> {
  await assertAdminAccess();
  if (!isDatabaseConfigured()) return [];

  const db = createSupabaseAdmin();
  let query = db
    .from("users")
    .select(
      "id, nome, cognome, email, codice_cliente, piano_attivo, account_status, is_admin, created_at"
    )
    .eq("is_admin", false)
    .order("created_at", { ascending: false });

  if (filters?.status && filters.status !== "all") {
    query = query.eq("account_status", filters.status);
  }
  if (filters?.plan && filters.plan !== "all") {
    query = query.eq("piano_attivo", filters.plan);
  }

  const { data: users, error } = await query;
  if (error) throw new Error(error.message);
  if (!users?.length) return [];

  const ids = users.map((u) => u.id);
  const { data: aziende } = await db
    .from("aziende")
    .select("utente_id, nome_attivita, telefono")
    .in("utente_id", ids);
  const azMap = new Map((aziende ?? []).map((a) => [a.utente_id, a]));

  let rows = users.map((u) => {
    const az = azMap.get(u.id);
    return {
      id: u.id as string,
      nome: u.nome as string,
      cognome: u.cognome as string,
      email: u.email as string,
      telefono: (az?.telefono as string) ?? null,
      nomeAttivita: (az?.nome_attivita as string) ?? "—",
      codiceCliente: u.codice_cliente as string,
      pianoAttivo: u.piano_attivo as string,
      accountStatus: (u.account_status as string) ?? "active",
      statoPagamento: null as string | null,
      trialEndsAt: null as string | null,
      isAdmin: Boolean(u.is_admin),
      createdAt: u.created_at as string,
      enabledModuleSlugs: [] as string[],
    };
  });

  if (filters?.q?.trim()) {
    const q = filters.q.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        r.email.toLowerCase().includes(q) ||
        r.nomeAttivita.toLowerCase().includes(q) ||
        r.nome.toLowerCase().includes(q) ||
        r.cognome.toLowerCase().includes(q) ||
        r.codiceCliente.toLowerCase().includes(q)
    );
  }

  const userIds = rows.map((r) => r.id);
  let subMap = new Map<string, { stato_pagamento: string; prossimo_rinnovo: string | null }>();
  const slugsByUser = new Map<string, string[]>();

  if (userIds.length > 0) {
    const { data: subs, error: subErr } = await db
      .from("subscriptions")
      .select("utente_id, stato_pagamento, prossimo_rinnovo")
      .in("utente_id", userIds);
    if (subErr) throw new Error(subErr.message);
    subMap = new Map(
      (subs ?? []).map((s) => [s.utente_id as string, s])
    );

    const { data: links, error: linkErr } = await db
      .from("user_modules")
      .select("utente_id, enabled, modules(slug)")
      .in("utente_id", userIds)
      .eq("enabled", true);
    if (linkErr) throw new Error(linkErr.message);

    for (const link of links ?? []) {
      const mod = link.modules as { slug: string } | { slug: string }[] | null;
      const slug = Array.isArray(mod) ? mod[0]?.slug : mod?.slug;
      if (!slug || !isClientModuleSlug(slug)) continue;
      const list = slugsByUser.get(link.utente_id as string) ?? [];
      list.push(slug);
      slugsByUser.set(link.utente_id as string, list);
    }
  }

  return rows.map((r) => {
    const sub = subMap.get(r.id);
    return {
      ...r,
      statoPagamento: (sub?.stato_pagamento as string) ?? null,
      trialEndsAt: (sub?.prossimo_rinnovo as string) ?? null,
      enabledModuleSlugs: slugsByUser.get(r.id) ?? [],
    };
  });
}

export async function getAdminClientDetail(
  clientId: string
): Promise<AdminClientDetail | null> {
  await assertAdminAccess();
  if (!isDatabaseConfigured()) return null;

  const db = createSupabaseAdmin();
  const { data: user } = await db
    .from("users")
    .select("*")
    .eq("id", clientId)
    .eq("is_admin", false)
    .maybeSingle();

  if (!user) return null;

  const { data: az } = await db
    .from("aziende")
    .select("*")
    .eq("utente_id", clientId)
    .maybeSingle();
  const { data: sub } = await db
    .from("subscriptions")
    .select("*")
    .eq("utente_id", clientId)
    .maybeSingle();

  const list = await listAdminClients();
  const base = list.find((c) => c.id === clientId);

  return {
    id: user.id,
    nome: user.nome,
    cognome: user.cognome,
    email: user.email,
    telefono: az?.telefono ?? null,
    nomeAttivita: az?.nome_attivita ?? "—",
    codiceCliente: user.codice_cliente,
    pianoAttivo: user.piano_attivo,
    accountStatus: user.account_status ?? "active",
    statoPagamento: base?.statoPagamento ?? (sub?.stato_pagamento as string) ?? null,
    trialEndsAt: base?.trialEndsAt ?? (sub?.prossimo_rinnovo as string) ?? null,
    isAdmin: false,
    createdAt: user.created_at,
    enabledModuleSlugs: base?.enabledModuleSlugs ?? [],
    categoria: az?.categoria ?? null,
    indirizzo: az?.indirizzo ?? null,
    subscription: sub
      ? {
          piano: sub.piano,
          prezzoMensile: Number(sub.prezzo_mensile),
          statoPagamento: sub.stato_pagamento,
          prossimoRinnovo: sub.prossimo_rinnovo,
        }
      : null,
  };
}

export async function updateAdminClient(input: {
  clientId: string;
  nome?: string;
  cognome?: string;
  email?: string;
  telefono?: string;
  nomeAttivita?: string;
  categoria?: string;
  pianoAttivo?: Plan;
  accountStatus?: "active" | "disabled";
}): Promise<void> {
  await assertAdminAccess();
  const db = createSupabaseAdmin();

  const userPatch: Record<string, unknown> = {};
  if (input.nome) userPatch.nome = input.nome.trim();
  if (input.cognome) userPatch.cognome = input.cognome.trim();
  if (input.email) userPatch.email = input.email.trim().toLowerCase();
  if (input.pianoAttivo) userPatch.piano_attivo = input.pianoAttivo;
  if (input.accountStatus) userPatch.account_status = input.accountStatus;

  if (Object.keys(userPatch).length) {
    const { error } = await db
      .from("users")
      .update(userPatch)
      .eq("id", input.clientId)
      .eq("is_admin", false);
    if (error) throw new Error(error.message);
  }

  const azPatch: Record<string, unknown> = {};
  if (input.nomeAttivita) azPatch.nome_attivita = input.nomeAttivita.trim();
  if (input.telefono !== undefined) azPatch.telefono = input.telefono.trim() || null;
  if (input.categoria !== undefined) azPatch.categoria = input.categoria.trim() || null;

  if (Object.keys(azPatch).length) {
    const { error } = await db
      .from("aziende")
      .update(azPatch)
      .eq("utente_id", input.clientId);
    if (error) throw new Error(error.message);
  }

  if (input.pianoAttivo) {
    await db
      .from("subscriptions")
      .update({ piano: input.pianoAttivo })
      .eq("utente_id", input.clientId);
  }
}

export async function deleteAdminClient(clientId: string): Promise<void> {
  await assertAdminAccess();
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("users")
    .delete()
    .eq("id", clientId)
    .eq("is_admin", false);
  if (error) throw new Error(error.message);
}

export async function listGlobalLeads() {
  await assertAdminAccess();
  const db = createSupabaseAdmin();
  const { data: rows } = await db
    .from("leads")
    .select("id, nome, email, telefono, stato, fonte, created_at, utente_id")
    .order("created_at", { ascending: false })
    .limit(200);

  if (!rows?.length) return [];

  const ids = [...new Set(rows.map((r) => r.utente_id))];
  const { data: users } = await db
    .from("users")
    .select("id, nome, cognome, email")
    .in("id", ids);
  const { data: aziende } = await db
    .from("aziende")
    .select("utente_id, nome_attivita")
    .in("utente_id", ids);

  const userMap = new Map((users ?? []).map((u) => [u.id, u]));
  const azMap = new Map((aziende ?? []).map((a) => [a.utente_id, a]));

  return rows.map((r) => ({
    ...r,
    cliente:
      azMap.get(r.utente_id)?.nome_attivita ??
      userMap.get(r.utente_id)?.email ??
      "—",
  }));
}

export async function listGlobalAutomations() {
  await assertAdminAccess();
  const db = createSupabaseAdmin();
  const { data: rows } = await db
    .from("automations")
    .select("id, nome, attiva, created_at, utente_id")
    .order("created_at", { ascending: false })
    .limit(200);
  return enrichWithClientName(rows ?? []);
}

export async function listGlobalAiConversations() {
  await assertAdminAccess();
  const db = createSupabaseAdmin();
  const { data: rows } = await db
    .from("ai_conversations")
    .select("id, messaggio, risolta, created_at, utente_id")
    .order("created_at", { ascending: false })
    .limit(200);
  return enrichWithClientName(rows ?? []);
}

export async function listGlobalSubscriptions() {
  await assertAdminAccess();
  const db = createSupabaseAdmin();
  const { data: rows } = await db
    .from("subscriptions")
    .select("*")
    .order("created_at", { ascending: false });
  return enrichWithClientName(rows ?? [], "utente_id");
}

export async function listGlobalInvoices() {
  await assertAdminAccess();
  const db = createSupabaseAdmin();
  const { data: rows } = await db
    .from("invoices")
    .select("*")
    .order("data_fattura", { ascending: false })
    .limit(200);
  return enrichWithClientName(rows ?? [], "utente_id");
}

export async function listGlobalTickets() {
  await assertAdminAccess();
  if (!isDatabaseConfigured()) return [];
  const db = createSupabaseAdmin();
  const { data: rows, error } = await db
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error?.message?.includes("support_tickets")) return [];
  return enrichWithClientName(rows ?? [], "utente_id");
}

async function enrichWithClientName<T extends { utente_id: string }>(
  rows: T[],
  key: "utente_id" = "utente_id"
) {
  if (!rows.length) return [];
  const db = createSupabaseAdmin();
  const ids = [...new Set(rows.map((r) => r[key]))];
  const { data: aziende } = await db
    .from("aziende")
    .select("utente_id, nome_attivita")
    .in("utente_id", ids);
  const map = new Map((aziende ?? []).map((a) => [a.utente_id, a.nome_attivita]));
  return rows.map((r) => ({
    ...r,
    cliente: map.get(r[key]) ?? "—",
  }));
}

export type AdminCreateClientResult = {
  clientId: string;
  email: string;
  tempPassword: string;
  siteUrl: string;
  codiceCliente: string;
  nomeAttivita: string;
};

export async function adminCreateClient(input: {
  nome: string;
  cognome: string;
  email: string;
  nomeAttivita: string;
  telefono?: string;
  sectorTemplate?: "interior-designer" | "generic";
  siteTemplate?: "interior-designer" | "generic" | "marco-posata";
  sendWelcomeEmail?: boolean;
}): Promise<AdminCreateClientResult> {
  await assertAdminAccess();

  const {
    generateTempPassword,
    provisionClientAccount,
  } = await import("@/lib/data/provision-client");
  const { siteBaseUrl, sendTransactionalEmail } = await import("@/lib/email");

  const tempPassword = generateTempPassword();
  const { session, siteUrl } = await provisionClientAccount({
    nome: input.nome,
    cognome: input.cognome,
    email: input.email,
    password: tempPassword,
    nomeAttivita: input.nomeAttivita,
    telefono: input.telefono,
    sectorTemplate: input.sectorTemplate ?? "interior-designer",
    siteTemplate: input.siteTemplate,
    mode: "trial",
  });

  if (input.sendWelcomeEmail !== false) {
    const loginUrl = `${siteBaseUrl()}/login`;
    await sendTransactionalEmail({
      to: input.email,
      subject: `Il tuo account GESTA è pronto — ${input.nomeAttivita}`,
      text: [
        `Ciao ${input.nome},`,
        "",
        `Il tuo sito e la dashboard GESTA sono stati attivati in prova gratuita (30 giorni).`,
        "",
        `Sito: ${siteUrl}`,
        `Dashboard: ${loginUrl}`,
        `Email: ${input.email}`,
        `Password temporanea: ${tempPassword}`,
        "",
        "Ti consigliamo di cambiare la password al primo accesso.",
        "",
        "GESTA",
      ].join("\n"),
    });
  }

  return {
    clientId: session.id,
    email: session.email,
    tempPassword,
    siteUrl,
    codiceCliente: session.codiceCliente,
    nomeAttivita: session.azienda.nomeAttivita,
  };
}

export async function adminResetClientPassword(
  clientId: string,
  newPassword: string
): Promise<void> {
  await assertAdminAccess();
  if (newPassword.length < 8) throw new Error("Password minimo 8 caratteri");
  const hash = await hashPassword(newPassword);
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("users")
    .update({ password_hash: hash })
    .eq("id", clientId)
    .eq("is_admin", false);
  if (error) throw new Error(error.message);
}
