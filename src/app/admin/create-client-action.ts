"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/data/access";
import { adminCreateClient } from "@/lib/data/admin";

export type CreateClientActionState = {
  error?: string;
  success?: boolean;
  email?: string;
  tempPassword?: string;
  siteUrl?: string;
  codiceCliente?: string;
  nomeAttivita?: string;
  emailSent?: boolean;
} | null;

export async function adminCreateClientAction(
  _prev: CreateClientActionState,
  formData: FormData
): Promise<CreateClientActionState> {
  try {
    await requireAdmin();
    const nome = String(formData.get("nome") ?? "").trim();
    const cognome = String(formData.get("cognome") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const nomeAttivita = String(formData.get("nomeAttivita") ?? "").trim();
    const telefono = String(formData.get("telefono") ?? "").trim();
    const sectorTemplate =
      String(formData.get("sectorTemplate") ?? "interior-designer") ===
      "generic"
        ? ("generic" as const)
        : ("interior-designer" as const);
    const siteTemplateRaw = String(formData.get("siteTemplate") ?? "");
    const siteTemplate =
      siteTemplateRaw === "generic" ||
      siteTemplateRaw === "interior-designer" ||
      siteTemplateRaw === "marco-posata"
        ? (siteTemplateRaw as "generic" | "interior-designer" | "marco-posata")
        : undefined;
    const sendWelcomeEmail = formData.get("sendWelcomeEmail") === "on";
    const smtpReady = Boolean(process.env.SMTP_PASS);

    if (!nome || !cognome || !email || !nomeAttivita) {
      return { error: "Compila tutti i campi obbligatori" };
    }

    const result = await adminCreateClient({
      nome,
      cognome,
      email,
      nomeAttivita,
      telefono: telefono || undefined,
      sectorTemplate,
      siteTemplate,
      sendWelcomeEmail: sendWelcomeEmail && smtpReady,
    });

    revalidatePath("/admin/clienti");
    return {
      success: true,
      email: result.email,
      tempPassword: result.tempPassword,
      siteUrl: result.siteUrl,
      codiceCliente: result.codiceCliente,
      nomeAttivita: result.nomeAttivita,
      emailSent: sendWelcomeEmail && smtpReady,
    };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Creazione cliente fallita",
    };
  }
}
