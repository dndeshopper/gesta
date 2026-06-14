import { NextResponse } from "next/server";
import { searchItalianCities } from "@/modules/opportunity-radar/services/italian-city-resolver";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  const results = searchItalianCities(q);
  return NextResponse.json(results);
}
