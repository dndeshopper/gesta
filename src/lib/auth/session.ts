import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "gesta_session";
export const IMPERSONATE_COOKIE = "gesta_impersonate";

export type UserRole = "admin" | "client";

export type SessionPayload = {
  userId: string;
  email: string;
  role: UserRole;
};

function getSecret() {
  let secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "development") {
      secret = "gesta-dev-session-secret-change-in-production-32";
    } else {
      throw new Error(
        "SESSION_SECRET mancante o troppo corto (minimo 32 caratteri). Aggiungilo in .env.local"
      );
    }
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    const userId = payload.userId as string;
    const email = payload.email as string;
    const role = payload.role as UserRole;
    if (!userId || !email) return null;
    if (role !== "admin" && role !== "client") return null;
    return { userId, email, role };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getImpersonateUserId(): Promise<string | null> {
  const store = await cookies();
  const id = store.get(IMPERSONATE_COOKIE)?.value;
  return id && id.length > 0 ? id : null;
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function setImpersonateCookie(userId: string) {
  const store = await cookies();
  store.set(IMPERSONATE_COOKIE, userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function clearImpersonateCookie() {
  const store = await cookies();
  store.delete(IMPERSONATE_COOKIE);
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(IMPERSONATE_COOKIE);
}
