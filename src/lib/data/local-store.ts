import "server-only";

import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { generateCodiceCliente } from "@/lib/auth/codice-cliente";
import { hashPassword } from "@/lib/auth/password";
import {
  MODULE_CATALOG,
  STARTER_MODULE_SLUGS,
} from "@/lib/data/module-catalog";
import type {
  ClientModuleEntry,
  DashboardStats,
  DomainStatus,
  Invoice,
  Plan,
  SubscriptionInfo,
  UserSession,
} from "@/lib/data/types";

const DATA_DIR = path.join(process.cwd(), ".gesta");
const DATA_FILE = path.join(DATA_DIR, "local-db.json");

type LocalUser = {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  password_hash: string;
  codice_cliente: string;
  piano_attivo: Plan;
  is_admin: boolean;
  reset_token: string | null;
  reset_token_expires: string | null;
  created_at: string;
};

type LocalAzienda = {
  id: string;
  utente_id: string;
  nome_attivita: string;
  categoria: string | null;
  telefono: string | null;
  email: string | null;
  indirizzo: string | null;
  custom_domain: string | null;
  domain_status: DomainStatus;
  website_url: string | null;
};

type LocalSubscription = {
  utente_id: string;
  piano: string;
  prezzo_mensile: number;
  stato_pagamento: string;
  prossimo_rinnovo: string | null;
};

type LocalUserModule = {
  utente_id: string;
  module_slug: string;
  enabled: boolean;
};

type LocalCustomModule = {
  utente_id: string;
  name: string;
  slug: string;
  description: string | null;
};

type LocalDb = {
  users: LocalUser[];
  aziende: LocalAzienda[];
  subscriptions: LocalSubscription[];
  user_modules: LocalUserModule[];
  custom_modules: LocalCustomModule[];
};

const emptyDb = (): LocalDb => ({
  users: [],
  aziende: [],
  subscriptions: [],
  user_modules: [],
  custom_modules: [],
});

async function readDb(): Promise<LocalDb> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return { ...emptyDb(), ...JSON.parse(raw) } as LocalDb;
  } catch {
    return emptyDb();
  }
}

async function writeDb(db: LocalDb): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(db, null, 2), "utf8");
}

function mapSession(user: LocalUser, azienda: LocalAzienda): UserSession {
  return {
    id: user.id,
    nome: user.nome,
    cognome: user.cognome,
    email: user.email,
    codiceCliente: user.codice_cliente,
    pianoAttivo: user.piano_attivo,
    isAdmin: user.is_admin,
    azienda: {
      id: azienda.id,
      nomeAttivita: azienda.nome_attivita,
      categoria: azienda.categoria,
      telefono: azienda.telefono,
      email: azienda.email,
      indirizzo: azienda.indirizzo,
      customDomain: azienda.custom_domain,
      domainStatus: azienda.domain_status,
      websiteUrl: azienda.website_url,
    },
  };
}

function nextMonthDate(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

async function uniqueCodice(db: LocalDb): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const code = generateCodiceCliente();
    if (!db.users.some((u) => u.codice_cliente === code)) return code;
  }
  throw new Error("Impossibile generare codice cliente univoco");
}

export async function localSetUserAdminFlag(
  userId: string,
  isAdmin: boolean
): Promise<void> {
  const db = await readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return;
  user.is_admin = isAdmin;
  await writeDb(db);
}

export async function localGetUserByEmail(
  email: string
): Promise<LocalUser | null> {
  const db = await readDb();
  return (
    db.users.find((u) => u.email === email.toLowerCase().trim()) ?? null
  );
}

export async function localEnsureAziendaForUser(
  userId: string,
  input: { email: string; nomeAttivita: string }
): Promise<void> {
  const db = await readDb();
  if (db.aziende.some((a) => a.utente_id === userId)) return;
  const user = db.users.find((u) => u.id === userId);
  if (!user) return;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  db.aziende.push({
    id: randomUUID(),
    utente_id: userId,
    nome_attivita: input.nomeAttivita,
    categoria: null,
    telefono: null,
    email: input.email.toLowerCase().trim(),
    indirizzo: null,
    custom_domain: null,
    domain_status: "not_connected",
    website_url: siteUrl,
  });
  await writeDb(db);
}

export async function localGetUserById(id: string): Promise<UserSession | null> {
  const db = await readDb();
  const user = db.users.find((u) => u.id === id);
  if (!user) return null;
  const azienda = db.aziende.find((a) => a.utente_id === id);
  if (!azienda) return null;
  return mapSession(user, azienda);
}

export async function localRegisterUser(input: {
  nome: string;
  cognome: string;
  email: string;
  password: string;
  nomeAttivita: string;
  categoria?: string;
  telefono?: string;
}): Promise<UserSession> {
  const db = await readDb();
  const email = input.email.toLowerCase().trim();

  if (db.users.some((u) => u.email === email)) {
    throw new Error("Email già registrata");
  }

  const passwordHash = await hashPassword(input.password);
  const codiceCliente = await uniqueCodice(db);
  const userId = randomUUID();
  const aziendaId = randomUUID();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const user: LocalUser = {
    id: userId,
    nome: input.nome.trim(),
    cognome: input.cognome.trim(),
    email,
    password_hash: passwordHash,
    codice_cliente: codiceCliente,
    piano_attivo: "starter",
    is_admin: db.users.length === 0,
    reset_token: null,
    reset_token_expires: null,
    created_at: new Date().toISOString(),
  };

  const azienda: LocalAzienda = {
    id: aziendaId,
    utente_id: userId,
    nome_attivita: input.nomeAttivita.trim(),
    categoria: input.categoria?.trim() || null,
    telefono: input.telefono?.trim() || null,
    email,
    indirizzo: null,
    custom_domain: null,
    domain_status: "not_connected",
    website_url: siteUrl,
  };

  db.users.push(user);
  db.aziende.push(azienda);
  db.subscriptions.push({
    utente_id: userId,
    piano: "starter",
    prezzo_mensile: 99,
    stato_pagamento: "active",
    prossimo_rinnovo: nextMonthDate(),
  });

  for (const slug of STARTER_MODULE_SLUGS) {
    db.user_modules.push({
      utente_id: userId,
      module_slug: slug,
      enabled: true,
    });
  }

  await writeDb(db);
  return mapSession(user, azienda);
}

