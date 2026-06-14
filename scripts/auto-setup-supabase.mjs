/**
 * Setup automatico Supabase: corregge DATABASE_URL e crea le tabelle.
 * Uso: npm run db:auto-setup
 */
import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function loadEnvLocal() {
  const path = resolve(root, ".env.local");
  const env = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return { path, env };
}

function saveDatabaseUrl(envPath, env, url) {
  const lines = readFileSync(envPath, "utf8").split("\n");
  const out = lines.map((line) => {
    if (line.trimStart().startsWith("DATABASE_URL=")) {
      return `DATABASE_URL=${url}`;
    }
    return line;
  });
  writeFileSync(envPath, out.join("\n"), "utf8");
}

function buildCandidates(env) {
  const ref =
    env.NEXT_PUBLIC_SUPABASE_URL?.match(
      /https:\/\/([^.]+)\.supabase\.co/
    )?.[1] ?? "gmucaqlxwzimaesjraoi";

  let pass = null;
  const raw = env.DATABASE_URL ?? "";

  // Formato errato: postgresql://postgres.PASSWORD@host
  const badUser = raw.match(/^postgresql:\/\/postgres\.([^@]+)@/);
  if (badUser) pass = badUser[1];

  // Formato corretto: postgresql://postgres:PASS@ o postgres.ref:PASS@
  if (!pass) {
    const m = raw.match(/postgresql:\/\/(?:postgres(?:\.[^:@]+)?):([^@]+)@/);
    if (m) pass = m[1];
  }

  if (!pass) return [];

  const regions = [
    "ap-southeast-2",
    "ap-southeast-1",
    "eu-central-1",
    "eu-west-1",
    "eu-west-2",
    "eu-west-3",
    "eu-north-1",
    "us-east-1",
    "us-east-2",
    "us-west-1",
    "ap-northeast-1",
  ];

  const hosts = [
    `db.${ref}.supabase.co:5432`,
    `db.${ref}.supabase.co:6543`,
  ];
  for (const prefix of ["aws-0", "aws-1"]) {
    for (const r of regions) {
      hosts.push(`${prefix}-${r}.pooler.supabase.com:5432`);
      hosts.push(`${prefix}-${r}.pooler.supabase.com:6543`);
    }
  }

  const urls = [
    raw,
    ...hosts.map(
      (h) => `postgresql://postgres.${ref}:${pass}@${h}/postgres`
    ),
    ...hosts.map((h) => `postgresql://postgres:${pass}@${h}/postgres`),
  ];

  return [...new Set(urls.filter(Boolean))];
}

async function runSql(client, file) {
  const sql = readFileSync(resolve(root, "supabase", file), "utf8");
  await client.query(sql);
}

async function main() {
  const { path: envPath, env } = loadEnvLocal();
  const candidates = buildCandidates(env);

  if (!candidates.length) {
    console.error("❌ Impossibile ricavare la password da DATABASE_URL.");
    console.error(
      "   Imposta DATABASE_URL=postgresql://postgres:TUA_PASSWORD@..."
    );
    process.exit(1);
  }

  console.log("🔧 Collegamento automatico a Supabase...\n");

  let connectedUrl = null;
  let client = null;

  for (const url of candidates) {
    const host = url.match(/@([^:/]+)/)?.[1] ?? "?";
    process.stdout.write(`   Provo ${host}... `);
    const c = new pg.Client({
      connectionString: url,
      ssl: { rejectUnauthorized: false },
    });
    try {
      await c.connect();
      await c.query("select 1");
      console.log("OK");
      client = c;
      connectedUrl = url;
      break;
    } catch (e) {
      const msg = e.message;
      if (msg.includes("password authentication")) console.log("password errata");
      else if (msg.includes("tenant")) console.log("regione errata");
      else console.log("fallito");
      try {
        await c.end();
      } catch {
        /* ignore */
      }
    }
  }

  if (!client || !connectedUrl) {
    console.error("\n❌ Nessuna connessione riuscita.");
    console.error(
      "   Verifica la password del database in Supabase → Database → Reset password"
    );
    process.exit(1);
  }

  saveDatabaseUrl(envPath, env, connectedUrl);
  console.log("\n✅ DATABASE_URL aggiornato in .env.local");

  try {
    console.log("📄 Esecuzione setup-parte1-moduli.sql...");
    await runSql(client, "setup-parte1-moduli.sql");
    console.log("📄 Esecuzione setup-parte2-utenti.sql...");
    await runSql(client, "setup-parte2-utenti.sql");
    console.log("📄 Esecuzione setup-parte3-moduli-operativi.sql...");
    await runSql(client, "setup-parte3-moduli-operativi.sql");
    console.log("📄 Esecuzione migrations/0003_admin_rbac.sql...");
    await runSql(client, "migrations/0003_admin_rbac.sql");
    console.log("📄 Esecuzione migrations/0004_operational_modules.sql...");
    await runSql(client, "migrations/0004_operational_modules.sql");
    console.log("📄 Esecuzione setup-primo-cliente.sql...");
    await runSql(client, "setup-primo-cliente.sql");
    console.log("📄 Esecuzione migrations/0006_trial_rls_storage.sql...");
    await runSql(client, "migrations/0006_trial_rls_storage.sql");
    console.log("\n✅ Schema GESTA completo su Supabase!");
  } catch (e) {
    if (e.message.includes("already exists")) {
      console.log("\n⚠️  Alcune tabelle esistono già — continuo verifica...");
    } else {
      console.error("\n❌ Errore SQL:", e.message);
      process.exit(1);
    }
  } finally {
    await client.end();
  }

  console.log("\n🔍 Verifica finale...\n");
  const { spawn } = await import("child_process");
  await new Promise((resolve, reject) => {
    const p = spawn("npm", ["run", "db:check"], {
      cwd: root,
      shell: true,
      stdio: "inherit",
    });
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error("check failed"))));
  });
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
