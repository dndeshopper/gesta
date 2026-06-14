"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/data/access";
import { resolveSiteEditUtenteId } from "@/lib/auth/site-edit";
import { connectAziendaDomain } from "@/lib/data/modules";
import { isLeadStato } from "@/lib/data/lead-constants";
import { sendTransactionalEmail } from "@/lib/email";
import {
  confirmAppointment,
  createAppointment,
  createBookingAvailability,
  createLead,
  deleteAppointment,
  deleteBookingAvailability,
  deleteLead,
  updateAppointment,
  updateLead,
} from "@/lib/data/records";

type ActionResult = { error?: string } | null;

function revalidateLeadPaths() {
  revalidatePath("/dashboard/crm");
  revalidatePath("/dashboard/leads");
  revalidatePath("/dashboard");
}

function revalidateBookingPaths() {
  revalidatePath("/dashboard/booking");
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard");
}

export async function connectDomainAction(formData: FormData) {
  const utenteId = await resolveSiteEditUtenteId();

  const domain = String(formData.get("domain") ?? "").trim();
  if (!domain) throw new Error("Inserisci un dominio");

  await connectAziendaDomain(utenteId, domain);
  revalidatePath("/dashboard/website");
}

export async function createLeadAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const stato = String(formData.get("stato") ?? "nuovo");
    await createLead(user.id, {
      nome: String(formData.get("nome") ?? ""),
      email: String(formData.get("email") ?? ""),
      telefono: String(formData.get("telefono") ?? ""),
      fonte: String(formData.get("fonte") ?? ""),
      note: String(formData.get("note") ?? ""),
      stato: isLeadStato(stato) ? stato : "nuovo",
    });

    revalidateLeadPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateLeadAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const leadId = String(formData.get("leadId") ?? "");
    if (!leadId) return { error: "Lead non valido" };

    const stato = String(formData.get("stato") ?? "");
    await updateLead(user.id, leadId, {
      nome: String(formData.get("nome") ?? ""),
      email: String(formData.get("email") ?? ""),
      telefono: String(formData.get("telefono") ?? ""),
      fonte: String(formData.get("fonte") ?? ""),
      note: String(formData.get("note") ?? ""),
      stato: isLeadStato(stato) ? stato : undefined,
    });

    revalidateLeadPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateLeadStatoAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const leadId = String(formData.get("leadId") ?? "");
    const stato = String(formData.get("stato") ?? "");
    if (!leadId) return { error: "Lead non valido" };
    if (!isLeadStato(stato)) return { error: "Stato non valido" };

    await updateLead(user.id, leadId, { stato });
    revalidateLeadPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteLeadAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const leadId = String(formData.get("leadId") ?? "");
    if (!leadId) return { error: "Lead non valido" };

    await deleteLead(user.id, leadId);
    revalidateLeadPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function createAppointmentAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const leadId = String(formData.get("lead_id") ?? "").trim() || undefined;
    const aiConversationId =
      String(formData.get("ai_conversation_id") ?? "").trim() || undefined;

    await createAppointment(user.id, {
      titolo: String(formData.get("titolo") ?? ""),
      cliente_nome: String(formData.get("cliente_nome") ?? ""),
      cliente_email: String(formData.get("cliente_email") ?? ""),
      lead_id: leadId,
      ai_conversation_id: aiConversationId,
      starts_at: String(formData.get("starts_at") ?? ""),
    });

    revalidateBookingPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function updateAppointmentAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const appointmentId = String(formData.get("appointmentId") ?? "");
    if (!appointmentId) return { error: "Appuntamento non valido" };

    const leadId = String(formData.get("lead_id") ?? "");
    await updateAppointment(user.id, appointmentId, {
      titolo: String(formData.get("titolo") ?? ""),
      cliente_nome: String(formData.get("cliente_nome") ?? ""),
      cliente_email: String(formData.get("cliente_email") ?? ""),
      lead_id: leadId || null,
      starts_at: String(formData.get("starts_at") ?? ""),
    });

    revalidateBookingPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteAppointmentAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const appointmentId = String(formData.get("appointmentId") ?? "");
    if (!appointmentId) return { error: "Appuntamento non valido" };

    await deleteAppointment(user.id, appointmentId);
    revalidateBookingPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function createBookingAvailabilityAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    await createBookingAvailability(user.id, {
      giorno_settimana: Number(formData.get("giorno_settimana")),
      ora_inizio: String(formData.get("ora_inizio") ?? ""),
      ora_fine: String(formData.get("ora_fine") ?? ""),
      slot_minuti: Number(formData.get("slot_minuti") ?? 60),
    });

    revalidateBookingPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteBookingAvailabilityAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const id = String(formData.get("availabilityId") ?? "");
    if (!id) return { error: "Slot non valido" };

    await deleteBookingAvailability(user.id, id);
    revalidateBookingPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function confirmAppointmentAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Non autorizzato" };

    const appointmentId = String(formData.get("appointmentId") ?? "");
    if (!appointmentId) return { error: "Appuntamento non valido" };

    const apt = await confirmAppointment(user.id, appointmentId);

    if (apt.cliente_email) {
      const when = new Date(apt.starts_at).toLocaleString("it-IT", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      });

      const sent = await sendTransactionalEmail({
        to: apt.cliente_email,
        subject: `Conferma appuntamento — ${user.azienda.nomeAttivita}`,
        text: [
          `Ciao${apt.cliente_nome ? ` ${apt.cliente_nome}` : ""},`,
          "",
          `Il tuo appuntamento "${apt.titolo}" è confermato.`,
          `Data e ora: ${when}`,
          "",
          user.azienda.telefono
            ? `Per modifiche: ${user.azienda.telefono}`
            : "",
          "",
          user.azienda.nomeAttivita,
        ]
          .filter(Boolean)
          .join("\n"),
      });

      if (!sent) {
        return {
          error:
            "Appuntamento confermato ma email non inviata: configura SMTP_PASS in .env.local",
        };
      }
    }

    revalidateBookingPaths();
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

