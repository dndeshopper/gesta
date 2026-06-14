import "server-only";

import { randomBytes } from "crypto";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { isDatabaseConfigured } from "@/lib/supabase/config";
import { generateCodiceCliente } from "@/lib/auth/codice-cliente";
import { hashPassword } from "@/lib/auth/password";
import { STARTER_MODULE_SLUGS } from "@/lib/data/module-catalog";
import {
  createTrialSubscriptionRecord,
  TRIAL_DAYS,
} from "@/lib/data/subscription-lifecycle";
import {
  getSectorTemplate,
  type SectorTemplateId,
} from "@/lib/data/sector-templates";
import { clientSiteUrl, slugifySiteName } from "@/lib/site/slug";
import {
  isSiteTemplateId,
  type SiteTemplateId,
} from "@/site-templates/types";
import { getUserByEmail } from "@/lib/data/users";
import type { UserSession } from "@/lib/data/types";

function isMissingColumnError(message: string): boolean {
  return (
    message.includes("does not exist") ||
    (message.includes("column") && message.includes("aziende"))
  );
}

function mapSupabaseError(message: string): string {
  if (message.includes("duplicate key") && message.includes("email")) {
    return "Email già registrata";
  }
  if (message.includes("does not exist") && message.includes("column")) {
    return "Database non aggiornato. Esegui supabase/setup-primo-cliente.sql.";
  }
  return message;
}

async function uniqueCodice(): Promise<string> {
  const db = createSupabaseAdmin();
  for (let attempt = 0; attempt < 20; attempt++) {
    const code = generateCodiceCliente();
    const { data } = await db
      .from("users")
      .select("id")
      .eq("codice_cliente", code)
      .maybeSingle();
    if (!data) return code;
  }
  throw new Error("Impossibile generare codice cliente univoco");
}

export function generateTempPassword(): string {
  return randomBytes(9).toString("base64url").slice(0, 12);
}

function nextMonthDate(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

export type ProvisionClientInput = {
  nome: string;
  cognome: string;
  email: string;
  password: string;
  nomeAttivita: string;
  categoria?: string;
  telefono?: string;
  sectorTemplate?: SectorTemplateId;
  siteTemplate?: SiteTemplateId;
  mode: "trial" | "active";
};

export type ProvisionClientResult = {
  session: UserSession;
  siteSlug: string;
  siteUrl: string;
  tempPassword?: string;
};

export async function provisionClientAccount(
  input: ProvisionClientInput
): Promise<ProvisionClientResult> {
  if (!isDatabaseConfigured()) {
    throw new Error("Supabase non configurato");
  }

  const db = createSupabaseAdmin();
  const email = input.email.toLowerCase().trim();

  const existing = await getUserByEmail(email);
  if (existing) throw new Error("Email già registrata");

  const passwordHash = await hashPassword(input.password);
  const codiceCliente = await uniqueCodice();
  const template = getSectorTemplate(input.sectorTemplate ?? "generic");
  const categoria = input.categoria?.trim() || template.categoria;
  const siteTemplate: SiteTemplateId =
    input.siteTemplate ??
    (input.sectorTemplate === "interior-designer"
      ? "interior-designer"
      : "generic");

  const { data: user, error: userErr } = await db
    .from("users")
    .insert({
      nome: input.nome.trim(),
      cognome: input.cognome.trim(),
      email,
      password_hash: passwordHash,
      codice_cliente: codiceCliente,
      piano_attivo: "starter",
      is_admin: false,
      account_status: "active",
    })
    .select("*")
    .single();

  if (userErr || !user) {
    throw new Error(mapSupabaseError(userErr?.message ?? "Creazione utente fallita"));
  }

  const siteSlug =
    slugifySiteName(input.nomeAttivita.trim()) ||
    `cliente-${codiceCliente.slice(-6).toLowerCase()}`;
  const siteUrl = clientSiteUrl(siteSlug);

  const baseAzienda = {
    utente_id: user.id,
    nome_attivita: input.nomeAttivita.trim(),
    categoria,
    telefono: input.telefono?.trim() || null,
    email,
    website_url: siteUrl,
    domain_status: "not_connected",
  };

  const fullAzienda = {
    ...baseAzienda,
    site_slug: siteSlug,
    site_template: isSiteTemplateId(siteTemplate) ? siteTemplate : "generic",
    hero_titolo: input.nomeAttivita.trim(),
    hero_sottotitolo: template.heroSottotitolo,
    about_testo: template.aboutTesto,
    knowledge_base: template.knowledgeBase,
    servizi: template.servizi,
    social_links: {},
  };

  let aziendaInsert = await db
    .from("aziende")
    .insert(fullAzienda)
    .select("*")
    .single();

  if (aziendaInsert.error && isMissingColumnError(aziendaInsert.error.message)) {
    aziendaInsert = await db
      .from("aziende")
      .insert(baseAzienda)
      .select("*")
      .single();
  }

  if (aziendaInsert.error || !aziendaInsert.data) {
    await db.from("users").delete().eq("id", user.id);
    throw new Error(
      mapSupabaseError(aziendaInsert.error?.message ?? "Errore creazione azienda")
    );
  }

  const azienda = aziendaInsert.data;

  try {
    if (input.mode === "trial") {
      await createTrialSubscriptionRecord(user.id as string, TRIAL_DAYS);
    } else {
      const { error: subErr } = await db.from("subscriptions").insert({
        utente_id: user.id,
        piano: "starter",
        prezzo_mensile: 99,
        stato_pagamento: "active",
        prossimo_rinnovo: nextMonthDate(),
      });
      if (subErr) throw new Error(subErr.message);
    }
  } catch (e) {
    await db.from("aziende").delete().eq("utente_id", user.id);
    await db.from("users").delete().eq("id", user.id);
    throw e;
  }

  const { data: modules } = await db
    .from("modules")
    .select("id, slug")
    .in("slug", [...STARTER_MODULE_SLUGS]);

  if (!modules?.length || modules.length < STARTER_MODULE_SLUGS.length) {
    await db.from("subscriptions").delete().eq("utente_id", user.id);
    await db.from("aziende").delete().eq("utente_id", user.id);
    await db.from("users").delete().eq("id", user.id);
    throw new Error("Moduli core mancanti nel database.");
  }

  const { error: modErr } = await db.from("user_modules").insert(
    modules.map((m) => ({
      utente_id: user.id,
      module_id: m.id,
      enabled: true,
    }))
  );

  if (modErr) {
    await db.from("subscriptions").delete().eq("utente_id", user.id);
    await db.from("aziende").delete().eq("utente_id", user.id);
    await db.from("users").delete().eq("id", user.id);
    throw new Error(mapSupabaseError(modErr.message));
  }

  const { buildUserSession } = await import("@/lib/data/users");
  const session = buildUserSession(user as never, azienda as never);

  return {
    session,
    siteSlug,
    siteUrl,
  };
}
