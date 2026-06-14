/**
 * Setup completo Supabase: tutte le migration in ordine.
 * Uso: npm run db:full-setup
 */
import { spawn } from "child_process";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const STEPS = [
  { file: "setup-parte1-moduli.sql", backfill: false },
  { file: "setup-parte2-utenti.sql", backfill: false },
  { file: "setup-parte3-moduli-operativi.sql", backfill: false },
  { file: "0003_admin_rbac.sql", backfill: false },
  { file: "0004_operational_modules.sql", backfill: false },
  { file: "setup-primo-cliente.sql", backfill: true },
  { file: "0006_trial_rls_storage.sql", backfill: false },
  { file: "0007_site_template.sql", backfill: false },
];

function runMigration(file, backfill) {
  const args = ["scripts/run-migration.mjs", file];
  if (backfill) args.push("--backfill");

  return new Promise((resolvePromise, reject) => {
    const child = spawn("node", args, {
      cwd: root,
      shell: true,
      stdio: "inherit",
    });
    child.on("close", (code) =>
      code === 0 ? resolvePromise() : reject(new Error(`${file} failed`))
    );
  });
}

console.log("🚀 Setup completo Supabase GESTA\n");

for (const step of STEPS) {
  console.log(`\n── ${step.file} ──`);
  await runMigration(step.file, step.backfill);
}

console.log("\n🔍 Verifica finale...\n");
await new Promise((resolvePromise, reject) => {
  const child = spawn("npm", ["run", "db:check"], {
    cwd: root,
    shell: true,
    stdio: "inherit",
  });
  child.on("close", (code) =>
    code === 0 ? resolvePromise() : reject(new Error("db:check failed"))
  );
});

console.log("\n✅ Setup Supabase completato.");
