import { NextResponse } from "next/server";
import { getSiteContentBySlug } from "@/lib/data/site-content";
import { getBookingAvailability } from "@/lib/data/records";

export async function GET(request: Request) {
  try {
    const siteSlug = new URL(request.url).searchParams.get("siteSlug")?.trim();
    if (!siteSlug) {
      return NextResponse.json({ error: "siteSlug obbligatorio" }, { status: 400 });
    }

    const site = await getSiteContentBySlug(siteSlug);
    if (!site) {
      return NextResponse.json({ error: "Sito non trovato" }, { status: 404 });
    }

    const { isModuleEnabledForUser } = await import("@/lib/data/modules");
    if (!(await isModuleEnabledForUser(site.utenteId, "booking"))) {
      return NextResponse.json({ slots: [] });
    }

    const slots = await getBookingAvailability(site.utenteId);
    return NextResponse.json({
      slots: slots.map((s) => ({
        giorno_settimana: s.giorno_settimana,
        ora_inizio: s.ora_inizio,
        ora_fine: s.ora_fine,
        slot_minuti: s.slot_minuti,
      })),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Errore disponibilità";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
