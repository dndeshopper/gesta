import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/data/access";
import { isModuleEnabledForUser } from "@/lib/data/modules";
import { resolveSearchCities } from "@/modules/opportunity-radar/services/italian-city-resolver";
import { searchRealEstateMarket } from "@/modules/opportunity-radar/services/real-estate-radar";
import type { RealEstateSearchParams } from "@/modules/opportunity-radar/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }

    if (!(await isModuleEnabledForUser(user.id, "opportunity-radar"))) {
      return NextResponse.json(
        { error: "Modulo Radar non disponibile" },
        { status: 403 }
      );
    }

    const body = (await request.json()) as RealEstateSearchParams;
    const cities = resolveSearchCities(body);

    if (cities.length === 0) {
      return NextResponse.json(
        { error: "Inserisci almeno una città" },
        { status: 400 }
      );
    }

    const result = await searchRealEstateMarket({
      citta: cities,
      tipo: body.tipo?.trim(),
      prezzoMin: body.prezzoMin,
      prezzoMax: body.prezzoMax,
      superficieMin: body.superficieMin,
    });

    return NextResponse.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Errore ricerca";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
