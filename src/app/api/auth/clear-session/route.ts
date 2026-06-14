import { NextResponse } from "next/server";
import { IMPERSONATE_COOKIE, SESSION_COOKIE } from "@/lib/auth/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const to = url.searchParams.get("to") ?? "/login";
  const target = to.startsWith("/") ? to : "/login";
  const res = NextResponse.redirect(new URL(target, request.url));
  res.cookies.delete(SESSION_COOKIE);
  res.cookies.delete(IMPERSONATE_COOKIE);
  return res;
}
