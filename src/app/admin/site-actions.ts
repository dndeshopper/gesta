"use server";

import { revalidatePath } from "next/cache";
import { resolveSiteEditUtenteId } from "@/lib/auth/site-edit";
import {
  updateSiteContent,
  updateSiteTemplate,
  uploadSiteImage,
  type SiteService,
  type SiteSocial,
} from "@/lib/data/site-content";
import { isSiteTemplateId } from "@/site-templates/types";

type ActionResult = { error?: string } | null;

export async function adminSaveSiteContentAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const clientId = String(formData.get("clientId") ?? "");
    const utenteId = await resolveSiteEditUtenteId(clientId);

    const serviziRaw = String(formData.get("servizi") ?? "[]");
    let servizi: SiteService[] = [];
    try {
      servizi = JSON.parse(serviziRaw) as SiteService[];
    } catch {
      return { error: "Formato servizi non valido" };
    }

    const socialRaw = String(formData.get("social") ?? "{}");
    let social: SiteSocial = {};
    try {
      social = JSON.parse(socialRaw) as SiteSocial;
    } catch {
      return { error: "Formato social non valido" };
    }

    const site = await updateSiteContent(utenteId, {
      heroTitolo: String(formData.get("heroTitolo") ?? ""),
      heroSottotitolo: String(formData.get("heroSottotitolo") ?? ""),
      heroImmagineUrl: String(formData.get("heroImmagineUrl") ?? "") || null,
      aboutTesto: String(formData.get("aboutTesto") ?? ""),
      knowledgeBase: String(formData.get("knowledgeBase") ?? ""),
      telefono: String(formData.get("telefono") ?? ""),
      email: String(formData.get("email") ?? ""),
      indirizzo: String(formData.get("indirizzo") ?? ""),
      servizi,
      social,
    });

    revalidatePath(`/admin/clienti/${clientId}`);
    revalidatePath("/admin/clienti");
    revalidatePath(`/s/${site.siteSlug}`);
    return null;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function adminUpdateSiteTemplateAction(
  clientId: string,
  siteTemplate: string
): Promise<{ error?: string }> {
  try {
    await resolveSiteEditUtenteId(clientId);
    if (!isSiteTemplateId(siteTemplate)) {
      return { error: "Template non valido" };
    }

    const site = await updateSiteTemplate(clientId, siteTemplate);

    revalidatePath(`/admin/clienti/${clientId}`);
    revalidatePath(`/s/${site.siteSlug}`);
    return {};
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function adminUploadSiteImageAction(
  _prev: { error?: string; url?: string } | null,
  formData: FormData
): Promise<{ error?: string; url?: string } | null> {
  try {
    const clientId = String(formData.get("clientId") ?? "");
    const utenteId = await resolveSiteEditUtenteId(clientId);

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Seleziona un'immagine" };
    }
    if (file.size > 5 * 1024 * 1024) {
      return { error: "Immagine troppo grande (max 5 MB)" };
    }

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      return { error: "Formato non supportato (JPG, PNG, WebP, GIF)" };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const url = await uploadSiteImage(utenteId, buffer, file.type, file.name);

    revalidatePath(`/admin/clienti/${clientId}`);
    return { url };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Upload fallito" };
  }
}
