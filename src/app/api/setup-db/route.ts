import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { resolve } from "path";
import pg from "pg";
import { isDatabaseConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getCandidates(): string[] {
  const ref = process.env.NEXT_PUBLIC_SUPABASE_URL?.match(
    /https:\/\/([^.]+)\.supabase\.co/
  )?.[1];
  const raw = process.env.DATABASE_URL ?? "";
  if (!ref || !raw) return [];

  let pass: string | null = null;
  const badUser = raw.match(/^postgresql:\/\/postgres\.([^@]+)@/);
  if (badUser) pass = badUser[1];
  const good = raw.match(/postgresql:\/\/postgres:([^@]+)@/);
  if (good) pass = good[1];
  const pooler = raw.match(/postgresql:\/\/postgres\.[^:]+:([^@]+)@/);
  if (pooler) pass = pooler[1];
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

  const hosts: string[] = [
    `db.${ref}.supabase.co:5432`,
    `db.${ref}.supabase.co:6543`,
  ];
  for (const prefix of ["aws-0", "aws-1"]) {
    for (const r of regions) {
      hosts.push(`${prefix}-${r}.pooler.supabase.com:5432`);
      hosts.push(`${prefix}-${r}.pooler.supabase.com:6543`);
    }
  }

  return [
    raw,
    ...hosts.map(
      (h) => `postgresql://postgres.${ref}:${pass}@${h}/postgres`
    ),
    ...hosts.map(
      (h) => `postgresql://postgres:${pass}@${h}/postgres`
    ),
  ].filter((v, i, a) => a.indexOf(v) === i);
}

async function connectPg() {
  const urls = getCandidates();
  let lastErr: Error | null = null;

  for (const connectionString of urls) {
    const client = new pg.Client({
      connectionString,
      ssl: { rejectUnauthorized: false },
    });
    try {
      await client.connect();
      await client.query("select 1");
      return client;
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e));
      try {
        await client.end();
      } catch {
        /* ignore */
      }
    }
  }

  throw lastErr ?? new Error("Connessione database fallita");
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Non disponibile in produzione" }, { status: 403 });
  }

  const secret = request.headers.get("x-setup-secret");
  const expected = process.env.SETUP_DB_SECRET ?? "gesta-setup-dev";
  if (secret !== expected) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase non configurato in .env.local" },
      { status: 400 }
    );
  }

  const client = await connectPg();

  try {
    const root = process.cwd();
    const part1 = readFileSync(
      resolve(root, "supabase/setup-parte1-moduli.sql"),
      "utf8"
    );
    const part2 = readFileSync(
      resolve(root, "supabase/setup-parte2-utenti.sql"),
      "utf8"
    );

    await client.query(part1);
    await client.query(part2);

    return NextResponse.json({
      ok: true,
      message: "Database GESTA configurato. Esegui npm run db:check",
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Errore SQL";
    if (msg.includes("already exists")) {
      return NextResponse.json({
        ok: true,
        message: "Tabelle già presenti",
      });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  } finally {
    await client.end();
  }
}
