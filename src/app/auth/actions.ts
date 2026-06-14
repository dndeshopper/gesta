"use server";

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { verifyPassword } from "@/lib/auth/password";
import { roleFromIsAdmin } from "@/lib/auth/rbac";
import {
  clearImpersonateCookie,
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
} from "@/lib/auth/session";
import { resolveInviteEntry } from "@/lib/auth/invite-codes";
import { sendTransactionalEmail, siteBaseUrl } from "@/lib/email";
import {
  getUserByEmail,
  loginWithInviteEntry,
  registerUser,
  resetPasswordWithToken,
  setPasswordResetToken,
} from "@/lib/data/users";

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string } | null> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email e password obbligatorie" };
  }

  const user = await getUserByEmail(email);
  if (!user) return { error: "Credenziali non valide" };
  if (user.account_status === "disabled") {
    return { error: "Account disattivato. Contatta il supporto." };
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) return { error: "Credenziali non valide" };

  await clearImpersonateCookie();
  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    role: roleFromIsAdmin(user.is_admin),
  });
  await setSessionCookie(token);
  redirect(user.is_admin ? "/admin" : "/dashboard");
}

export async function inviteLoginAction(
  _prev: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string } | null> {
  const code = String(formData.get("inviteCode") ?? "").trim();

  if (!code) {
    return { error: "Inserisci il codice invito" };
  }

  const entry = resolveInviteEntry(code);
  if (!entry) {
    return { error: "Codice invito non valido" };
  }

  if (entry.isAdmin && code.trim().toUpperCase() !== "2511") {
    return { error: "Codice invito non valido" };
  }

  let account: { id: string; email: string; isAdmin: boolean };
  try {
    account = await loginWithInviteEntry(entry);
  } catch (e) {
    if (isRedirectError(e)) throw e;
    return {
      error: e instanceof Error ? e.message : "Accesso con invito non riuscito",
    };
  }

  await clearImpersonateCookie();
  const token = await createSessionToken({
    userId: account.id,
    email: account.email,
    role: roleFromIsAdmin(account.isAdmin),
  });
  await setSessionCookie(token);
  redirect(account.isAdmin ? "/admin" : "/dashboard");
}

export async function registerAction(
  _prev: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string } | null> {
  const nome = String(formData.get("nome") ?? "").trim();
  const cognome = String(formData.get("cognome") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const nomeAttivita = String(formData.get("nomeAttivita") ?? "").trim();
  const categoria = String(formData.get("categoria") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();

  if (!nome || !cognome || !email || !password || !nomeAttivita) {
    return { error: "Compila tutti i campi obbligatori" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Inserisci un indirizzo email valido" };
  }
  if (password.length < 8) {
    return { error: "La password deve avere almeno 8 caratteri" };
  }
  if (password !== confirm) {
    return { error: "Le password non coincidono" };
  }

  let user;
  try {
    user = await registerUser({
      nome,
      cognome,
      email,
      password,
      nomeAttivita,
      categoria,
      telefono,
    });
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Registrazione non riuscita",
    };
  }

  await clearImpersonateCookie();
  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    role: "client",
  });
  await setSessionCookie(token);
  redirect("/dashboard");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/login");
}

export async function forgotPasswordAction(
  _prev: { error?: string; success?: string } | null,
  formData: FormData
) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Inserisci la tua email" };

  const user = await getUserByEmail(email);
  if (user) {
    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await setPasswordResetToken(email, token, expires);
    const resetUrl = `${siteBaseUrl()}/reimposta-password?token=${token}`;
    const sent = await sendTransactionalEmail({
      to: email,
      subject: "Reimposta la password — GESTA",
      text: [
        "Hai richiesto il reset della password GESTA.",
        "",
        `Apri questo link (valido 1 ora): ${resetUrl}`,
        "",
        "Se non hai richiesto tu il reset, ignora questa email.",
      ].join("\n"),
    });
    if (!sent) {
      console.info("[GESTA] Reset token (SMTP non configurato):", resetUrl);
    }
  }

  return {
    success:
      "Se l'email è registrata, riceverai le istruzioni per reimpostare la password.",
  };
}

export async function resetPasswordAction(
  _prev: { error?: string } | null,
  formData: FormData
) {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!token || !password) return { error: "Dati mancanti" };
  if (password !== confirm) return { error: "Le password non coincidono" };
  if (password.length < 8) {
    return { error: "La password deve avere almeno 8 caratteri" };
  }

  const ok = await resetPasswordWithToken(token, password);
  if (!ok) return { error: "Link non valido o scaduto" };

  redirect("/login?reset=ok");
}
