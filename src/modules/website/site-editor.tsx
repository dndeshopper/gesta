"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import {
  saveSiteContentAction,
  uploadSiteImageAction,
} from "@/app/dashboard/site-actions";
import {
  adminSaveSiteContentAction,
  adminUploadSiteImageAction,
} from "@/app/admin/site-actions";
import { Panel } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SiteContent, SiteService } from "@/lib/data/site-content";

function newService(): SiteService {
  return {
    id: crypto.randomUUID(),
    nome: "",
    descrizione: "",
    prezzo: "",
  };
}

export function SiteEditor({
  site,
  adminClientId,
}: {
  site: SiteContent;
  /** Se impostato, salva come admin dal pannello clienti (senza impersonificazione). */
  adminClientId?: string;
}) {
  const saveAction = adminClientId
    ? adminSaveSiteContentAction
    : saveSiteContentAction;
  const uploadAction = adminClientId
    ? adminUploadSiteImageAction
    : uploadSiteImageAction;
  const [servizi, setServizi] = useState<SiteService[]>(
    site.servizi.length > 0 ? site.servizi : [newService()]
  );
  const [heroUrl, setHeroUrl] = useState(site.heroImmagineUrl ?? "");
  const [social, setSocial] = useState(site.social);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadFormRef = useRef<HTMLFormElement>(null);

  const [saveState, saveFormAction, savePending] = useActionState(
    saveAction,
    null
  );
  const [uploadState, uploadFormAction, uploadPending] = useActionState(
    uploadAction,
    null
  );

  useEffect(() => {
    if (uploadState?.url) setHeroUrl(uploadState.url);
  }, [uploadState?.url]);

  function updateService(id: string, patch: Partial<SiteService>) {
    setServizi((list) =>
      list.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <h3 className="text-sm font-semibold">
          {adminClientId ? "Editor sito (admin)" : "Contenuti principali"}
        </h3>
        {adminClientId && (
          <p className="mt-1 text-xs text-muted-foreground">
            Modifica template e grafiche per questo cliente. Le modifiche sono
            visibili solo dopo &quot;Salva e pubblica&quot;.
          </p>
        )}

        <div className="mt-4 space-y-2">
          <Label>Immagine hero</Label>
          <form ref={uploadFormRef} action={uploadFormAction}>
            {adminClientId && (
              <input type="hidden" name="clientId" value={adminClientId} />
            )}
            <input
              ref={fileRef}
              type="file"
              name="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={() => uploadFormRef.current?.requestSubmit()}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                disabled={uploadPending}
                onClick={() => fileRef.current?.click()}
              >
                <ImagePlus className="size-4" />
                {uploadPending ? "Caricamento..." : "Carica immagine"}
              </Button>
              {heroUrl && (
                <span className="text-xs text-muted-foreground">
                  Immagine impostata
                </span>
              )}
            </div>
          </form>
          {uploadState?.url && (
            <p className="text-xs text-emerald-500">
              Upload riuscito. Clicca &quot;Salva e pubblica&quot; per applicare.
            </p>
          )}
          {uploadState?.error && (
            <p className="text-xs text-destructive">{uploadState.error}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Oppure incolla un URL (es. Unsplash), poi &quot;Salva e pubblica&quot;.
          </p>
          <Input
            value={heroUrl}
            onChange={(e) => setHeroUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="rounded-xl"
          />
          {heroUrl && (
            <div className="relative mt-2 aspect-[21/9] max-w-md overflow-hidden rounded-xl border border-border/60">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroUrl}
                alt="Anteprima hero"
                className="size-full object-cover"
              />
            </div>
          )}
        </div>

        <form action={saveFormAction} className="mt-6 space-y-4">
          {adminClientId && (
            <input type="hidden" name="clientId" value={adminClientId} />
          )}
          <input type="hidden" name="siteSlug" value={site.siteSlug} />
          <input type="hidden" name="servizi" value={JSON.stringify(servizi)} />
          <input type="hidden" name="social" value={JSON.stringify(social)} />
          <input type="hidden" name="heroImmagineUrl" value={heroUrl} />

          <div className="space-y-2">
            <Label htmlFor="heroTitolo">Titolo hero</Label>
            <Input
              id="heroTitolo"
              name="heroTitolo"
              defaultValue={site.heroTitolo}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="heroSottotitolo">Sottotitolo</Label>
            <Textarea
              id="heroSottotitolo"
              name="heroSottotitolo"
              defaultValue={site.heroSottotitolo}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="aboutTesto">Chi siamo</Label>
            <Textarea
              id="aboutTesto"
              name="aboutTesto"
              defaultValue={site.aboutTesto}
              className="min-h-[120px] rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="knowledgeBase">Knowledge base AI</Label>
            <Textarea
              id="knowledgeBase"
              name="knowledgeBase"
              defaultValue={site.knowledgeBase}
              className="min-h-[100px] rounded-xl"
              placeholder="Informazioni extra per l'assistente AI: prezzi, policy, FAQ..."
            />
          </div>

          <h4 className="pt-2 text-sm font-semibold">Servizi</h4>
          {servizi.map((s) => (
            <div
              key={s.id}
              className="grid gap-3 rounded-xl border border-border/60 p-4 sm:grid-cols-2"
            >
              <Input
                value={s.nome}
                onChange={(e) => updateService(s.id, { nome: e.target.value })}
                placeholder="Nome servizio"
                className="rounded-xl"
              />
              <Input
                value={s.prezzo}
                onChange={(e) =>
                  updateService(s.id, { prezzo: e.target.value })
                }
                placeholder="Prezzo (es. da €200)"
                className="rounded-xl"
              />
              <Textarea
                value={s.descrizione}
                onChange={(e) =>
                  updateService(s.id, { descrizione: e.target.value })
                }
                placeholder="Descrizione"
                className="rounded-xl sm:col-span-2"
              />
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-destructive sm:col-span-2"
                onClick={() =>
                  setServizi((list) => list.filter((x) => x.id !== s.id))
                }
              >
                <Trash2 className="size-3.5" />
                Rimuovi
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl"
            onClick={() => setServizi((l) => [...l, newService()])}
          >
            <Plus className="size-4" />
            Aggiungi servizio
          </Button>

          <h4 className="pt-2 text-sm font-semibold">Contatti</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={site.email ?? ""}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telefono">Telefono</Label>
              <Input
                id="telefono"
                name="telefono"
                defaultValue={site.telefono ?? ""}
                className="rounded-xl"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="indirizzo">Indirizzo</Label>
            <Input
              id="indirizzo"
              name="indirizzo"
              defaultValue={site.indirizzo ?? ""}
              className="rounded-xl"
            />
          </div>

          <h4 className="pt-2 text-sm font-semibold">Social</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["instagram", "Instagram"],
                ["facebook", "Facebook"],
                ["linkedin", "LinkedIn"],
                ["tiktok", "TikTok"],
                ["whatsapp", "WhatsApp"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-2">
                <Label>{label}</Label>
                <Input
                  value={social[key] ?? ""}
                  onChange={(e) =>
                    setSocial((s) => ({ ...s, [key]: e.target.value }))
                  }
                  placeholder={`URL ${label}`}
                  className="rounded-xl"
                />
              </div>
            ))}
          </div>

          <Button type="submit" className="gesta-glow rounded-xl" disabled={savePending}>
            {savePending ? "Salvataggio..." : "Salva e pubblica"}
          </Button>
          {saveState?.error && (
            <p className="text-sm text-destructive">{saveState.error}</p>
          )}
          {!saveState?.error && saveState === null && savePending === false && (
            <p className="text-xs text-muted-foreground">
              Le modifiche saranno visibili sul sito pubblico dopo il salvataggio.
            </p>
          )}
        </form>
      </Panel>
    </div>
  );
}
