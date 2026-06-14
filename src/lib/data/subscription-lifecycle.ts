import "server-only";

import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { isDatabaseConfigured } from "@/lib/supabase/config";
import { STARTER_MODULE_SLUGS } from "@/lib/data/module-catalog";
import type { SubscriptionInfo } from "@/lib/data/types";

export const TRIAL_DAYS = 30;
export const TRIAL_PAID_PRICE = 99;

export type PaymentStatus = "trial" | "active" | "expired" | "cancelled";

export type TrialStatus = {
  statoPagamento: PaymentStatus | string;
  isTrial: boolean;
  isExpired: boolean;
  isPaid: boolean;
  daysLeft: number | null;
  endsAt: string | null;
  websiteOnly: boolean;
};

const MODULES_AFTER_EXPIRE = ["website"] as const;

function addDays(from: Date, days: number): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysBetween(endIso: string): number {
  const end = new Date(`${endIso}T23:59:59`);
  const now = new Date();
  return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function resolveTrialStatus(
  subscription: SubscriptionInfo | null
): TrialStatus {
  if (!subscription) {
    return {
      statoPagamento: "active",
      isTrial: false,
      isExpired: false,
      isPaid: true,
      daysLeft: null,
      endsAt: null,
      websiteOnly: false,
    };
  }

  const stato = subscription.statoPagamento as PaymentStatus;
  const isTrial = stato === "trial";
  const isExpired = stato === "expired";
  const isPaid = stato === "active";
  const endsAt = subscription.prossimoRinnovo;
  const daysLeft =
    isTrial && endsAt ? Math.max(0, daysBetween(endsAt)) : isTrial ? 0 : null;

  return {
    statoPagamento: stato,
    isTrial,
    isExpired,
    isPaid,
    daysLeft,
    endsAt,
    websiteOnly: isExpired,
  };
}

export async function syncTrialExpiration(utenteId: string): Promise<TrialStatus> {
  if (!isDatabaseConfigured()) {
    return resolveTrialStatus(null);
  }

  const db = createSupabaseAdmin();
  const { data: sub } = await db
    .from("subscriptions")
    .select("*")
    .eq("utente_id", utenteId)
    .maybeSingle();

  if (!sub) return resolveTrialStatus(null);

  const info: SubscriptionInfo = {
    piano: sub.piano,
    prezzoMensile: Number(sub.prezzo_mensile),
    statoPagamento: sub.stato_pagamento,
    prossimoRinnovo: sub.prossimo_rinnovo,
  };

  if (
    sub.stato_pagamento === "trial" &&
    sub.prossimo_rinnovo &&
    daysBetween(sub.prossimo_rinnovo) < 0
  ) {
    await expireTrialModules(utenteId);
    await db
      .from("subscriptions")
      .update({ stato_pagamento: "expired" })
      .eq("utente_id", utenteId);

    return resolveTrialStatus({
      ...info,
      statoPagamento: "expired",
    });
  }

  return resolveTrialStatus(info);
}

async function expireTrialModules(utenteId: string): Promise<void> {
  const db = createSupabaseAdmin();
  const { data: modules } = await db
    .from("modules")
    .select("id, slug")
    .in("slug", [...STARTER_MODULE_SLUGS]);

  if (!modules?.length) return;

  for (const mod of modules) {
    const enabled = MODULES_AFTER_EXPIRE.includes(
      mod.slug as (typeof MODULES_AFTER_EXPIRE)[number]
    );
    await db
      .from("user_modules")
      .upsert(
        {
          utente_id: utenteId,
          module_id: mod.id,
          enabled,
        },
        { onConflict: "utente_id,module_id" }
      );
  }
}

export async function enableAllClientModules(utenteId: string): Promise<void> {
  const db = createSupabaseAdmin();
  const { data: modules } = await db
    .from("modules")
    .select("id, slug")
    .in("slug", [...STARTER_MODULE_SLUGS]);

  if (!modules?.length) return;

  for (const mod of modules) {
    await db
      .from("user_modules")
      .upsert(
        {
          utente_id: utenteId,
          module_id: mod.id,
          enabled: true,
        },
        { onConflict: "utente_id,module_id" }
      );
  }
}

export async function createTrialSubscriptionRecord(
  utenteId: string,
  days = TRIAL_DAYS
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db.from("subscriptions").insert({
    utente_id: utenteId,
    piano: "starter",
    prezzo_mensile: 0,
    stato_pagamento: "trial",
    prossimo_rinnovo: addDays(new Date(), days),
  });
  if (error) throw new Error(error.message);
}

export async function activatePaidSubscription(
  utenteId: string,
  prezzoMensile = TRIAL_PAID_PRICE
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("subscriptions")
    .update({
      stato_pagamento: "active",
      prezzo_mensile: prezzoMensile,
      prossimo_rinnovo: addDays(new Date(), 30),
    })
    .eq("utente_id", utenteId);

  if (error) throw new Error(error.message);
  await enableAllClientModules(utenteId);
}

export async function extendTrial(
  utenteId: string,
  extraDays: number
): Promise<void> {
  const db = createSupabaseAdmin();
  const { data: sub } = await db
    .from("subscriptions")
    .select("stato_pagamento, prossimo_rinnovo")
    .eq("utente_id", utenteId)
    .maybeSingle();

  if (!sub) throw new Error("Abbonamento non trovato");

  const base =
    sub.stato_pagamento === "expired" || !sub.prossimo_rinnovo
      ? new Date()
      : new Date(`${sub.prossimo_rinnovo}T12:00:00`);

  const { error } = await db
    .from("subscriptions")
    .update({
      stato_pagamento: "trial",
      prezzo_mensile: 0,
      prossimo_rinnovo: addDays(base, extraDays),
    })
    .eq("utente_id", utenteId);

  if (error) throw new Error(error.message);
  await enableAllClientModules(utenteId);
}
