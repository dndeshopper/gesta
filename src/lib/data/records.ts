import "server-only";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import {
  isLeadStato,
  LEAD_STATI,
  type LeadStato,
} from "@/lib/data/lead-constants";

export { LEAD_STATI, type LeadStato } from "@/lib/data/lead-constants";

export type LeadRecord = {
  id: string;
  utente_id: string;
  nome: string;
  email: string | null;
  telefono: string | null;
  fonte: string | null;
  stato: LeadStato;
  note: string | null;
  created_at: string;
};

export type AppointmentStato = "in_attesa" | "confermato" | "annullato";

export type AppointmentRecord = {
  id: string;
  utente_id: string;
  titolo: string;
  cliente_nome: string | null;
  cliente_email: string | null;
  lead_id: string | null;
  ai_conversation_id: string | null;
  stato: AppointmentStato;
  conferma_inviata_at: string | null;
  starts_at: string;
  created_at: string;
};

export type BookingAvailabilityRecord = {
  id: string;
  utente_id: string;
  giorno_settimana: number;
  ora_inizio: string;
  ora_fine: string;
  slot_minuti: number;
  created_at: string;
};

export type AiChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
  at: string;
};

function assertLeadStato(stato: string): LeadStato {
  if (!isLeadStato(stato)) throw new Error("Stato lead non valido");
  return stato;
}

function isSchemaError(message: string): boolean {
  const m = message.toLowerCase();
  return (
    m.includes("does not exist") ||
    m.includes("could not find the table") ||
    m.includes("schema cache") ||
    m.includes("column") ||
    (m.includes("relation") && m.includes("not exist"))
  );
}

export async function getLeads(utenteId: string): Promise<LeadRecord[]> {
  const db = createSupabaseAdmin();
  const { data } = await db
    .from("leads")
    .select("*")
    .eq("utente_id", utenteId)
    .order("created_at", { ascending: false });
  return (data ?? []) as LeadRecord[];
}

export async function createLead(
  utenteId: string,
  input: {
    nome: string;
    email?: string;
    telefono?: string;
    fonte?: string;
    stato?: LeadStato;
    note?: string;
  }
): Promise<LeadRecord> {
  const nome = input.nome.trim();
  if (!nome) throw new Error("Il nome è obbligatorio");

  const db = createSupabaseAdmin();
  const base = {
    utente_id: utenteId,
    nome,
    email: input.email?.trim() || null,
    telefono: input.telefono?.trim() || null,
    fonte: input.fonte?.trim() || null,
    stato: input.stato ?? "nuovo",
  };

  let { data, error } = await db
    .from("leads")
    .insert({ ...base, note: input.note?.trim() || null })
    .select("*")
    .single();

  if (error && isSchemaError(error.message) && input.note !== undefined) {
    ({ data, error } = await db.from("leads").insert(base).select("*").single());
  }

  if (error) throw new Error(error.message);
  return data as LeadRecord;
}

export async function updateLead(
  utenteId: string,
  leadId: string,
  input: {
    nome?: string;
    email?: string;
    telefono?: string;
    fonte?: string;
    stato?: LeadStato;
    note?: string;
  }
): Promise<LeadRecord> {
  const patch: Record<string, unknown> = {};

  if (input.nome !== undefined) {
    const nome = input.nome.trim();
    if (!nome) throw new Error("Il nome è obbligatorio");
    patch.nome = nome;
  }
  if (input.email !== undefined) patch.email = input.email.trim() || null;
  if (input.telefono !== undefined) patch.telefono = input.telefono.trim() || null;
  if (input.fonte !== undefined) patch.fonte = input.fonte.trim() || null;
  if (input.note !== undefined) patch.note = input.note.trim() || null;
  if (input.stato !== undefined) patch.stato = assertLeadStato(input.stato);

  const db = createSupabaseAdmin();
  let { data, error } = await db
    .from("leads")
    .update(patch)
    .eq("id", leadId)
    .eq("utente_id", utenteId)
    .select("*")
    .single();

  if (error && isSchemaError(error.message) && "note" in patch) {
    const { note: _n, ...rest } = patch;
    ({ data, error } = await db
      .from("leads")
      .update(rest)
      .eq("id", leadId)
      .eq("utente_id", utenteId)
      .select("*")
      .single());
  }

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Lead non trovato");
  return data as LeadRecord;
}

export async function deleteLead(
  utenteId: string,
  leadId: string
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("leads")
    .delete()
    .eq("id", leadId)
    .eq("utente_id", utenteId);

  if (error) throw new Error(error.message);
}

