import { NextResponse } from "next/server";
import { getSiteContentBySlug } from "@/lib/data/site-content";
import { createLead } from "@/lib/data/records";
import { sendTransactionalEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      siteSlug?: string;
      nome?: string;
      email?: string;
      telefono?: string;
      messaggio?: string;
      servizio?: string;
    };

    const siteSlug = body.siteSlug?.trim();
    const nome = body.nome?.trim();
    const email = body.email?.trim();
    const telefono = body.telefono?.trim();
    const messaggio = body.messaggio?.trim() ?? "";
    const servizio = body.servizio?.trim() ?? "";

    if (!siteSlug || !nome || !email) {
      return NextResponse.json(
        { error: "Nome e email obbligatori" },
        { status: 400 }
      );
    }

    const site = await getSiteContentBySlug(siteSlug);
    if (!site) {
      return NextResponse.json({ error: "Sito non trovato" }, { status: 404 });
    }

    await createLead(site.utenteId, {
      nome,
      email,
      telefono,
      fonte: "sito-web",
      note: [servizio && `Servizio: ${servizio}`, messaggio]
        .filter(Boolean)
        .join("\n"),
    });

    if (site.email) {
      await sendTransactionalEmail({
        to: site.email,
        subject: `Nuovo contatto dal sito — ${nome}`,
        text: [
          `Nuovo messaggio dal sito di ${site.nomeAttivita}`,
          "",
          `Nome: ${nome}`,
          `Email: ${email}`,
          telefono ? `Telefono: ${telefono}` : "",
          servizio ? `Servizio: ${servizio}` : "",
          "",
          messaggio || "(nessun messaggio)",
        ]
          .filter(Boolean)
          .join("\n"),
        replyTo: email,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Errore invio";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
