import "server-only";
import {
  getImpersonateUserId,
  getSession,
  type SessionPayload,
} from "@/lib/auth/session";
import { assertAdminSession } from "@/lib/auth/rbac";
import { getUserById } from "@/lib/data/users";
import type { UserSession } from "@/lib/data/types";

export async function getSessionPayload(): Promise<SessionPayload | null> {
  return getSession();
}

export async function getAdminUser(): Promise<UserSession | null> {
  const session = await getSession();
  if (!session || session.role !== "admin") return null;
  const user = await getUserById(session.userId);
  if (!user?.isAdmin) return null;
  return user;
}

export async function requireAdmin(): Promise<UserSession> {
  const session = await getSession();
  assertAdminSession(session);
  const user = await getUserById(session!.userId);
  if (!user?.isAdmin) {
    throw new Error("Accesso riservato agli amministratori");
  }
  return user;
}

export async function isImpersonating(): Promise<boolean> {
  const session = await getSession();
  if (session?.role !== "admin") return false;
  return Boolean(await getImpersonateUserId());
}

/** Utente effettivo nella dashboard cliente (cliente o impersonificato). */
export async function getCurrentUser(): Promise<UserSession | null> {
  const session = await getSession();
  if (!session) return null;

  if (session.role === "admin") {
    const impersonateId = await getImpersonateUserId();
    if (impersonateId) {
      return getUserById(impersonateId);
    }
    return null;
  }

  return getUserById(session.userId);
}

export async function requireUser(): Promise<UserSession> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Non autenticato");
  }
  return user;
}
