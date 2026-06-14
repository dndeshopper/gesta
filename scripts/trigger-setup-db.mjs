/**
 * Chiama l'endpoint locale di setup database.
 * Avvia prima: npm run dev
 * Poi: npm run db:trigger-setup
 */
const secret = process.env.SETUP_DB_SECRET ?? "gesta-setup-dev";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const res = await fetch(`${base}/api/setup-db`, {
  method: "POST",
  headers: { "x-setup-secret": secret },
});

const body = await res.json();
console.log(res.status, body);
process.exit(res.ok ? 0 : 1);
