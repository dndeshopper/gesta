import { NextResponse } from "next/server";
import { resolveItalianCity } from "@/modules/opportunity-radar/services/italian-city-resolver";

export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name")?.trim() ?? "";
  if (!name) {
    return NextResponse.json({ valid: false });
  }

  const resolved = resolveItalianCity(name);
  if (!resolved) {
    return NextResponse.json({ valid: false });
  }

  return NextResponse.json({ valid: true, label: resolved.label });
}
