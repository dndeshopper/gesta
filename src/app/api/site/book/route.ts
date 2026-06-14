import { NextResponse } from "next/server";
import { getSiteContentBySlug } from "@/lib/data/site-content";
import { createAppointment, createLead } from "@/lib/data/records";
import { sendTransactionalEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      siteSlug?: string;
      nome?: string;
      email?: string;
      telefono?: string;
      titolo?: string;
      starts_at?: string;
      note?: string;
    };

    const siteSlug = body.siteSlug?.trim();
    const nome = body.nome?.trim();
    const email = body.email?.trim();
    const starts_at = body.starts_at?.trim();

    if (!siteSlug || !nome || !email || !starts_at) {
      return NextResponse.json(
        { error: "Nome, email e data/ora sono obbligatori" },
        { status: 400 }
      );
    }

    const site = await getSiteContentBySlug(siteSlug);
    if (!site) {
      return NextResponse.json({ error: "Sito non trovato" }, { status: 404 });
    }

    const { isModuleEnabledForUser } = await import("@/lib/data/modules");
    if (!(await isModuleEnabledForUser(site.utenteId, "booking"))) {
      return NextResponse.json(
        { error: "Prenotazioni non disponibili per questo sito" },
        { status: 403 }
      );
    }

    const lead = await createLead(site.utenteId, {
      nome,
      email,
      telefono: body.telefono?.trim(),
      fonte: "sito-web-prenotazione",
      note: body.note?.trim() || "Richiesta da form prenotazione sito",
    });

    const apt = await createAppointment(site.utenteId, {
      titolo: body.titolo?.trim() || "Prenotazione dal sito",
      cliente_nome: nome,
      cliente_email: email,
      lead_id: lead.id,
      starts_at,
    });

    const when = new Date(starts_at).toLocaleString("it-IT", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    });

    await sendTransactionalEmail({
      to: email,
      subject: `Richiesta appuntamento ricevuta — ${site.nomeAttivita}`,
      text: [
        `Ciao ${nome},`,
        "",
        `Abbiamo ricevuto la tua richiesta di appuntamento.`,
        `Data e ora richieste: ${when}`,
        apt.titolo ? `Tipo: ${apt.titolo}` : "",
        "",
        "Riceverai una conferma definitiva via email appena il professionista approverà la prenotazione.",
        "",
        site.nomeAttivita,
      ]
        .filter(Boolean)
        .join("\n"),
    });

    if (site.email) {
      await sendTransactionalEmail({
        to: site.email,
        subject: `Nuova prenotazione — ${nome}`,
        text: [
          `Nuova prenotazione su ${site.nomeAttivita}`,
          "",
          `Cliente: ${nome}`,
          `Email: ${email}`,
          body.telefono ? `Telefono: ${body.telefono}` : "",
          `Data: ${when}`,
          `Titolo: ${apt.titolo}`,
          "",
          "Conferma l'appuntamento dalla dashboard Booking per inviare l'email di conferma al cliente.",
        ]
          .filter(Boolean)
          .join("\n"),
        replyTo: email,
      });
    }

    return NextResponse.json({ ok: true, appointmentId: apt.id, leadId: lead.id });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Errore prenotazione";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
