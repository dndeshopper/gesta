/**
 * Esegue setup-completo.sql sul database Supabase (senza incollare nel browser).
 * Richiede DATABASE_URL in .env.local
 *
 * Dove trovare DATABASE_URL:
 * Supabase → Project Settings → Database → Connection string → URI
 * (sostituisci [YOUR-PASSWORD] con la password del database)
 */
import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import dns from "dns";
import { lookup as dnsLookup } from "dns/promises";
import pg from "pg";

dns.setDefaultResultOrder("ipv4first");

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function loadEnvLocal() {
  const path = resolve(root, ".env.local");
  if (!existsSync(path)) {
    console.error("❌ .env.local non trovato");
    process.exit(1);
  }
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

const env = loadEnvLocal();
const databaseUrl = env.DATABASE_URL?.split("postgresql://").filter(Boolean).length > 1
  ? env.DATABASE_URL.match(/postgresql:\/\/[^\s]+/)?.[0] ?? env.DATABASE_URL
  : env.DATABASE_URL;

if (!databaseUrl || databaseUrl.includes("[YOUR-PASSWORD]")) {
  console.error(`
❌ Aggiungi DATABASE_URL in .env.local

1. Supabase Dashboard → Project Settings → Database
2. Sezione "Connection string" → scheda URI
3. Copia la stringa (Session o Direct)
4. Sostituisci [YOUR-PASSWORD] con la password del progetto

Esempio:
DATABASE_URL=postgresql://postgres.xxxxx:LA_TUA_PASSWORD@aws-0-eu-central-1.pooler.supabase.com:5432/postgres

Poi esegui: npm run db:setup
`);
  process.exit(1);
}

const sqlPath = resolve(root, "supabase", "setup-completo.sql");
const sql = readFileSync(sqlPath, "utf8");

function buildPoolerUrl(baseUrl, region, prefix = "aws-0") {
  const ref = env.NEXT_PUBLIC_SUPABASE_URL?.match(
    /https:\/\/([^.]+)\.supabase\.co/
  )?.[1];
  if (!ref) return null;
  const passMatch = baseUrl.match(
    /postgresql:\/\/(?:postgres(?:\.[^:@]+)?):([^@]+)@/
  );
  if (!passMatch) return null;
  const pass = passMatch[1];
  return `postgresql://postgres.${ref}:${pass}@${prefix}-${region}.pooler.supabase.com:5432/postgres`;
}

async function resolveDirectUrl(url) {
  const m = url.match(
    /postgresql:\/\/([^:]+):([^@]+)@db\.([^.]+)\.supabase\.co:(\d+)\/(.+)/
  );
  if (!m) return [url];
  const [, user, pass, ref, port, db] = m;
  try {
    const { address } = await dnsLookup(`db.${ref}.supabase.co`, { family: 6 });
    return [
      `postgresql://${user}:${pass}@[${address}]:${port}/${db}`,
      url,
    ];
  } catch {
    return [url];
  }
}

const regions = [
  "ap-southeast-2",
  "ap-southeast-1",
  "eu-central-1",
  "eu-west-1",
  "eu-west-2",
  "eu-west-3",
  "us-east-1",
  "us-west-1",
];
const urls = [...new Set([databaseUrl, ...(await resolveDirectUrl(databaseUrl))])];
for (const prefix of ["aws-1", "aws-0"]) {
  for (const r of regions) {
    const alt = buildPoolerUrl(databaseUrl, r, prefix);
    if (alt && !urls.includes(alt)) urls.push(alt);
  }
}

let lastErr = null;
for (const url of urls) {
  const host = url.match(/@([^:/]+)/)?.[1] ?? url;
  console.log(`🔧 Connessione (${host})...`);
  const client = new pg.Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
  });
  try {
    await client.connect();
    console.log("📄 Esecuzione setup-completo.sql...");
    await client.query(sql);
    await client.end();
    console.log("✅ Schema GESTA creato con successo!");
    console.log("   Esegui ora: npm run db:check");
    process.exit(0);
  } catch (err) {
    lastErr = err;
    try {
      await client.end();
    } catch {
      /* ignore */
    }
  }
}

console.error("❌ Errore:", lastErr?.message ?? "connessione fallita");
if (lastErr?.message?.includes("password authentication")) {
  console.error("   → Controlla la password in DATABASE_URL");
}
if (lastErr?.message?.includes("ENOTFOUND")) {
  console.error(
    "   → Copia di nuovo la URI da Supabase → Database → Connection string (Session pooler)"
  );
}
process.exit(1);
