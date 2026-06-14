/**
 * Pulisce .next e avvia dev server (fix CSS corrotto su Windows/OneDrive).
 * Uso: npm run dev:clean
 */
import { spawn } from "child_process";
import { rmSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

if (existsSync(resolve(root, ".next"))) {
  rmSync(resolve(root, ".next"), { recursive: true, force: true });
  console.log("🧹 Cartella .next eliminata");
}

console.log("🚀 Avvio npm run dev...\n");
const child = spawn("npm", ["run", "dev"], {
  cwd: root,
  shell: true,
  stdio: "inherit",
});

child.on("close", (code) => process.exit(code ?? 0));
