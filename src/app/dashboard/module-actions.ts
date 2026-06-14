"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/data/access";
import {
  isCampaignCanale,
  isCampaignStato,
  isInvoiceStato,
  isQuoteStato,
  isTicketPriorita,
  isTicketStato,
} from "@/lib/data/module-constants";
import {
  createAiConversation,
  createAutomation,
  createClientInvoice,
  createMarketingCampaign,
  createQuote,
  createReview,
  createSupportTicket,
  deleteAiConversation,
  deleteAutomation,
  deleteClientInvoice,
  deleteMarketingCampaign,
  deleteQuote,
  deleteReview,
  deleteSupportTicket,
  updateAiConversation,
  updateAutomation,
  updateClientInvoice,
  updateCustomModule,
  updateMarketingCampaign,
  updateQuote,
  updateReview,
  updateSupportTicket,
} from "@/lib/data/records";
type ActionResult = { error?: string } | null;

function revalidate(slugs: string[]) {
  for (const slug of slugs) revalidatePath(`/dashboard/${slug}`);
  revalidatePath("/dashboard");
}

async function userId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.id ?? null;
}

export async function createAiConversationAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const id = await userId();
    if (!id) return { error: "Non autorizzato" };
    await createAiConversation(id, {
      messaggio: String(formData.get("messaggio") ?? ""),
      cliente_nome: String(formData.get("cliente_nome") ?? ""),
      risolta: formData.get("risolta") === "on",
    });
    revalidate(["ai-assistant", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateAiConversationAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const convId = String(formData.get("conversationId") ?? "");
    if (!convId) return { error: "Conversazione non valida" };
    await updateAiConversation(uid, convId, {
      messaggio: String(formData.get("messaggio") ?? ""),
      cliente_nome: String(formData.get("cliente_nome") ?? ""),
      risolta: formData.get("risolta") === "on",
    });
    revalidate(["ai-assistant", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function toggleAiResolvedAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const convId = String(formData.get("conversationId") ?? "");
    await updateAiConversation(uid, convId, {
      risolta: formData.get("risolta") === "true",
    });
    revalidate(["ai-assistant", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteAiConversationAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await deleteAiConversation(uid, String(formData.get("conversationId") ?? ""));
    revalidate(["ai-assistant", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function createAutomationAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await createAutomation(uid, {
      nome: String(formData.get("nome") ?? ""),
      descrizione: String(formData.get("descrizione") ?? ""),
      attiva: formData.get("attiva") === "on",
    });
    revalidate(["whatsapp", "automations", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateAutomationAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const automationId = String(formData.get("automationId") ?? "");
    await updateAutomation(uid, automationId, {
      nome: String(formData.get("nome") ?? ""),
      descrizione: String(formData.get("descrizione") ?? ""),
      attiva: formData.get("attiva") === "on",
    });
    revalidate(["whatsapp", "automations", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function toggleAutomationAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await updateAutomation(uid, String(formData.get("automationId") ?? ""), {
      attiva: formData.get("attiva") === "true",
    });
    revalidate(["whatsapp", "automations", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteAutomationAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await deleteAutomation(uid, String(formData.get("automationId") ?? ""));
    revalidate(["whatsapp", "automations", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function createReviewAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await createReview(uid, {
      autore: String(formData.get("autore") ?? ""),
      voto: Number(formData.get("voto") ?? 5),
      testo: String(formData.get("testo") ?? ""),
      fonte: String(formData.get("fonte") ?? ""),
    });
    revalidate(["reviews", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateReviewAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await updateReview(uid, String(formData.get("reviewId") ?? ""), {
      autore: String(formData.get("autore") ?? ""),
      voto: Number(formData.get("voto") ?? 5),
      testo: String(formData.get("testo") ?? ""),
      fonte: String(formData.get("fonte") ?? ""),
    });
    revalidate(["reviews", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteReviewAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await deleteReview(uid, String(formData.get("reviewId") ?? ""));
    revalidate(["reviews", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function createQuoteAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const stato = String(formData.get("stato") ?? "bozza");
    await createQuote(uid, {
      titolo: String(formData.get("titolo") ?? ""),
      cliente_nome: String(formData.get("cliente_nome") ?? ""),
      importo: Number(formData.get("importo") ?? 0),
      stato: isQuoteStato(stato) ? stato : "bozza",
      scadenza: String(formData.get("scadenza") ?? "") || undefined,
      note: String(formData.get("note") ?? ""),
    });
    revalidate(["quotes", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateQuoteAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const stato = String(formData.get("stato") ?? "");
    await updateQuote(uid, String(formData.get("quoteId") ?? ""), {
      titolo: String(formData.get("titolo") ?? ""),
      cliente_nome: String(formData.get("cliente_nome") ?? ""),
      importo: Number(formData.get("importo") ?? 0),
      stato: isQuoteStato(stato) ? stato : undefined,
      scadenza: String(formData.get("scadenza") ?? "") || undefined,
      note: String(formData.get("note") ?? ""),
    });
    revalidate(["quotes", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteQuoteAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await deleteQuote(uid, String(formData.get("quoteId") ?? ""));
    revalidate(["quotes", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function createClientInvoiceAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const stato = String(formData.get("stato") ?? "bozza");
    await createClientInvoice(uid, {
      numero: String(formData.get("numero") ?? ""),
      importo: Number(formData.get("importo") ?? 0),
      stato: isInvoiceStato(stato) ? stato : "bozza",
      data_fattura: String(formData.get("data_fattura") ?? "") || undefined,
    });
    revalidate(["invoices", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateClientInvoiceAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const stato = String(formData.get("stato") ?? "");
    await updateClientInvoice(uid, String(formData.get("invoiceId") ?? ""), {
      numero: String(formData.get("numero") ?? ""),
      importo: Number(formData.get("importo") ?? 0),
      stato: isInvoiceStato(stato) ? stato : undefined,
      data_fattura: String(formData.get("data_fattura") ?? "") || undefined,
    });
    revalidate(["invoices", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteClientInvoiceAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await deleteClientInvoice(uid, String(formData.get("invoiceId") ?? ""));
    revalidate(["invoices", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function createMarketingCampaignAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const stato = String(formData.get("stato") ?? "bozza");
    const canale = String(formData.get("canale") ?? "email");
    await createMarketingCampaign(uid, {
      nome: String(formData.get("nome") ?? ""),
      canale: isCampaignCanale(canale) ? canale : "email",
      stato: isCampaignStato(stato) ? stato : "bozza",
      messaggio: String(formData.get("messaggio") ?? ""),
    });
    revalidate(["marketing", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateMarketingCampaignAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const stato = String(formData.get("stato") ?? "");
    const canale = String(formData.get("canale") ?? "");
    await updateMarketingCampaign(uid, String(formData.get("campaignId") ?? ""), {
      nome: String(formData.get("nome") ?? ""),
      canale: isCampaignCanale(canale) ? canale : undefined,
      stato: isCampaignStato(stato) ? stato : undefined,
      messaggio: String(formData.get("messaggio") ?? ""),
    });
    revalidate(["marketing", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteMarketingCampaignAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await deleteMarketingCampaign(uid, String(formData.get("campaignId") ?? ""));
    revalidate(["marketing", "analytics"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function createSupportTicketAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const stato = String(formData.get("stato") ?? "aperto");
    const priorita = String(formData.get("priorita") ?? "normale");
    await createSupportTicket(uid, {
      titolo: String(formData.get("titolo") ?? ""),
      messaggio: String(formData.get("messaggio") ?? ""),
      stato: isTicketStato(stato) ? stato : "aperto",
      priorita: isTicketPriorita(priorita) ? priorita : "normale",
    });
    revalidate(["support-tickets"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateSupportTicketAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const stato = String(formData.get("stato") ?? "");
    const priorita = String(formData.get("priorita") ?? "");
    await updateSupportTicket(uid, String(formData.get("ticketId") ?? ""), {
      titolo: String(formData.get("titolo") ?? ""),
      messaggio: String(formData.get("messaggio") ?? ""),
      stato: isTicketStato(stato) ? stato : undefined,
      priorita: isTicketPriorita(priorita) ? priorita : undefined,
    });
    revalidate(["support-tickets"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteSupportTicketAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    await deleteSupportTicket(uid, String(formData.get("ticketId") ?? ""));
    revalidate(["support-tickets"]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateCustomModuleAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const uid = await userId();
    if (!uid) return { error: "Non autorizzato" };
    const slug = String(formData.get("slug") ?? "");
    await updateCustomModule(uid, slug, {
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
    });
    revalidate([slug]);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}
