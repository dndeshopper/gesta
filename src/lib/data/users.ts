import "server-only";

import { randomBytes } from "crypto";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import type { InviteEntry } from "@/lib/auth/invite-codes";

import { isDatabaseConfigured } from "@/lib/supabase/config";

import { hashPassword } from "@/lib/auth/password";

import {

  localGetUserByEmail,

  localGetUserById,

  localRegisterUser,

  localResetPasswordWithToken,

  localSetPasswordResetToken,

  localSetUserAdminFlag,

  localEnsureAziendaForUser,

} from "@/lib/data/local-store";

import type { DomainStatus, Plan, UserSession } from "@/lib/data/types";



type RawUser = {

  id: string;

  nome: string;

  cognome: string;

  email: string;

  password_hash: string;

  codice_cliente: string;

  piano_attivo: string;

  is_admin: boolean;

  account_status?: string;

};



type RawAzienda = {

  id: string;

  utente_id: string;

  nome_attivita: string;

  categoria: string | null;

  telefono: string | null;

  email: string | null;

  indirizzo: string | null;

  custom_domain: string | null;

  domain_status: string;

  website_url: string | null;

};



function mapSupabaseError(message: string): string {

  if (message.includes("relation") && message.includes("does not exist")) {

    return "Database non inizializzato. Esegui le migration Supabase (0001 e 0002) nel SQL Editor.";

  }

  if (message.includes("duplicate key") && message.includes("email")) {

    return "Email già registrata";

  }

  if (message.includes("does not exist") && message.includes("column")) {

    return "Database non aggiornato. Esegui supabase/setup-parte4-production-features.sql nel SQL Editor di Supabase.";

  }

  return message;

}

export async function getUserByEmail(email: string): Promise<RawUser | null> {

  if (!isDatabaseConfigured()) {

    return localGetUserByEmail(email);

  }

  const db = createSupabaseAdmin();

  const { data, error } = await db

    .from("users")

    .select("*")

    .eq("email", email.toLowerCase().trim())

    .maybeSingle();

  if (error) throw new Error(mapSupabaseError(error.message));

  return data as RawUser | null;

}



export async function getUserById(id: string): Promise<UserSession | null> {

  if (!isDatabaseConfigured()) {

    return localGetUserById(id);

  }

  const db = createSupabaseAdmin();

  const { data: user, error: userErr } = await db

    .from("users")

    .select("*")

    .eq("id", id)

    .maybeSingle();

  if (userErr) throw new Error(mapSupabaseError(userErr.message));

  if (!user) return null;

  if ((user as RawUser).account_status === "disabled") return null;



  const { data: azienda, error: azErr } = await db

    .from("aziende")

    .select("*")

    .eq("utente_id", id)

    .maybeSingle();

  if (azErr) throw new Error(mapSupabaseError(azErr.message));

  if (!azienda) return null;



  return buildUserSession(user as RawUser, azienda as RawAzienda);

}



export async function registerUser(input: {

  nome: string;

  cognome: string;

  email: string;

  password: string;

  nomeAttivita: string;

  categoria?: string;

  telefono?: string;

}): Promise<UserSession> {

  if (!isDatabaseConfigured()) {

    return localRegisterUser(input);

  }

  const { provisionClientAccount } = await import("@/lib/data/provision-client");
  const templateId =
    input.categoria?.toLowerCase().includes("interior") ||
    input.categoria?.toLowerCase().includes("design")
      ? ("interior-designer" as const)
      : ("generic" as const);

  const { session } = await provisionClientAccount({
    ...input,
    mode: "trial",
    sectorTemplate: templateId,
  });

  return session;

}



export async function setPasswordResetToken(

  email: string,

  token: string,

  expiresAt: Date

) {

  if (!isDatabaseConfigured()) {

    return localSetPasswordResetToken(email, token, expiresAt);

  }

  const db = createSupabaseAdmin();

  await db

    .from("users")

    .update({

      reset_token: token,

      reset_token_expires: expiresAt.toISOString(),

    })

    .eq("email", email.toLowerCase().trim());

}



