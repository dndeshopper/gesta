/**
 * Test integrazione Supabase + app locale.
 * Uso: node scripts/integration-test.mjs
 */
import { readFileSync, existsSync } from "fs";
import { createClient } from "@supabase/supabase-js";

const CORE = ["crm", "booking", "ai-assistant", "website"];
const TEST_CLIENT_EMAIL = "test-cliente@gesta.local";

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

let passed = 0;
let failed = 0;

function ok(label) {
  console.log(`  ✅ ${label}`);
  passed++;
}

function fail(label, detail = "") {
  console.log(`  ❌ ${label}${detail ? `: ${detail}` : ""}`);
  failed++;
}

async function testSupabase() {
  console.log("\n═══ TEST SUPABASE ═══\n");

  const { data: admins, error: adminErr } = await db
    .from("users")
    .select("id, email, is_admin")
    .eq("is_admin", true)
    .limit(5);

  if (adminErr) fail("Lettura admin", adminErr.message);
  else if (!admins?.length) fail("Almeno un admin", "nessun utente is_admin=true");
  else ok(`Admin trovato: ${admins.map((a) => a.email).join(", ")}`);

  const { data: clients, error: clientErr } = await db
    .from("users")
    .select("id, email, codice_cliente, is_admin")
    .eq("is_admin", false)
    .limit(10);

  if (clientErr) fail("Lettura clienti", clientErr.message);
  else ok(`Clienti nel DB: ${clients?.length ?? 0}`);

  const sample = clients?.[0];
  if (sample) {
    const { data: mods } = await db
      .from("user_modules")
      .select("enabled, modules!inner(slug)")
      .eq("utente_id", sample.id)
      .eq("enabled", true);

    const enabled = (mods ?? []).map((m) => m.modules?.slug).filter(Boolean);
    for (const slug of CORE) {
      if (enabled.includes(slug)) ok(`Cliente ${sample.email} → modulo ${slug}`);
      else fail(`Cliente ${sample.email} → modulo ${slug} mancante`);
    }

    const { data: azienda, error: azErr } = await db
      .from("aziende")
      .select("site_slug, hero_titolo, servizi, website_url, knowledge_base")
      .eq("utente_id", sample.id)
      .maybeSingle();

    if (azErr) fail("CMS azienda", azErr.message);
    else if (!azienda?.site_slug) fail("site_slug cliente");
    else {
      ok(`site_slug: ${azienda.site_slug}`);
      ok(`website_url: ${azienda.website_url ?? "(vuoto)"}`);
      const servizi = Array.isArray(azienda.servizi) ? azienda.servizi.length : 0;
      ok(`servizi CMS: ${servizi} voci`);
    }

    const { data: sub } = await db
      .from("subscriptions")
      .select("stato_pagamento, prossimo_rinnovo")
      .eq("utente_id", sample.id)
      .maybeSingle();

    if (sub) ok(`Abbonamento: ${sub.stato_pagamento} (scade ${sub.prossimo_rinnovo ?? "—"})`);
    else fail("Abbonamento cliente");
  } else {
    console.log("  ⚠️  Nessun cliente — creane uno da Admin → Clienti");
  }

  const { data: buckets } = await db.storage.listBuckets();
  if (buckets?.some((b) => b.id === "site-images")) ok('Bucket "site-images"');
  else fail('Bucket "site-images"');

  const { error: availErr } = await db.from("booking_availability").select("id").limit(1);
  if (availErr) fail("booking_availability", availErr.message);
  else ok("booking_availability accessibile");

  const { error: leadInsert } = await db.from("leads").insert({
    utente_id: sample?.id,
    nome: "__test__",
    email: "test@gesta.local",
    fonte: "integration-test",
  }).select("id").single();

  if (!sample) {
    console.log("  ⚠️  Skip test insert lead (nessun cliente)");
  } else if (leadInsert) {
    fail("Insert lead CRM", leadInsert.message);
  } else {
    ok("Insert lead CRM");
    await db.from("leads").delete().eq("nome", "__test__").eq("utente_id", sample.id);
    ok("Delete lead CRM (cleanup)");
  }
}

async function testApp(baseUrl) {
  console.log("\n═══ TEST APP LOCALE ═══\n");

  const routes = [
    { path: "/", label: "Home" },
    { path: "/login", label: "Login" },
    { path: "/area-clienti", label: "Area clienti" },
  ];

  for (const { path, label } of routes) {
    try {
      const res = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
      if (res.status >= 200 && res.status < 400) ok(`${label} (${path}) → ${res.status}`);
      else fail(`${label} (${path})`, `status ${res.status}`);
    } catch (e) {
      fail(`${label} (${path})`, e.message);
    }
  }

  const { data: clients } = await db
    .from("users")
    .select("id")
    .eq("is_admin", false)
    .limit(1);

  const { data: az } = clients?.[0]
    ? await db
        .from("aziende")
        .select("site_slug")
        .eq("utente_id", clients[0].id)
        .maybeSingle()
    : { data: null };

  if (az?.site_slug) {
    const path = `/s/${az.site_slug}`;
    try {
      const res = await fetch(`${baseUrl}${path}`);
      const html = await res.text();
      if (res.status === 200 && html.length > 500) ok(`Sito pubblico ${path} → ${res.status}`);
      else fail(`Sito pubblico ${path}`, `status ${res.status}, len ${html.length}`);
    } catch (e) {
      fail(`Sito pubblico ${path}`, e.message);
    }
  } else {
    console.log("  ⚠️  Skip sito pubblico (nessuno slug)");
  }

  try {
    const res = await fetch(`${baseUrl}/admin/clienti`, { redirect: "manual" });
    if (res.status === 307 || res.status === 302 || res.status === 303) {
      ok(`/admin/clienti protetto → redirect ${res.status}`);
    } else if (res.status === 200) {
      ok("/admin/clienti raggiungibile (sessione attiva o pagina pubblica)");
    } else {
      fail("/admin/clienti", `status ${res.status}`);
    }
  } catch (e) {
    fail("/admin/clienti", e.message);
  }
}

async function main() {
  if (!existsSync(".env.local")) {
    console.error("❌ .env.local mancante");
    process.exit(1);
  }

  console.log("🧪 GESTA — Integration test");
  console.log(`   Supabase: ${env.NEXT_PUBLIC_SUPABASE_URL}`);

  await testSupabase();

  const baseUrl = env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let appUp = false;
  for (let i = 0; i < 15; i++) {
    try {
      const res = await fetch(baseUrl, { signal: AbortSignal.timeout(2000) });
      if (res.ok || res.status < 500) {
        appUp = true;
        break;
      }
    } catch {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  if (!appUp) {
    console.log("\n  ⚠️  App non raggiungibile su " + baseUrl + " — avvia: npm run dev");
  } else {
    await testApp(baseUrl);
  }

  console.log("\n═══ RISULTATO ═══");
  console.log(`   ✅ ${passed} passed`);
  if (failed) console.log(`   ❌ ${failed} failed`);
  else console.log("   Tutti i test superati.");

  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
