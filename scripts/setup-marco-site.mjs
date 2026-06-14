/**
 * Verifica e mostra stato sito Marco Posata dopo migration.
 * Uso: node scripts/setup-marco-site.mjs
 */
import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  const env = {};
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

const env = loadEnv();
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const { data: rows, error } = await db
  .from("aziende")
  .select(
    "utente_id, nome_attivita, site_slug, site_template, hero_titolo, hero_sottotitolo, hero_immagine_url, email, telefono, servizi, website_url"
  )
  .or(
    "nome_attivita.ilike.%marco%posata%,nome_attivita.ilike.%white diamond%,nome_attivita.ilike.%whitediamond%,site_slug.eq.whitediamonddesign,email.ilike.%marcoposata%,email.ilike.%whitediamonddesign%"
  );

if (error) {
  console.error("Errore:", error.message);
  process.exit(1);
}

if (!rows?.length) {
  const { data: all } = await db
    .from("aziende")
    .select("utente_id, nome_attivita, site_slug, site_template, email")
    .limit(20);
  console.log("NESSUN_CLIENTE_MARCO");
  console.log("CLIENTI_ESISTENTI:");
  for (const a of all ?? []) {
    console.log(` - ${a.nome_attivita} | ${a.email} | ${a.site_slug} | ${a.site_template}`);
  }
  process.exit(2);
}

const base = env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

for (const r of rows) {
  const slug = r.site_slug;
  console.log("--- Marco Posata ---");
  console.log("clientId:", r.utente_id);
  console.log("attivita:", r.nome_attivita);
  console.log("template:", r.site_template);
  console.log("slug:", slug);
  console.log("sito:", `${base}/s/${slug}`);
  console.log("admin:", `${base}/admin/clienti/${r.utente_id}`);
  console.log("hero_img:", r.hero_immagine_url ? "si" : "no — carica da admin");
  console.log("email:", r.email);
  console.log("telefono:", r.telefono);
  console.log("servizi:", Array.isArray(r.servizi) ? r.servizi.length : 0);
}
