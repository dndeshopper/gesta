import "server-only";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { clientSiteUrl, slugifySiteName } from "@/lib/site/slug";
import {
  normalizeSiteTemplateId,
  type SiteTemplateId,
} from "@/site-templates/types";

export type SiteService = {
  id: string;
  nome: string;
  descrizione: string;
  prezzo: string;
};

export type SiteSocial = {
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  tiktok?: string;
  whatsapp?: string;
};

export type SiteContent = {
  siteSlug: string;
  siteTemplate: SiteTemplateId;
  nomeAttivita: string;
  categoria: string | null;
  telefono: string | null;
  email: string | null;
  indirizzo: string | null;
  heroTitolo: string;
  heroSottotitolo: string;
  heroImmagineUrl: string | null;
  aboutTesto: string;
  servizi: SiteService[];
  social: SiteSocial;
  knowledgeBase: string;
  websiteUrl: string;
};

type RawAziendaSite = {
  id: string;
  utente_id: string;
  nome_attivita: string;
  categoria: string | null;
  telefono: string | null;
  email: string | null;
  indirizzo: string | null;
  site_slug?: string | null;
  knowledge_base?: string | null;
  hero_titolo?: string | null;
  hero_sottotitolo?: string | null;
  hero_immagine_url?: string | null;
  about_testo?: string | null;
  servizi?: SiteService[] | null;
  social_links?: SiteSocial | null;
  site_template?: string | null;
  website_url: string | null;
};

const LEGACY_SELECT =
  "id, utente_id, nome_attivita, categoria, telefono, email, indirizzo, website_url";

const FULL_SELECT = `${LEGACY_SELECT}, site_slug, site_template, knowledge_base, hero_titolo, hero_sottotitolo, hero_immagine_url, about_testo, servizi, social_links`;

let schemaMode: "full" | "legacy" | null = null;

function isMissingColumnError(message: string): boolean {
  return (
    message.includes("does not exist") ||
    message.includes("column") && message.includes("aziende")
  );
}

async function detectSchema(
  db: ReturnType<typeof createSupabaseAdmin>
): Promise<"full" | "legacy"> {
  if (schemaMode) return schemaMode;
  const { error } = await db.from("aziende").select("site_slug").limit(1);
  schemaMode =
    error && isMissingColumnError(error.message) ? "legacy" : "full";
  return schemaMode;
}

function mapSiteContent(row: RawAziendaSite): SiteContent {
  const slug = row.site_slug ?? slugifySiteName(row.nome_attivita);
  return {
    siteSlug: slug,
    siteTemplate: normalizeSiteTemplateId(row.site_template),
    nomeAttivita: row.nome_attivita,
    categoria: row.categoria,
    telefono: row.telefono,
    email: row.email,
    indirizzo: row.indirizzo,
    heroTitolo: row.hero_titolo ?? row.nome_attivita,
    heroSottotitolo:
      row.hero_sottotitolo ??
      row.categoria ??
      "Scopri i nostri servizi e contattaci per un preventivo.",
    heroImmagineUrl: row.hero_immagine_url ?? null,
    aboutTesto: row.about_testo ?? "",
    servizi: Array.isArray(row.servizi) ? row.servizi : [],
    social: row.social_links ?? {},
    knowledgeBase: row.knowledge_base ?? "",
    websiteUrl: row.website_url ?? clientSiteUrl(slug),
  };
}

export async function ensureSiteSlug(
  utenteId: string,
  nomeAttivita: string
): Promise<string> {
  const db = createSupabaseAdmin();
  const mode = await detectSchema(db);
  const slug = slugifySiteName(nomeAttivita) || "cliente";

  if (mode === "legacy") return slug;

  const { data: existing } = await db
    .from("aziende")
    .select("site_slug")
    .eq("utente_id", utenteId)
    .maybeSingle();

  if (existing?.site_slug) return existing.site_slug as string;

  let candidate = slug;
  let attempt = 0;

  while (attempt < 20) {
    const { data: clash } = await db
      .from("aziende")
      .select("id")
      .eq("site_slug", candidate)
      .neq("utente_id", utenteId)
      .maybeSingle();

    if (!clash) break;
    attempt += 1;
    candidate = `${slug}-${attempt}`;
  }

  const url = clientSiteUrl(candidate);
  await db
    .from("aziende")
    .update({ site_slug: candidate, website_url: url })
    .eq("utente_id", utenteId);

  return candidate;
}

