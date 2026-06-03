import "server-only";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { demoStore } from "@/lib/data/demo";
import type { Client, Plan } from "@/lib/data/types";

export const DEMO_CLIENT_COOKIE = "gesta_demo_client";

/** Resolve the authenticated client (or the selected demo client). */
export async function getCurrentClient(): Promise<Client | null> {
  if (!isSupabaseConfigured) {
    const store = await cookies();
    const id = store.get(DEMO_CLIENT_COOKIE)?.value ?? "client-a";
    return (
      demoStore.clients.find((c) => c.id === id) ?? demoStore.clients[0] ?? null
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("clients")
    .select("*")
    .eq("auth_user_id", user.id)
    .single();

  if (!data) return null;
  return {
    id: data.id,
    companyName: data.company_name,
    email: data.email,
    plan: (data.plan as Plan) ?? "starter",
    isAdmin: data.is_admin,
  };
}
