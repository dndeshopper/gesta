/**
 * Esegue una migration SQL su Supabase (es. 0005_production_features.sql)
 * Uso: node scripts/run-migration.mjs 0005_production_features.sql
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
const migrationFile = process.argv[2] ?? "0005_production_features.sql";
const withBackfill = process.argv.includes("--backfill");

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
const databaseUrl = env.DATABASE_URL;

if (!databaseUrl || databaseUrl.includes("[YOUR-PASSWORD]")) {
  console.error("❌ Configura DATABASE_URL in .env.local");
  process.exit(1);
}

const candidates = [
  resolve(root, "supabase", "migrations", migrationFile),
  resolve(root, "supabase", migrationFile),
];
const sqlPath = candidates.find((p) => existsSync(p));
if (!sqlPath) {
  console.error(`❌ SQL non trovato: ${migrationFile}`);
  process.exit(1);
}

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
  return `postgresql://postgres.${ref}:${passMatch[1]}@${prefix}-${region}.pooler.supabase.com:5432/postgres`;
}

async function resolveDirectUrl(url) {
  const m = url.match(
    /postgresql:\/\/([^:]+):([^@]+)@db\.([^.]+)\.supabase\.co:(\d+)\/(.+)/
  );
  if (!m) return [url];
  const [, user, pass, ref, port, db] = m;
  try {
    const { address } = await dnsLookup(`db.${ref}.supabase.co`, { family: 6 });
    return [`postgresql://${user}:${pass}@[${address}]:${port}/${db}`, url];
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
    console.log(`📄 Esecuzione ${migrationFile}...`);
    await client.query(sql);

    if (withBackfill) {
      await client.query(`
        update public.aziende
        set site_slug = lower(
          regexp_replace(
            regexp_replace(
              translate(nome_attivita, 'àáâãäåèéêëìíîïòóôõöùúûüñç', 'aaaaaaeeeeiiiiooooouuuunc'),
              '[^a-zA-Z0-9]+', '-', 'g'
            ),
            '(^-+|-+$)', '', 'g'
          )
        )
        where site_slug is null and nome_attivita is not null;
      `);

      await client.query(`
        update public.aziende
        set website_url = 'http://localhost:3000/s/' || site_slug
        where site_slug is not null
          and (website_url is null or website_url not like '%/s/%');
      `);
    }

    await client.end();
    console.log(`✅ Migration ${migrationFile} applicata con successo!`);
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
process.exit(1);
