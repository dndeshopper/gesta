"use client";

import { useActionState } from "react";
import { adminCreateClientAction } from "@/app/admin/create-client-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel } from "@/components/dashboard/panel";
import { SITE_TEMPLATE_CATALOG } from "@/site-templates/registry";

export function CreateClientForm() {
  const [state, action, pending] = useActionState(adminCreateClientAction, null);

  return (
    <Panel className="p-6">
      <h2 className="font-semibold">Nuovo cliente (prova 30 giorni)</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Crea account, sito vetrina precompilato e 4 moduli attivi. Poi
        impersonifica per personalizzare prima della consegna.
      </p>

      {state?.success && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
          <p className="font-medium text-primary">Cliente creato</p>
          <ul className="mt-2 space-y-1 font-mono text-xs text-muted-foreground">
            <li>Attività: {state.nomeAttivita}</li>
            <li>Email: {state.email}</li>
            <li>Password: {state.tempPassword}</li>
            <li>Sito: {state.siteUrl}</li>
            <li>Codice: {state.codiceCliente}</li>
          </ul>
          {state.emailSent === false && (
            <p className="mt-2 text-xs text-amber-500">
              Email non inviata: configura SMTP_PASS in .env.local
            </p>
          )}
        </div>
      )}

      {state?.error && (
        <p className="mt-4 text-sm text-destructive">{state.error}</p>
      )}

      <form action={action} className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="cc-nome">Nome *</Label>
          <Input id="cc-nome" name="nome" required className="rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cc-cognome">Cognome *</Label>
          <Input id="cc-cognome" name="cognome" required className="rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cc-email">Email *</Label>
          <Input
            id="cc-email"
            name="email"
            type="email"
            required
            className="rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cc-telefono">Telefono</Label>
          <Input id="cc-telefono" name="telefono" className="rounded-xl" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="cc-attivita">Nome attività *</Label>
          <Input
            id="cc-attivita"
            name="nomeAttivita"
            required
            placeholder="Studio Rossi Interior Design"
            className="rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cc-template">Contenuti iniziali</Label>
          <select
            id="cc-template"
            name="sectorTemplate"
            defaultValue="interior-designer"
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="interior-designer">Interior Designer (testi)</option>
            <option value="generic">Generico (testi)</option>
          </select>
          <p className="text-xs text-muted-foreground">
            Precompila testi, servizi e knowledge base.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="cc-site-template">Template grafico</Label>
          <select
            id="cc-site-template"
            name="siteTemplate"
            defaultValue="interior-designer"
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            {SITE_TEMPLATE_CATALOG.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Layout e grafica del sito pubblico.
          </p>
        </div>
        <div className="flex items-center gap-2 sm:col-span-2">
          <input
            type="checkbox"
            id="cc-email-send"
            name="sendWelcomeEmail"
            defaultChecked
            className="size-4 rounded border-input"
          />
          <Label htmlFor="cc-email-send" className="font-normal">
            Invia email di benvenuto con credenziali
          </Label>
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" className="rounded-xl" disabled={pending}>
            {pending ? "Creazione..." : "Crea cliente in prova"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
