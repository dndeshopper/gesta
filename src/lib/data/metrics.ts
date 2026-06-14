import "server-only";

import { createSupabaseAdmin } from "@/lib/supabase/admin";

import { isDatabaseConfigured } from "@/lib/supabase/config";

import {

  localGetDashboardStats,

  localGetInvoices,

  localGetSubscription,

} from "@/lib/data/local-store";

import type { DashboardStats, Invoice, SubscriptionInfo } from "@/lib/data/types";



export async function getDashboardStats(

  utenteId: string

): Promise<DashboardStats> {

  if (!isDatabaseConfigured()) {

    return localGetDashboardStats(utenteId);

  }

  const db = createSupabaseAdmin();



  const [leads, appointments, ai, automations] = await Promise.all([

    db

      .from("leads")

      .select("id", { count: "exact", head: true })

      .eq("utente_id", utenteId),

    db

      .from("appointments")

      .select("id", { count: "exact", head: true })

      .eq("utente_id", utenteId),

    db

      .from("ai_conversations")

      .select("id", { count: "exact", head: true })

      .eq("utente_id", utenteId),

    db

      .from("automations")

      .select("id", { count: "exact", head: true })

      .eq("utente_id", utenteId)

      .eq("attiva", true),

  ]);



  const aiTotal = ai.count ?? 0;

  const aiResolved = await db

    .from("ai_conversations")

    .select("id", { count: "exact", head: true })

    .eq("utente_id", utenteId)

    .eq("risolta", true);



  const resolved = aiResolved.count ?? 0;

  const aiUsagePercent =

    aiTotal === 0 ? 0 : Math.round((resolved / aiTotal) * 100);



  return {

    leads: leads.count ?? 0,

    appointments: appointments.count ?? 0,

    aiConversations: aiTotal,

    automationsActive: automations.count ?? 0,

    aiUsagePercent,

  };

}



export async function getSubscription(

  utenteId: string

): Promise<SubscriptionInfo | null> {

  if (!isDatabaseConfigured()) {

    return localGetSubscription(utenteId);

  }

  const db = createSupabaseAdmin();

  const { data } = await db

    .from("subscriptions")

    .select("*")

    .eq("utente_id", utenteId)

    .maybeSingle();



  if (!data) return null;



  return {

    piano: data.piano,

    prezzoMensile: Number(data.prezzo_mensile),

    statoPagamento: data.stato_pagamento,

    prossimoRinnovo: data.prossimo_rinnovo,

  };

}



export async function getInvoices(utenteId: string): Promise<Invoice[]> {

  if (!isDatabaseConfigured()) {

    return localGetInvoices(utenteId);

  }

  const db = createSupabaseAdmin();

  const { data } = await db

    .from("invoices")

    .select("*")

    .eq("utente_id", utenteId)

    .order("data_fattura", { ascending: false });



  return (data ?? []).map((row) => ({

    id: row.id,

    numero: row.numero,

    importo: Number(row.importo),

    stato: row.stato,

    dataFattura: row.data_fattura,

  }));

}


