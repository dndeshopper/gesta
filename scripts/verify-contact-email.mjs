/**
 * Verifica invio richieste preventivo verso CONTACT_TO.
 * Uso: npm run email:verify
 */
import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv() {
  const path = resolve(root, ".env.local");
  if (!existsSync(path)) return {};
  const env = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

const env = loadEnv();
const contactTo = env.CONTACT_TO ?? "gestaclienti@gmail.com";
const smtpReady = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
const siteUrl = env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

console.log("📧 Verifica email preventivi GESTA\n");
console.log(`   Destinatario (CONTACT_TO): ${contactTo}`);
console.log(`   SMTP configurato: ${smtpReady ? "sì" : "no (manca SMTP_PASS)"}`);

if (smtpReady) {
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT ?? 587),
    secure: env.SMTP_SECURE === "true",
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  try {
    await transporter.verify();
    console.log("   ✅ Connessione SMTP Gmail OK — le richieste arriveranno via SMTP");
    process.exit(0);
  } catch (e) {
    console.log("   ❌ SMTP non funziona:", e.message);
  }
}

const res = await fetch(
  `https://formsubmit.co/ajax/${encodeURIComponent(contactTo)}`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Origin: siteUrl,
      Referer: `${siteUrl}/`,
    },
    body: JSON.stringify({
      name: "Test verifica GESTA",
      email: "noreply@gesta.local",
      phone: "0000000000",
      service: "Verifica automatica",
      message: "Messaggio di test — puoi ignorare",
      _subject: "Test verifica GESTA",
      _template: "table",
      _captcha: "false",
    }),
  }
);

const body = await res.text();
let json = {};
try {
  json = JSON.parse(body);
} catch {
  /* ignore */
}

const ok = json.success === true || json.success === "true";
if (ok) {
  console.log("   ✅ FormSubmit attivo — le richieste arriveranno a", contactTo);
  process.exit(0);
}

console.log("   ⚠️  FormSubmit:", json.message ?? body);
if (String(json.message ?? "").includes("Activation")) {
  console.log(
    "\n   Apri la casella",
    contactTo,
    "e clicca il link «Activate Form» inviato da FormSubmit."
  );
  console.log(
    "   Oppure imposta SMTP_PASS in .env.local (password per app Gmail)."
  );
}
process.exit(1);
