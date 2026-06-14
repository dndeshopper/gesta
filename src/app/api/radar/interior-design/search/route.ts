import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/data/access";
import { isModuleEnabledForUser } from "@/lib/data/modules";
import { resolveSearchCities } from "@/modules/opportunity-radar/services/italian-city-resolver";
import { searchInteriorDesignOpportunities } from "@/modules/opportunity-radar/services/interior-design-radar";
import type { InteriorDesignSearchParams } from "@/modules/opportunity-radar/types";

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

    const body = (await request.json()) as InteriorDesignSearchParams;
    const cities = resolveSearchCities(body);

    if (cities.length === 0) {
      return NextResponse.json(
        { error: "Inserisci almeno una città" },
        { status: 400 }
      );
    }

    const result = await searchInteriorDesignOpportunities({
      citta: cities,
      tipo: body.tipo?.trim(),
      prezzoMin: body.prezzoMin,
      prezzoMax: body.prezzoMax,
      superficieMin: body.superficieMin,
      minDesignScore: body.minDesignScore,
      analyzePhotos: body.analyzePhotos !== false,
    });

    return NextResponse.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Errore ricerca";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
