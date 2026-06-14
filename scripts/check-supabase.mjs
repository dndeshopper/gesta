/**
 * Verifica connessione Supabase e readiness per il primo cliente.
 * Uso: npm run db:check
 */
import { readFileSync, existsSync } from "fs";
import { createClient } from "@supabase/supabase-js";

const CORE_MODULES = ["crm", "booking", "ai-assistant", "website"];

const PRODUCTION_COLUMNS = [
  { label: "leads.note", table: "leads", col: "note" },
  { label: "aziende.site_slug", table: "aziende", col: "site_slug" },
  { label: "aziende.servizi", table: "aziende", col: "servizi" },
  { label: "appointments.stato", table: "appointments", col: "stato" },
  { label: "ai_conversations.messaggi", table: "ai_conversations", col: "messaggi" },
];

function loadEnvLocal() {
  const path = ".env.local";
  if (!existsSync(path)) {
    console.error("❌ File .env.local non trovato.");
    process.exit(1);
  }
  const env = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const i = trimmed.indexOf("=");
    if (i === -1) continue;
    const key = trimmed.slice(0, i).trim();
    let val = trimmed.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

const env = loadEnvLocal();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const missing = [];
if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
if (!anonKey) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
if (!serviceKey) missing.push("SUPABASE_SERVICE_ROLE_KEY");
if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
  missing.push("SESSION_SECRET (min 32 caratteri)");
}

if (missing.length) {
  console.error("❌ Variabili mancanti o incomplete in .env.local:");
  missing.forEach((k) => console.error(`   - ${k}`));
  console.error("\nSegui la guida: supabase/README.md");
  process.exit(1);
}

const db = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const baseTables = [
  "modules",
  "users",
  "aziende",
  "user_modules",
  "subscriptions",
  "leads",
  "appointments",
  "ai_conversations",
];

const productionTables = ["booking_availability"];

console.log("🔍 Verifica Supabase — readiness primo cliente\n");
console.log(`   URL: ${url}\n`);

let ok = true;
let productionReady = true;

console.log("── Tabelle base ──");
for (const table of baseTables) {
  const { error } = await db.from(table).select("id").limit(1);
  if (error) {
    console.error(`❌ Tabella "${table}": ${error.message}`);
    ok = false;
  } else {
    console.log(`✅ Tabella "${table}"`);
  }
}

console.log("\n── Tabelle produzione (parte4) ──");
for (const table of productionTables) {
  const { error } = await db.from(table).select("id").limit(1);
  if (error) {
    console.error(`❌ Tabella "${table}": ${error.message}`);
    productionReady = false;
  } else {
    console.log(`✅ Tabella "${table}"`);
  }
}

console.log("\n── Moduli core (4/4) ──");
const { data: coreMods, error: coreErr } = await db
  .from("modules")
  .select("slug, active")
  .in("slug", CORE_MODULES);

if (coreErr) {
  console.error(`❌ Moduli core: ${coreErr.message}`);
  ok = false;
  productionReady = false;
} else {
  const active = (coreMods ?? []).filter((m) => m.active);
  const slugs = active.map((m) => m.slug);
  for (const slug of CORE_MODULES) {
    if (slugs.includes(slug)) {
      console.log(`✅ Modulo "${slug}"`);
    } else {
      console.error(`❌ Modulo "${slug}" mancante o disattivato`);
      ok = false;
      productionReady = false;
    }
  }
}

const { count: totalMods } = await db
  .from("modules")
  .select("id", { count: "exact", head: true });
console.log(`   Catalogo totale: ${totalMods ?? 0} moduli (ok se ≥ 4, esegui parte5 per limitare a 4)`);

console.log("\n── Colonne produzione (parte4) ──");
for (const check of PRODUCTION_COLUMNS) {
  const { error } = await db.from(check.table).select(check.col).limit(1);
  if (error?.message?.includes("does not exist")) {
    console.error(`❌ ${check.label}`);
    productionReady = false;
  } else if (error) {
    console.error(`❌ ${check.label}: ${error.message}`);
    productionReady = false;
  } else {
    console.log(`✅ ${check.label}`);
  }
}

console.log("\n── Storage sito ──");
const { data: buckets, error: bucketErr } = await db.storage.listBuckets();
if (bucketErr) {
  console.error(`❌ Storage: ${bucketErr.message}`);
  productionReady = false;
} else if ((buckets ?? []).some((b) => b.id === "site-images")) {
  console.log('✅ Bucket "site-images"');
} else {
  console.error('❌ Bucket "site-images" mancante');
  productionReady = false;
}

console.log("\n── Servizi opzionali (.env.local) ──");
if (env.OPENAI_API_KEY?.startsWith("sk-")) {
  console.log("✅ OPENAI_API_KEY (AI Assistant)");
} else {
  console.log("⚠️  OPENAI_API_KEY mancante — chat AI non risponde");
}

if (env.SMTP_PASS) {
  console.log("✅ SMTP_PASS (email conferme e reset password)");
} else {
  console.log("⚠️  SMTP_PASS mancante — nessuna email inviata");
}

console.log("");
if (ok && productionReady) {
  console.log("\n✅ Supabase pronto per il primo cliente.");
  console.log("   Registrazione: http://localhost:3000/registrati");
  console.log("   Oppure crea il cliente da Admin → Clienti.");
} else if (ok && !productionReady) {
  console.error("\n⚠️  Supabase connesso ma NON pronto per il primo cliente.");
  console.error("   Nel SQL Editor di Supabase incolla e esegui:");
  console.error("   → supabase/setup-primo-cliente.sql");
  console.error("   Poi rilancia: npm run db:check");
  process.exit(1);
} else {
  console.error("\n❌ Correggi gli errori sopra. Apri supabase/README.md");
  process.exit(1);
}