export async function resetPasswordWithToken(

  token: string,

  newPassword: string

): Promise<boolean> {

  if (!isDatabaseConfigured()) {

    return localResetPasswordWithToken(token, newPassword);

  }

  const db = createSupabaseAdmin();

  const { data } = await db

    .from("users")

    .select("*")

    .eq("reset_token", token)

    .maybeSingle();



  if (!data) return false;

  const row = data as RawUser & {

    reset_token_expires: string | null;

  };

  if (

    !row.reset_token_expires ||

    new Date(row.reset_token_expires) < new Date()

  ) {

    return false;

  }



  const passwordHash = await hashPassword(newPassword);

  await db

    .from("users")

    .update({

      password_hash: passwordHash,

      reset_token: null,

      reset_token_expires: null,

    })

    .eq("id", row.id);



  return true;

}



export function buildUserSession(user: RawUser, azienda: RawAzienda): UserSession {

  return {

    id: user.id,

    nome: user.nome,

    cognome: user.cognome,

    email: user.email,

    codiceCliente: user.codice_cliente,

    pianoAttivo: (user.piano_attivo as Plan) ?? "starter",

    isAdmin: user.is_admin,

    azienda: {

      id: azienda.id,

      nomeAttivita: azienda.nome_attivita,

      categoria: azienda.categoria,

      telefono: azienda.telefono,

      email: azienda.email,

      indirizzo: azienda.indirizzo,

      customDomain: azienda.custom_domain,

      domainStatus: (azienda.domain_status as DomainStatus) ?? "not_connected",

      websiteUrl: azienda.website_url,

    },

  };

}



export async function setUserAdminFlag(userId: string, isAdmin: boolean): Promise<void> {

  if (!isDatabaseConfigured()) {

    await localSetUserAdminFlag(userId, isAdmin);

    return;

  }



  const db = createSupabaseAdmin();

  const { error } = await db.from("users").update({ is_admin: isAdmin }).eq("id", userId);

  if (error) throw new Error(mapSupabaseError(error.message));

}



/** Account per accesso con codice invito (crea utente se non esiste). */

export async function loginWithInviteEntry(

  entry: InviteEntry

): Promise<{ id: string; email: string; isAdmin: boolean }> {

  const email = entry.email.toLowerCase().trim();

  const raw = await getUserByEmail(email);



  if (!raw) {

    const password = randomBytes(24).toString("base64url");

    const session = await registerUser({

      nome: entry.nome,

      cognome: entry.cognome,

      email,

      password,

      nomeAttivita: entry.nomeAttivita,

    });

    if (entry.isAdmin) {

      await setUserAdminFlag(session.id, true);

    }

    return {
      id: session.id,
      email: session.email,
      isAdmin: Boolean(entry.isAdmin),
    };

  }

  if (raw.account_status === "disabled") {
    throw new Error("Account disattivato");
  }



  await ensureAziendaForUser(raw.id, entry);

  if (entry.isAdmin && !raw.is_admin) {

    await setUserAdminFlag(raw.id, true);

  }



  return {
    id: raw.id,
    email: raw.email,
    isAdmin: entry.isAdmin || raw.is_admin,
  };

}



async function ensureAziendaForUser(

  userId: string,

  entry: InviteEntry

): Promise<void> {

  if (!isDatabaseConfigured()) {

    await localEnsureAziendaForUser(userId, {

      email: entry.email,

      nomeAttivita: entry.nomeAttivita,

    });

    return;

  }



  const db = createSupabaseAdmin();

  const { data: existing } = await db

    .from("aziende")

    .select("id")

    .eq("utente_id", userId)

    .maybeSingle();

  if (existing) return;



  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { error } = await db.from("aziende").insert({

    utente_id: userId,

    nome_attivita: entry.nomeAttivita,

    categoria: null,

    telefono: null,

    email: entry.email.toLowerCase().trim(),

    website_url: siteUrl,

    domain_status: "not_connected",

  });

  if (error) throw new Error(mapSupabaseError(error.message));

}