const GIORNI = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
] as const;

function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m ?? 0);
}

export function formatBookingAvailabilitySummary(
  slots: BookingAvailabilityRecord[]
): string | null {
  if (slots.length === 0) return null;
  return slots
    .map(
      (s) =>
        `${GIORNI[s.giorno_settimana]} ${s.ora_inizio.slice(0, 5)}–${s.ora_fine.slice(0, 5)}`
    )
    .join(" · ");
}

export async function getBookingAvailability(
  utenteId: string
): Promise<BookingAvailabilityRecord[]> {
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("booking_availability")
    .select("*")
    .eq("utente_id", utenteId)
    .order("giorno_settimana")
    .order("ora_inizio");

  if (error) {
    if (isSchemaError(error.message)) return [];
    throw new Error(error.message);
  }
  return (data ?? []) as BookingAvailabilityRecord[];
}

export async function createBookingAvailability(
  utenteId: string,
  input: {
    giorno_settimana: number;
    ora_inizio: string;
    ora_fine: string;
    slot_minuti?: number;
  }
): Promise<BookingAvailabilityRecord> {
  if (input.giorno_settimana < 0 || input.giorno_settimana > 6) {
    throw new Error("Giorno non valido");
  }
  if (parseTimeToMinutes(input.ora_fine) <= parseTimeToMinutes(input.ora_inizio)) {
    throw new Error("L'ora di fine deve essere dopo l'inizio");
  }

  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("booking_availability")
    .insert({
      utente_id: utenteId,
      giorno_settimana: input.giorno_settimana,
      ora_inizio: input.ora_inizio,
      ora_fine: input.ora_fine,
      slot_minuti: input.slot_minuti ?? 60,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as BookingAvailabilityRecord;
}

export async function deleteBookingAvailability(
  utenteId: string,
  id: string
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("booking_availability")
    .delete()
    .eq("id", id)
    .eq("utente_id", utenteId);
  if (error) throw new Error(error.message);
}

async function assertWithinAvailability(
  utenteId: string,
  startsAt: Date
): Promise<void> {
  const slots = await getBookingAvailability(utenteId);
  if (slots.length === 0) return;

  const day = startsAt.getDay();
  const minutes = startsAt.getHours() * 60 + startsAt.getMinutes();
  const match = slots.some((s) => {
    if (s.giorno_settimana !== day) return false;
    const start = parseTimeToMinutes(s.ora_inizio.slice(0, 5));
    const end = parseTimeToMinutes(s.ora_fine.slice(0, 5));
    return minutes >= start && minutes < end;
  });

  if (!match) {
    throw new Error(
      `Orario non disponibile. Configura la disponibilità per ${GIORNI[day]}.`
    );
  }
}

export async function getAppointments(
  utenteId: string
): Promise<AppointmentRecord[]> {
  const db = createSupabaseAdmin();
  const { data } = await db
    .from("appointments")
    .select("*")
    .eq("utente_id", utenteId)
    .order("starts_at", { ascending: true });
  return (data ?? []) as AppointmentRecord[];
}

export async function createAppointment(
  utenteId: string,
  input: {
    titolo: string;
    cliente_nome?: string;
    cliente_email?: string;
    lead_id?: string;
    ai_conversation_id?: string;
    starts_at: string;
  }
): Promise<AppointmentRecord> {
  const titolo = input.titolo.trim();
  if (!titolo) throw new Error("Il titolo è obbligatorio");
  if (!input.starts_at) throw new Error("Data e ora obbligatorie");

  const startsAt = new Date(input.starts_at);
  if (Number.isNaN(startsAt.getTime())) {
    throw new Error("Data o ora non valida");
  }

  await assertWithinAvailability(utenteId, startsAt);

  const db = createSupabaseAdmin();
  const extended = {
    utente_id: utenteId,
    titolo,
    cliente_nome: input.cliente_nome?.trim() || null,
    cliente_email: input.cliente_email?.trim() || null,
    lead_id: input.lead_id || null,
    ai_conversation_id: input.ai_conversation_id || null,
    stato: "in_attesa",
    starts_at: startsAt.toISOString(),
  };

  let { data, error } = await db
    .from("appointments")
    .insert(extended)
    .select("*")
    .single();

  if (error && isSchemaError(error.message)) {
    ({ data, error } = await db
      .from("appointments")
      .insert({
        utente_id: utenteId,
        titolo,
        cliente_nome: input.cliente_nome?.trim() || null,
        starts_at: startsAt.toISOString(),
      })
      .select("*")
      .single());
  }

  if (error) throw new Error(error.message);
  return data as AppointmentRecord;
}

export async function updateAppointment(
  utenteId: string,
  appointmentId: string,
  input: {
    titolo?: string;
    cliente_nome?: string;
    cliente_email?: string;
    lead_id?: string | null;
    ai_conversation_id?: string | null;
    starts_at?: string;
    stato?: AppointmentStato;
  }
): Promise<AppointmentRecord> {
  const patch: Record<string, unknown> = {};

  if (input.titolo !== undefined) {
    const titolo = input.titolo.trim();
    if (!titolo) throw new Error("Il titolo è obbligatorio");
    patch.titolo = titolo;
  }
  if (input.cliente_nome !== undefined) {
    patch.cliente_nome = input.cliente_nome.trim() || null;
  }
  if (input.cliente_email !== undefined) {
    patch.cliente_email = input.cliente_email.trim() || null;
  }
  if (input.lead_id !== undefined) patch.lead_id = input.lead_id;
  if (input.ai_conversation_id !== undefined) {
    patch.ai_conversation_id = input.ai_conversation_id;
  }
  if (input.stato !== undefined) patch.stato = input.stato;
  if (input.starts_at !== undefined) {
    const startsAt = new Date(input.starts_at);
    if (Number.isNaN(startsAt.getTime())) {
      throw new Error("Data o ora non valida");
    }
    await assertWithinAvailability(utenteId, startsAt);
    patch.starts_at = startsAt.toISOString();
  }

  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("appointments")
    .update(patch)
    .eq("id", appointmentId)
    .eq("utente_id", utenteId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Appuntamento non trovato");
  return data as AppointmentRecord;
}

export async function confirmAppointment(
  utenteId: string,
  appointmentId: string
): Promise<AppointmentRecord> {
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("appointments")
    .update({
      stato: "confermato",
      conferma_inviata_at: new Date().toISOString(),
    })
    .eq("id", appointmentId)
    .eq("utente_id", utenteId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Appuntamento non trovato");
  return data as AppointmentRecord;
}

export async function deleteAppointment(
  utenteId: string,
  appointmentId: string
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("appointments")
    .delete()
    .eq("id", appointmentId)
    .eq("utente_id", utenteId);

  if (error) throw new Error(error.message);
}

export type AiConversationRecord = {
  id: string;
  utente_id: string;
  messaggio: string | null;
  messaggi: AiChatMessage[];
  cliente_nome: string | null;
  cliente_email: string | null;
  lead_id: string | null;
  risolta: boolean;
  created_at: string;
  updated_at: string;
};

export type AutomationRecord = {
  id: string;
  utente_id: string;
  nome: string;
  descrizione: string | null;
  attiva: boolean;
  created_at: string;
};

export type ReviewRecord = {
  id: string;
  utente_id: string;
  autore: string;
  voto: number;
  testo: string | null;
  fonte: string | null;
  created_at: string;
};

export type QuoteRecord = {
  id: string;
  utente_id: string;
  titolo: string;
  cliente_nome: string | null;
  importo: number;
  stato: string;
  scadenza: string | null;
  note: string | null;
  created_at: string;
};

export type ClientInvoiceRecord = {
  id: string;
  utente_id: string;
  numero: string;
  importo: number;
  stato: string;
  data_fattura: string;
  created_at: string;
};

export type MarketingCampaignRecord = {
  id: string;
  utente_id: string;
  nome: string;
  canale: string;
  stato: string;
  messaggio: string | null;
  created_at: string;
};

export type SupportTicketRecord = {
  id: string;
  utente_id: string;
  titolo: string;
  messaggio: string | null;
  stato: string;
  priorita: string;
  created_at: string;
  updated_at: string;
};

export type CustomModuleRecord = {
  id: string;
  utente_id: string;
  name: string;
  slug: string;
  description: string | null;
  component_path: string;
  created_at: string;
};

export type { AnalyticsSummary } from "@/lib/data/analytics-types";
import type { AnalyticsSummary } from "@/lib/data/analytics-types";

export async function getAiConversations(
  utenteId: string
): Promise<AiConversationRecord[]> {
  const db = createSupabaseAdmin();
  const { data } = await db
    .from("ai_conversations")
    .select("*")
    .eq("utente_id", utenteId)
    .order("created_at", { ascending: false })
    .limit(100);
  return (data ?? []) as AiConversationRecord[];
}

export async function createAiConversation(
  utenteId: string,
  input: { messaggio: string; cliente_nome?: string; risolta?: boolean }
): Promise<AiConversationRecord> {
  const messaggio = input.messaggio.trim();
  if (!messaggio) throw new Error("Il messaggio è obbligatorio");
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("ai_conversations")
    .insert({
      utente_id: utenteId,
      messaggio,
      cliente_nome: input.cliente_nome?.trim() || null,
      risolta: input.risolta ?? false,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as AiConversationRecord;
}

export async function updateAiConversation(
  utenteId: string,
  id: string,
  input: { messaggio?: string; cliente_nome?: string; risolta?: boolean }
): Promise<AiConversationRecord> {
  const patch: Record<string, unknown> = {};
  if (input.messaggio !== undefined) {
    const messaggio = input.messaggio.trim();
    if (!messaggio) throw new Error("Il messaggio è obbligatorio");
    patch.messaggio = messaggio;
  }
  if (input.cliente_nome !== undefined) {
    patch.cliente_nome = input.cliente_nome.trim() || null;
  }
  if (input.risolta !== undefined) patch.risolta = input.risolta;
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("ai_conversations")
    .update(patch)
    .eq("id", id)
    .eq("utente_id", utenteId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Conversazione non trovata");
  return data as AiConversationRecord;
}

export async function deleteAiConversation(
  utenteId: string,
  id: string
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("ai_conversations")
    .delete()
    .eq("id", id)
    .eq("utente_id", utenteId);
  if (error) throw new Error(error.message);
}

export async function getAiConversation(
  utenteId: string,
  id: string
): Promise<AiConversationRecord | null> {
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("ai_conversations")
    .select("*")
    .eq("id", id)
    .eq("utente_id", utenteId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as AiConversationRecord;
  row.messaggi = Array.isArray(row.messaggi) ? row.messaggi : [];
  return row;
}

async function saveAiConversation(
  db: ReturnType<typeof createSupabaseAdmin>,
  utenteId: string,
  payload: {
    id?: string;
    messaggi: AiChatMessage[];
    messaggio: string;
    cliente_nome: string | null;
    cliente_email?: string | null;
    updated_at?: string;
  }
): Promise<AiConversationRecord> {
  const fullUpdate = {
    messaggi: payload.messaggi,
    messaggio: payload.messaggio,
    cliente_nome: payload.cliente_nome,
    cliente_email: payload.cliente_email ?? null,
    updated_at: payload.updated_at ?? new Date().toISOString(),
  };

  if (payload.id) {
    let { data, error } = await db
      .from("ai_conversations")
      .update(fullUpdate)
      .eq("id", payload.id)
      .eq("utente_id", utenteId)
      .select("*")
      .single();

    if (error && isSchemaError(error.message)) {
      ({ data, error } = await db
        .from("ai_conversations")
        .update({
          messaggio: payload.messaggio,
          cliente_nome: payload.cliente_nome,
          risolta: false,
        })
        .eq("id", payload.id)
        .eq("utente_id", utenteId)
        .select("*")
        .single());
    }
    if (error) throw new Error(error.message);
    return data as AiConversationRecord;
  }

  let { data, error } = await db
    .from("ai_conversations")
    .insert({ utente_id: utenteId, ...fullUpdate, risolta: false })
    .select("*")
    .single();

  if (error && isSchemaError(error.message)) {
    ({ data, error } = await db
      .from("ai_conversations")
      .insert({
        utente_id: utenteId,
        messaggio: payload.messaggio,
        cliente_nome: payload.cliente_nome,
        risolta: false,
      })
      .select("*")
      .single());
  }

  if (error) throw new Error(error.message);
  return data as AiConversationRecord;
}

export async function appendAiChatTurn(
  utenteId: string,
  input: {
    conversationId?: string;
    userMessage: string;
    assistantMessage: string;
    clienteNome?: string;
    clienteEmail?: string;
  }
): Promise<{ conversation: AiConversationRecord; leadId: string | null }> {
  const { extractContactFromText } = await import("@/lib/ai/openai");
  const now = new Date().toISOString();
  const userMsg: AiChatMessage = {
    role: "user",
    content: input.userMessage.trim(),
    at: now,
  };
  const assistantMsg: AiChatMessage = {
    role: "assistant",
    content: input.assistantMessage.trim(),
    at: now,
  };

  const db = createSupabaseAdmin();
  const contact = extractContactFromText(input.userMessage);
  let leadId: string | null = null;

  const existing = input.conversationId
    ? await getAiConversation(utenteId, input.conversationId)
    : null;

  const messaggi = existing
    ? [...existing.messaggi, userMsg, assistantMsg]
    : [userMsg, assistantMsg];

  const conversation = await saveAiConversation(db, utenteId, {
    id: input.conversationId,
    messaggi,
    messaggio: input.userMessage.trim(),
    cliente_nome:
      input.clienteNome?.trim() ||
      contact.nome ||
      existing?.cliente_nome ||
      null,
    cliente_email:
      input.clienteEmail?.trim() ||
      contact.email ||
      existing?.cliente_email ||
      null,
    updated_at: now,
  });

  leadId = conversation.lead_id ?? null;

  const nome =
    conversation.cliente_nome ||
    input.clienteNome?.trim() ||
    contact.nome ||
    "Visitatore sito";
  const email = conversation.cliente_email || contact.email;
  const telefono = contact.telefono;

  if (!leadId && (email || telefono)) {
    const lead = await createLead(utenteId, {
      nome,
      email: email ?? undefined,
      telefono: telefono ?? undefined,
      fonte: "ai-assistant",
      note: `Lead da conversazione AI (${conversation.id})`,
    });
    leadId = lead.id;

    await db
      .from("ai_conversations")
      .update({ lead_id: leadId })
      .eq("id", conversation.id)
      .eq("utente_id", utenteId);

    conversation.lead_id = leadId;
  }

  return { conversation, leadId };
}

export async function getAutomations(
  utenteId: string
): Promise<AutomationRecord[]> {
  const db = createSupabaseAdmin();
  const { data } = await db
    .from("automations")
    .select("*")
    .eq("utente_id", utenteId)
    .order("created_at", { ascending: false });
  return (data ?? []) as AutomationRecord[];
}

export async function createAutomation(
  utenteId: string,
  input: { nome: string; descrizione?: string; attiva?: boolean }
): Promise<AutomationRecord> {
  const nome = input.nome.trim();
  if (!nome) throw new Error("Il nome è obbligatorio");
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("automations")
    .insert({
      utente_id: utenteId,
      nome,
      descrizione: input.descrizione?.trim() || null,
      attiva: input.attiva ?? false,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as AutomationRecord;
}

export async function updateAutomation(
  utenteId: string,
  id: string,
  input: { nome?: string; descrizione?: string; attiva?: boolean }
): Promise<AutomationRecord> {
  const patch: Record<string, unknown> = {};
  if (input.nome !== undefined) {
    const nome = input.nome.trim();
    if (!nome) throw new Error("Il nome è obbligatorio");
    patch.nome = nome;
  }
  if (input.descrizione !== undefined) {
    patch.descrizione = input.descrizione.trim() || null;
  }
  if (input.attiva !== undefined) patch.attiva = input.attiva;
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("automations")
    .update(patch)
    .eq("id", id)
    .eq("utente_id", utenteId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Automazione non trovata");
  return data as AutomationRecord;
}

export async function deleteAutomation(
  utenteId: string,
  id: string
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("automations")
    .delete()
    .eq("id", id)
    .eq("utente_id", utenteId);
  if (error) throw new Error(error.message);
}

export async function getReviews(utenteId: string): Promise<ReviewRecord[]> {
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("reviews")
    .select("*")
    .eq("utente_id", utenteId)
    .order("created_at", { ascending: false });
  if (error?.message?.includes("reviews")) return [];
  return (data ?? []) as ReviewRecord[];
}

export async function createReview(
  utenteId: string,
  input: { autore: string; voto: number; testo?: string; fonte?: string }
): Promise<ReviewRecord> {
  const autore = input.autore.trim();
  if (!autore) throw new Error("L'autore è obbligatorio");
  if (input.voto < 1 || input.voto > 5) throw new Error("Voto tra 1 e 5");
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("reviews")
    .insert({
      utente_id: utenteId,
      autore,
      voto: input.voto,
      testo: input.testo?.trim() || null,
      fonte: input.fonte?.trim() || null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as ReviewRecord;
}

export async function updateReview(
  utenteId: string,
  id: string,
  input: { autore?: string; voto?: number; testo?: string; fonte?: string }
): Promise<ReviewRecord> {
  const patch: Record<string, unknown> = {};
  if (input.autore !== undefined) {
    const autore = input.autore.trim();
    if (!autore) throw new Error("L'autore è obbligatorio");
    patch.autore = autore;
  }
  if (input.voto !== undefined) {
    if (input.voto < 1 || input.voto > 5) throw new Error("Voto tra 1 e 5");
    patch.voto = input.voto;
  }
  if (input.testo !== undefined) patch.testo = input.testo.trim() || null;
  if (input.fonte !== undefined) patch.fonte = input.fonte.trim() || null;
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("reviews")
    .update(patch)
    .eq("id", id)
    .eq("utente_id", utenteId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Recensione non trovata");
  return data as ReviewRecord;
}

export async function deleteReview(utenteId: string, id: string): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("reviews")
    .delete()
    .eq("id", id)
    .eq("utente_id", utenteId);
  if (error) throw new Error(error.message);
}

export async function getQuotes(utenteId: string): Promise<QuoteRecord[]> {
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("quotes")
    .select("*")
    .eq("utente_id", utenteId)
    .order("created_at", { ascending: false });
  if (error?.message?.includes("quotes")) return [];
  return (data ?? []).map((row) => ({
    ...(row as QuoteRecord),
    importo: Number((row as QuoteRecord).importo),
  }));
}

export async function createQuote(
  utenteId: string,
  input: {
    titolo: string;
    cliente_nome?: string;
    importo?: number;
    stato?: string;
    scadenza?: string;
    note?: string;
  }
): Promise<QuoteRecord> {
  const titolo = input.titolo.trim();
  if (!titolo) throw new Error("Il titolo è obbligatorio");
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("quotes")
    .insert({
      utente_id: utenteId,
      titolo,
      cliente_nome: input.cliente_nome?.trim() || null,
      importo: input.importo ?? 0,
      stato: input.stato ?? "bozza",
      scadenza: input.scadenza || null,
      note: input.note?.trim() || null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return { ...(data as QuoteRecord), importo: Number(data.importo) };
}

export async function updateQuote(
  utenteId: string,
  id: string,
  input: {
    titolo?: string;
    cliente_nome?: string;
    importo?: number;
    stato?: string;
    scadenza?: string;
    note?: string;
  }
): Promise<QuoteRecord> {
  const patch: Record<string, unknown> = {};
  if (input.titolo !== undefined) {
    const titolo = input.titolo.trim();
    if (!titolo) throw new Error("Il titolo è obbligatorio");
    patch.titolo = titolo;
  }
  if (input.cliente_nome !== undefined) {
    patch.cliente_nome = input.cliente_nome.trim() || null;
  }
  if (input.importo !== undefined) patch.importo = input.importo;
  if (input.stato !== undefined) patch.stato = input.stato;
  if (input.scadenza !== undefined) patch.scadenza = input.scadenza || null;
  if (input.note !== undefined) patch.note = input.note.trim() || null;
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("quotes")
    .update(patch)
    .eq("id", id)
    .eq("utente_id", utenteId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Preventivo non trovato");
  return { ...(data as QuoteRecord), importo: Number(data.importo) };
}

export async function deleteQuote(utenteId: string, id: string): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("quotes")
    .delete()
    .eq("id", id)
    .eq("utente_id", utenteId);
  if (error) throw new Error(error.message);
}

export async function getClientInvoices(
  utenteId: string
): Promise<ClientInvoiceRecord[]> {
  const db = createSupabaseAdmin();
  const { data } = await db
    .from("invoices")
    .select("*")
    .eq("utente_id", utenteId)
    .order("data_fattura", { ascending: false });
  return (data ?? []).map((row) => ({
    ...(row as ClientInvoiceRecord),
    importo: Number((row as ClientInvoiceRecord).importo),
  }));
}

export async function createClientInvoice(
  utenteId: string,
  input: {
    numero: string;
    importo: number;
    stato?: string;
    data_fattura?: string;
  }
): Promise<ClientInvoiceRecord> {
  const numero = input.numero.trim();
  if (!numero) throw new Error("Il numero fattura è obbligatorio");
  if (input.importo < 0) throw new Error("Importo non valido");
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("invoices")
    .insert({
      utente_id: utenteId,
      numero,
      importo: input.importo,
      stato: input.stato ?? "bozza",
      data_fattura: input.data_fattura ?? new Date().toISOString().slice(0, 10),
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return { ...(data as ClientInvoiceRecord), importo: Number(data.importo) };
}

export async function updateClientInvoice(
  utenteId: string,
  id: string,
  input: {
    numero?: string;
    importo?: number;
    stato?: string;
    data_fattura?: string;
  }
): Promise<ClientInvoiceRecord> {
  const patch: Record<string, unknown> = {};
  if (input.numero !== undefined) {
    const numero = input.numero.trim();
    if (!numero) throw new Error("Il numero fattura è obbligatorio");
    patch.numero = numero;
  }
  if (input.importo !== undefined) {
    if (input.importo < 0) throw new Error("Importo non valido");
    patch.importo = input.importo;
  }
  if (input.stato !== undefined) patch.stato = input.stato;
  if (input.data_fattura !== undefined) patch.data_fattura = input.data_fattura;
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("invoices")
    .update(patch)
    .eq("id", id)
    .eq("utente_id", utenteId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Fattura non trovata");
  return { ...(data as ClientInvoiceRecord), importo: Number(data.importo) };
}

export async function deleteClientInvoice(
  utenteId: string,
  id: string
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("invoices")
    .delete()
    .eq("id", id)
    .eq("utente_id", utenteId);
  if (error) throw new Error(error.message);
}

export async function getMarketingCampaigns(
  utenteId: string
): Promise<MarketingCampaignRecord[]> {
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("marketing_campaigns")
    .select("*")
    .eq("utente_id", utenteId)
    .order("created_at", { ascending: false });
  if (error?.message?.includes("marketing_campaigns")) return [];
  return (data ?? []) as MarketingCampaignRecord[];
}

export async function createMarketingCampaign(
  utenteId: string,
  input: {
    nome: string;
    canale?: string;
    stato?: string;
    messaggio?: string;
  }
): Promise<MarketingCampaignRecord> {
  const nome = input.nome.trim();
  if (!nome) throw new Error("Il nome è obbligatorio");
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("marketing_campaigns")
    .insert({
      utente_id: utenteId,
      nome,
      canale: input.canale ?? "email",
      stato: input.stato ?? "bozza",
      messaggio: input.messaggio?.trim() || null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as MarketingCampaignRecord;
}

export async function updateMarketingCampaign(
  utenteId: string,
  id: string,
  input: {
    nome?: string;
    canale?: string;
    stato?: string;
    messaggio?: string;
  }
): Promise<MarketingCampaignRecord> {
  const patch: Record<string, unknown> = {};
  if (input.nome !== undefined) {
    const nome = input.nome.trim();
    if (!nome) throw new Error("Il nome è obbligatorio");
    patch.nome = nome;
  }
  if (input.canale !== undefined) patch.canale = input.canale;
  if (input.stato !== undefined) patch.stato = input.stato;
  if (input.messaggio !== undefined) {
    patch.messaggio = input.messaggio.trim() || null;
  }
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("marketing_campaigns")
    .update(patch)
    .eq("id", id)
    .eq("utente_id", utenteId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Campagna non trovata");
  return data as MarketingCampaignRecord;
}

export async function deleteMarketingCampaign(
  utenteId: string,
  id: string
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("marketing_campaigns")
    .delete()
    .eq("id", id)
    .eq("utente_id", utenteId);
  if (error) throw new Error(error.message);
}

export async function getSupportTickets(
  utenteId: string
): Promise<SupportTicketRecord[]> {
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("support_tickets")
    .select("*")
    .eq("utente_id", utenteId)
    .order("created_at", { ascending: false });
  if (error?.message?.includes("support_tickets")) return [];
  return (data ?? []) as SupportTicketRecord[];
}

export async function createSupportTicket(
  utenteId: string,
  input: {
    titolo: string;
    messaggio?: string;
    stato?: string;
    priorita?: string;
  }
): Promise<SupportTicketRecord> {
  const titolo = input.titolo.trim();
  if (!titolo) throw new Error("Il titolo è obbligatorio");
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("support_tickets")
    .insert({
      utente_id: utenteId,
      titolo,
      messaggio: input.messaggio?.trim() || null,
      stato: input.stato ?? "aperto",
      priorita: input.priorita ?? "normale",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as SupportTicketRecord;
}

export async function updateSupportTicket(
  utenteId: string,
  id: string,
  input: {
    titolo?: string;
    messaggio?: string;
    stato?: string;
    priorita?: string;
  }
): Promise<SupportTicketRecord> {
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.titolo !== undefined) {
    const titolo = input.titolo.trim();
    if (!titolo) throw new Error("Il titolo è obbligatorio");
    patch.titolo = titolo;
  }
  if (input.messaggio !== undefined) {
    patch.messaggio = input.messaggio.trim() || null;
  }
  if (input.stato !== undefined) patch.stato = input.stato;
  if (input.priorita !== undefined) patch.priorita = input.priorita;
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("support_tickets")
    .update(patch)
    .eq("id", id)
    .eq("utente_id", utenteId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Ticket non trovato");
  return data as SupportTicketRecord;
}

export async function deleteSupportTicket(
  utenteId: string,
  id: string
): Promise<void> {
  const db = createSupabaseAdmin();
  const { error } = await db
    .from("support_tickets")
    .delete()
    .eq("id", id)
    .eq("utente_id", utenteId);
  if (error) throw new Error(error.message);
}

export async function getCustomModuleBySlug(
  utenteId: string,
  slug: string
): Promise<CustomModuleRecord | null> {
  const db = createSupabaseAdmin();
  const { data } = await db
    .from("user_custom_modules")
    .select("*")
    .eq("utente_id", utenteId)
    .eq("slug", slug)
    .maybeSingle();
  return (data as CustomModuleRecord) ?? null;
}

export async function updateCustomModule(
  utenteId: string,
  slug: string,
  input: { name?: string; description?: string }
): Promise<CustomModuleRecord> {
  const patch: Record<string, unknown> = {};
  if (input.name !== undefined) {
    const name = input.name.trim();
    if (!name) throw new Error("Il nome è obbligatorio");
    patch.name = name;
  }
  if (input.description !== undefined) {
    patch.description = input.description.trim() || null;
  }
  const db = createSupabaseAdmin();
  const { data, error } = await db
    .from("user_custom_modules")
    .update(patch)
    .eq("utente_id", utenteId)
    .eq("slug", slug)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Modulo custom non trovato");
  return data as CustomModuleRecord;
}

export async function getAnalyticsSummary(
  utenteId: string
): Promise<AnalyticsSummary> {
  const db = createSupabaseAdmin();

  async function countTable(
    table: string,
    eqCol?: string,
    eqVal?: string | boolean
  ): Promise<number> {
    try {
      let q = db
        .from(table)
        .select("id", { count: "exact", head: true })
        .eq("utente_id", utenteId);
      if (eqCol !== undefined) q = q.eq(eqCol, eqVal as string);
      const { count, error } = await q;
      if (error) return 0;
      return count ?? 0;
    } catch {
      return 0;
    }
  }

  async function selectTable<T>(table: string, columns: string): Promise<T[]> {
    try {
      const { data, error } = await db
        .from(table)
        .select(columns)
        .eq("utente_id", utenteId);
      if (error) return [];
      return (data ?? []) as T[];
    } catch {
      return [];
    }
  }

  const [
    leads,
    appointments,
    ai,
    aiResolved,
    automations,
    reviewRows,
    quoteRows,
    invoiceRows,
    campaignRows,
    ticketRows,
  ] = await Promise.all([
    countTable("leads"),
    countTable("appointments"),
    countTable("ai_conversations"),
    countTable("ai_conversations", "risolta", true),
    countTable("automations", "attiva", true),
    selectTable<{ voto: number }>("reviews", "voto"),
    selectTable<{ importo: number; stato: string }>("quotes", "importo, stato"),
    selectTable<{ importo: number; stato: string }>("invoices", "importo, stato"),
    selectTable<{ stato: string }>("marketing_campaigns", "stato"),
    selectTable<{ stato: string }>("support_tickets", "stato"),
  ]);

  const avgReviewScore =
    reviewRows.length === 0
      ? 0
      : Math.round(
          (reviewRows.reduce((s, r) => s + r.voto, 0) / reviewRows.length) * 10
        ) / 10;

  return {
    leads,
    appointments,
    aiConversations: ai,
    aiResolved,
    automationsActive: automations,
    reviews: reviewRows.length,
    avgReviewScore,
    quotes: quoteRows.length,
    quotesAcceptedValue: quoteRows
      .filter((q) => q.stato === "accettato")
      .reduce((s, q) => s + Number(q.importo), 0),
    invoices: invoiceRows.length,
    invoicesPaidValue: invoiceRows
      .filter((i) => i.stato === "pagata" || i.stato === "paid")
      .reduce((s, i) => s + Number(i.importo), 0),
    campaigns: campaignRows.length,
    campaignsActive: campaignRows.filter((c) => c.stato === "attiva").length,
    ticketsOpen: ticketRows.filter((t) => t.stato !== "chiuso").length,
  };
}
