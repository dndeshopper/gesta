import "server-only";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export type SchemaStatus = {
  ready: boolean;
  missing: string[];
};

let cache: { at: number; status: SchemaStatus } | null = null;
const TTL_MS = 60_000;

export async function getSchemaStatus(): Promise<SchemaStatus> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.status;

  const missing: string[] = [];
  const db = createSupabaseAdmin();

  const checks: { label: string; run: () => Promise<{ error: { message: string } | null }> }[] =
    [
      {
        label: "leads.note",
        run: async () => await db.from("leads").select("note").limit(1),
      },
      {
        label: "aziende.site_slug",
        run: async () => await db.from("aziende").select("site_slug").limit(1),
      },
      {
        label: "aziende.servizi",
        run: async () => await db.from("aziende").select("servizi").limit(1),
      },
      {
        label: "appointments.stato",
        run: async () => await db.from("appointments").select("stato").limit(1),
      },
      {
        label: "booking_availability",
        run: async () =>
          await db.from("booking_availability").select("id").limit(1),
      },
      {
        label: "ai_conversations.messaggi",
        run: async () =>
          await db.from("ai_conversations").select("messaggi").limit(1),
      },
    ];

  for (const check of checks) {
    const { error } = await check.run();
    const msg = error?.message?.toLowerCase() ?? "";
    if (
      msg.includes("does not exist") ||
      msg.includes("could not find the table") ||
      msg.includes("schema cache")
    ) {
      missing.push(check.label);
    }
  }

  const status: SchemaStatus = {
    ready: missing.length === 0,
    missing,
  };
  cache = { at: Date.now(), status };
  return status;
}