async function fetchAziendaByUser(utenteId: string): Promise<RawAziendaSite | null> {
  const db = createSupabaseAdmin();
  const mode = await detectSchema(db);
  const select = mode === "full" ? FULL_SELECT : LEGACY_SELECT;

  const { data, error } = await db
    .from("aziende")
    .select(select)
    .eq("utente_id", utenteId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as RawAziendaSite | null;
}

async function fetchAziendaBySlug(slug: string): Promise<RawAziendaSite | null> {
  const db = createSupabaseAdmin();
  const mode = await detectSchema(db);

  if (mode === "full") {
    const { data, error } = await db
      .from("aziende")
      .select(FULL_SELECT)
      .eq("site_slug", slug)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (data) return data as RawAziendaSite;

    // Fallback: slug derivato dal nome attività
    const { data: all, error: allErr } = await db
      .from("aziende")
      .select(FULL_SELECT);

    if (allErr) throw new Error(allErr.message);
    return (
      (all as RawAziendaSite[] | null)?.find(
        (r) => slugifySiteName(r.nome_attivita) === slug
      ) ?? null
    );
  }

  const { data: all, error } = await db.from("aziende").select(LEGACY_SELECT);
  if (error) throw new Error(error.message);

  return (
    (all as RawAziendaSite[] | null)?.find(
      (r) => slugifySiteName(r.nome_attivita) === slug
    ) ?? null
  );
}

export async function getSiteContentByUser(
  utenteId: string
): Promise<SiteContent | null> {
  const row = await fetchAziendaByUser(utenteId);
  if (!row) return null;

  if (!row.site_slug) {
    const slug = await ensureSiteSlug(utenteId, row.nome_attivita);
    row.site_slug = slug;
    row.website_url = clientSiteUrl(slug);
  }

  return mapSiteContent(row);
}

export async function getSiteContentBySlug(
  slug: string
): Promise<(SiteContent & { utenteId: string }) | null> {
  const normalized = slug.trim().toLowerCase();
  const row = await fetchAziendaBySlug(normalized);
  if (!row) return null;

  const content = mapSiteContent(row);
  return { ...content, utenteId: row.utente_id };
}

export async function updateSiteContent(
  utenteId: string,
  input: Partial<{
    heroTitolo: string;
    heroSottotitolo: string;
    heroImmagineUrl: string | null;
    aboutTesto: string;
    servizi: SiteService[];
    social: SiteSocial;
    knowledgeBase: string;
    telefono: string;
    email: string;
    indirizzo: string;
  }>
): Promise<SiteContent> {
  const db = createSupabaseAdmin();
  const mode = await detectSchema(db);
  const patch: Record<string, unknown> = {};

  if (input.telefono !== undefined) patch.telefono = input.telefono.trim() || null;
  if (input.email !== undefined) patch.email = input.email.trim() || null;
  if (input.indirizzo !== undefined)
    patch.indirizzo = input.indirizzo.trim() || null;

  if (mode === "full") {
    if (input.heroTitolo !== undefined) patch.hero_titolo = input.heroTitolo.trim();
    if (input.heroSottotitolo !== undefined)
      patch.hero_sottotitolo = input.heroSottotitolo.trim();
    if (input.heroImmagineUrl !== undefined)
      patch.hero_immagine_url = input.heroImmagineUrl;
    if (input.aboutTesto !== undefined) patch.about_testo = input.aboutTesto.trim();
    if (input.servizi !== undefined) patch.servizi = input.servizi;
    if (input.social !== undefined) patch.social_links = input.social;
    if (input.knowledgeBase !== undefined)
      patch.knowledge_base = input.knowledgeBase.trim();
  }

  const select = mode === "full" ? FULL_SELECT : LEGACY_SELECT;
  const { data, error } = await db
    .from("aziende")
    .update(patch)
    .eq("utente_id", utenteId)
    .select(select)
    .single();

  if (error) {
    if (isMissingColumnError(error.message)) {
      throw new Error(
        "Database non aggiornato. Esegui supabase/setup-parte4-production-features.sql nel SQL Editor di Supabase."
      );
    }
    throw new Error(error.message);
  }
  return mapSiteContent(data as unknown as RawAziendaSite);
}

export async function updateSiteTemplate(
  utenteId: string,
  siteTemplate: SiteTemplateId
): Promise<SiteContent> {
  const db = createSupabaseAdmin();
  const mode = await detectSchema(db);

  if (mode !== "full") {
    throw new Error(
      "Database non aggiornato. Esegui supabase/migrations/0007_site_template.sql."
    );
  }

  const { data, error } = await db
    .from("aziende")
    .update({ site_template: siteTemplate })
    .eq("utente_id", utenteId)
    .select(FULL_SELECT)
    .single();

  if (error) {
    if (isMissingColumnError(error.message)) {
      throw new Error(
        "Colonna site_template mancante. Esegui: npm run db:migrate:template"
      );
    }
    throw new Error(error.message);
  }

  return mapSiteContent(data as unknown as RawAziendaSite);
}

export async function uploadSiteImage(
  utenteId: string,
  file: Buffer,
  mimeType: string,
  fileName: string
): Promise<string> {
  const db = createSupabaseAdmin();
  const ext = fileName.split(".").pop() ?? "jpg";
  const path = `${utenteId}/${Date.now()}.${ext}`;

  const { error } = await db.storage
    .from("site-images")
    .upload(path, file, { contentType: mimeType, upsert: true });

  if (error) {
    const hint = error.message.toLowerCase().includes("bucket")
      ? "Esegui supabase/setup-primo-cliente.sql nel SQL Editor di Supabase."
      : "Verifica setup-primo-cliente.sql oppure usa un URL immagine.";
    throw new Error(`Upload fallito: ${error.message}. ${hint}`);
  }

  const { data } = db.storage.from("site-images").getPublicUrl(path);
  return data.publicUrl;
}