export async function localSetPasswordResetToken(
  email: string,
  token: string,
  expiresAt: Date
) {
  const db = await readDb();
  const user = db.users.find(
    (u) => u.email === email.toLowerCase().trim()
  );
  if (!user) return;
  user.reset_token = token;
  user.reset_token_expires = expiresAt.toISOString();
  await writeDb(db);
}

export async function localResetPasswordWithToken(
  token: string,
  newPassword: string
): Promise<boolean> {
  const db = await readDb();
  const user = db.users.find((u) => u.reset_token === token);
  if (!user?.reset_token_expires) return false;
  if (new Date(user.reset_token_expires) < new Date()) return false;

  user.password_hash = await hashPassword(newPassword);
  user.reset_token = null;
  user.reset_token_expires = null;
  await writeDb(db);
  return true;
}

export async function localGetEnabledEntries(
  utenteId: string
): Promise<ClientModuleEntry[]> {
  const db = await readDb();
  let backfill = false;
  for (const slug of STARTER_MODULE_SLUGS) {
    const exists = db.user_modules.some(
      (m) => m.utente_id === utenteId && m.module_slug === slug
    );
    if (!exists) {
      db.user_modules.push({
        utente_id: utenteId,
        module_slug: slug,
        enabled: true,
      });
      backfill = true;
    }
  }
  if (backfill) await writeDb(db);

  const enabled = new Set(
    db.user_modules
      .filter((m) => m.utente_id === utenteId && m.enabled)
      .map((m) => m.module_slug)
  );

  const catalog = MODULE_CATALOG.filter(
    (m) => enabled.has(m.slug) && STARTER_MODULE_SLUGS.includes(m.slug as (typeof STARTER_MODULE_SLUGS)[number])
  ).map(
    (m) => ({
      slug: m.slug,
      name: m.name,
      description: m.description,
      icon: m.icon,
      category: m.category,
      isCustom: false,
    })
  );

  return catalog;
}

export async function localGetDashboardStats(
  _utenteId: string
): Promise<DashboardStats> {
  return {
    leads: 0,
    appointments: 0,
    aiConversations: 0,
    automationsActive: 0,
    aiUsagePercent: 0,
  };
}

export async function localGetSubscription(
  utenteId: string
): Promise<SubscriptionInfo | null> {
  const db = await readDb();
  const sub = db.subscriptions.find((s) => s.utente_id === utenteId);
  if (!sub) return null;
  return {
    piano: sub.piano,
    prezzoMensile: sub.prezzo_mensile,
    statoPagamento: sub.stato_pagamento,
    prossimoRinnovo: sub.prossimo_rinnovo,
  };
}

export async function localGetInvoices(_utenteId: string): Promise<Invoice[]> {
  return [];
}

export async function localListAllUsersForAdmin() {
  const db = await readDb();
  return db.users.map((u) => {
    const azienda = db.aziende.find((a) => a.utente_id === u.id);
    return {
      id: u.id,
      nome: u.nome,
      cognome: u.cognome,
      email: u.email,
      codiceCliente: u.codice_cliente,
      pianoAttivo: u.piano_attivo,
      nomeAttivita: azienda?.nome_attivita ?? "—",
    };
  });
}

export async function localGetEnabledModuleIds(utenteId: string): Promise<string[]> {
  const db = await readDb();
  return db.user_modules
    .filter((m) => m.utente_id === utenteId && m.enabled)
    .map((m) => m.module_slug);
}

export async function localSetModuleEnabled(
  utenteId: string,
  moduleSlug: string,
  enabled: boolean
) {
  const db = await readDb();
  const row = db.user_modules.find(
    (m) => m.utente_id === utenteId && m.module_slug === moduleSlug
  );
  if (row) row.enabled = enabled;
  else db.user_modules.push({ utente_id: utenteId, module_slug: moduleSlug, enabled });
  await writeDb(db);
}

export async function localCreateUserCustomModule(input: {
  utenteId: string;
  name: string;
  description?: string;
}) {
  const slug = `custom-${input.name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")}`;
  const db = await readDb();
  db.custom_modules.push({
    utente_id: input.utenteId,
    name: input.name.trim(),
    slug,
    description: input.description?.trim() || null,
  });
  await writeDb(db);
}

export async function localConnectAziendaDomain(
  utenteId: string,
  domain: string
) {
  const normalized = domain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  if (!normalized) throw new Error("Dominio non valido");

  const db = await readDb();
  const azienda = db.aziende.find((a) => a.utente_id === utenteId);
  if (!azienda) throw new Error("Azienda non trovata");
  azienda.custom_domain = normalized;
  azienda.domain_status = "pending";
  await writeDb(db);
}
