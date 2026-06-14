"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import {
  clearImpersonateCookie,
  setImpersonateCookie,
} from "@/lib/auth/session";
import { requireAdmin } from "@/lib/data/access";
import {
  deleteAdminClient,
  updateAdminClient,
  adminResetClientPassword,
} from "@/lib/data/admin";
import {
  activatePaidSubscription,
  extendTrial,
} from "@/lib/data/subscription-lifecycle";
import {
  createCatalogModule,
  createUserCustomModule,
  setModuleEnabled,
} from "@/lib/data/modules";
import type { Plan } from "@/lib/data/types";

export async function adminToggleModuleAction(
  utenteId: string,
  moduleId: string,
  enabled: boolean
) {
  await requireAdmin();
  await setModuleEnabled(utenteId, moduleId, enabled);
  revalidatePath("/admin/moduli");
  revalidatePath("/admin/clienti");
  revalidatePath("/dashboard", "layout");
}

export async function adminCreateCatalogModuleAction(
  _prev: { error?: string; success?: string } | null,
  formData: FormData
): Promise<{ error?: string; success?: string } | null> {
  try {
    await requireAdmin();
    const name = String(formData.get("name") ?? "").trim();
    const slug = String(formData.get("slug") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const icon = String(formData.get("icon") ?? "Puzzle").trim();
    const category = String(formData.get("category") ?? "general").trim();

    const created = await createCatalogModule({
      name,
      slug: slug || undefined,
      description,
      icon,
      category,
    });

    revalidatePath("/admin/moduli");
    revalidatePath("/admin/clienti");
    return {
      success: `Modulo "${created.name}" creato e disponibile nel catalogo.`,
    };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Creazione modulo fallita",
    };
  }
}

export async function adminCreateCustomModuleAction(formData: FormData) {
  await requireAdmin();
  const utenteId = String(formData.get("utenteId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!utenteId || !name) throw new Error("Campi mancanti");
  await createUserCustomModule({ utenteId, name, description });
  revalidatePath("/admin/moduli");
}

export async function adminActivateSubscriptionAction(formData: FormData) {
  await requireAdmin();
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) throw new Error("Cliente mancante");
  await activatePaidSubscription(clientId);
  revalidatePath(`/admin/clienti/${clientId}`);
  revalidatePath("/admin/clienti");
  revalidatePath("/dashboard", "layout");
}

export async function adminExtendTrialAction(formData: FormData) {
  await requireAdmin();
  const clientId = String(formData.get("clientId") ?? "");
  const days = Number(formData.get("days") ?? 7);
  if (!clientId) throw new Error("Cliente mancante");
  await extendTrial(clientId, days);
  revalidatePath(`/admin/clienti/${clientId}`);
  revalidatePath("/admin/clienti");
  revalidatePath("/dashboard", "layout");
}

export async function adminUpdateClientAction(
  formData: FormData
): Promise<void> {
  await requireAdmin();
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) throw new Error("Cliente mancante");

  await updateAdminClient({
    clientId,
    nome: String(formData.get("nome") ?? "").trim() || undefined,
    cognome: String(formData.get("cognome") ?? "").trim() || undefined,
    email: String(formData.get("email") ?? "").trim() || undefined,
    telefono: String(formData.get("telefono") ?? ""),
    nomeAttivita: String(formData.get("nomeAttivita") ?? "").trim() || undefined,
    categoria: String(formData.get("categoria") ?? ""),
    pianoAttivo: (String(formData.get("piano") ?? "") || undefined) as
      | Plan
      | undefined,
    accountStatus:
      String(formData.get("accountStatus") ?? "") === "disabled"
        ? "disabled"
        : "active",
  });

  revalidatePath(`/admin/clienti/${clientId}`);
  revalidatePath("/admin/clienti");
}

export async function adminDisableClientAction(clientId: string) {
  await requireAdmin();
  await updateAdminClient({ clientId, accountStatus: "disabled" });
  revalidatePath("/admin/clienti");
}

export async function adminDisableClientFormAction(formData: FormData) {
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) throw new Error("Cliente mancante");
  await adminDisableClientAction(clientId);
}

export async function adminEnableClientAction(clientId: string) {
  await requireAdmin();
  await updateAdminClient({ clientId, accountStatus: "active" });
  revalidatePath("/admin/clienti");
}

export async function adminEnableClientFormAction(formData: FormData) {
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) throw new Error("Cliente mancante");
  await adminEnableClientAction(clientId);
}

export async function adminDeleteClientAction(clientId: string) {
  await requireAdmin();
  await deleteAdminClient(clientId);
  revalidatePath("/admin/clienti");
  redirect("/admin/clienti");
}

export async function adminDeleteClientFormAction(formData: FormData) {
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) throw new Error("Cliente mancante");
  await adminDeleteClientAction(clientId);
}

export async function adminImpersonateAction(clientId: string) {
  await requireAdmin();
  await setImpersonateCookie(clientId);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard");
}

export async function adminImpersonateFormAction(formData: FormData) {
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) throw new Error("Cliente mancante");
  await adminImpersonateAction(clientId);
}

export async function adminStopImpersonateAction() {
  await requireAdmin();
  await clearImpersonateCookie();
  revalidatePath("/dashboard", "layout");
  redirect("/admin/clienti");
}

export async function adminResetPasswordAction(formData: FormData) {
  await requireAdmin();
  const clientId = String(formData.get("clientId") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!clientId || !password) throw new Error("Dati mancanti");
  await adminResetClientPassword(clientId, password);
  revalidatePath(`/admin/clienti/${clientId}`);
}
