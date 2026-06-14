import "server-only";
import type { SessionPayload, UserRole } from "@/lib/auth/session";

export function roleFromIsAdmin(isAdmin: boolean): UserRole {
  return isAdmin ? "admin" : "client";
}

export function isAdminSession(session: SessionPayload | null): boolean {
  return session?.role === "admin";
}

export function isClientSession(session: SessionPayload | null): boolean {
  return session?.role === "client";
}

export function assertAdminSession(session: SessionPayload | null): void {
  if (!isAdminSession(session)) {
    throw new Error("Accesso riservato agli amministratori");
  }
}
