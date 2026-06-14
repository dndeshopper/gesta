import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "gesta_session";
const IMPERSONATE_COOKIE = "gesta_impersonate";

type TokenPayload = {
  userId?: string;
  role?: "admin" | "client";
};

function sessionSecret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "development") {
    return "gesta-dev-session-secret-change-in-production-32";
  }
  return null;
}

async function readToken(request: NextRequest): Promise<{
  valid: boolean;
  role?: "admin" | "client";
}> {
  const secret = sessionSecret();
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token || !secret) return { valid: false };

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );
    const p = payload as TokenPayload;
    const role = p.role === "admin" || p.role === "client" ? p.role : undefined;
    if (!role) return { valid: false };
    return { valid: true, role };
  } catch {
    return { valid: false };
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { valid, role } = await readToken(request);
  const impersonating = Boolean(
    request.cookies.get(IMPERSONATE_COOKIE)?.value
  );

  const isAdminArea = pathname.startsWith("/admin");
  const isClientDashboard = pathname.startsWith("/dashboard");
  const isAuthPage =
    pathname.startsWith("/area-clienti") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/registrati") ||
    pathname.startsWith("/recupera-password") ||
    pathname.startsWith("/reimposta-password");

  if (isAdminArea && !valid) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (isAdminArea && valid && role !== "admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  if (isClientDashboard && !valid) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (isClientDashboard && valid && role === "admin" && !impersonating) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }

  if (isClientDashboard && valid && role === "client") {
    return NextResponse.next();
  }

  if (isClientDashboard && valid && role === "admin" && impersonating) {
    return NextResponse.next();
  }

  if (isAuthPage && valid && role) {
    const url = request.nextUrl.clone();
    url.pathname = role === "admin" ? "/admin" : "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/area-clienti",
    "/login",
    "/registrati",
    "/recupera-password",
    "/reimposta-password",
  ],
};
