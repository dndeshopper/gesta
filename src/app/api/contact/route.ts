import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { SITE } from "@/lib/constants";

const CONTACT_TO = process.env.CONTACT_TO ?? SITE.email;

type ContactBody = {
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  notes?: string;
};

function buildEmailText(data: Required<ContactBody>) {
  return [
    "Nuova richiesta preventivo — GESTA",
    "",
    `Nome: ${data.name}`,
    `Email: ${data.email}`,
    `Telefono: ${data.phone}`,
    `Servizio: ${data.service}`,
    "",
    "Note:",
    data.notes || "(nessuna)",
  ].join("\n");
}

async function sendViaSmtp(data: Required<ContactBody>) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return false;

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? `"GESTA Sito" <${user}>`,
    to: CONTACT_TO,
    replyTo: data.email,
    subject: `Richiesta preventivo GESTA — ${data.name}`,
    text: buildEmailText(data),
  });

  return true;
}

async function sendViaFormSubmit(data: Required<ContactBody>) {
  const res = await fetch(
    `https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_TO)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone,
        service: data.service,
        message: data.notes || "",
        _subject: `Richiesta preventivo GESTA — ${data.name}`,
        _template: "table",
        _captcha: "false",
      }),
    }
  );

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || "Invio non riuscito");
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactBody;

    const name = body.name?.trim();
    const email = body.email?.trim();
    const phone = body.phone?.trim();
    const service = body.service?.trim();
    const notes = body.notes?.trim() ?? "";

    if (!name || !email || !phone || !service) {
      return NextResponse.json(
        { error: "Compila tutti i campi obbligatori." },
        { status: 400 }
      );
    }

    const data = { name, email, phone, service, notes };

    const sentSmtp = await sendViaSmtp(data);
    if (!sentSmtp) {
      await sendViaFormSubmit(data);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Impossibile inviare la richiesta. Riprova o scrivici su WhatsApp." },
      { status: 500 }
    );
  }
}
