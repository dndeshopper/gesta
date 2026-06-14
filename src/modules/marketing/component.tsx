"use client";

import { useActionState, useState } from "react";
import { Megaphone, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createMarketingCampaignAction,
  deleteMarketingCampaignAction,
  updateMarketingCampaignAction,
} from "@/app/dashboard/module-actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CAMPAIGN_CANALI, CAMPAIGN_STATI } from "@/lib/data/module-constants";
import type { ModuleComponentProps } from "@/lib/modules/registry";

type Campaign = {
  id: string;
  nome: string;
  canale: string;
  stato: string;
  messaggio: string | null;
};

const statoLabel: Record<string, string> = { bozza: "Bozza", attiva: "Attiva", completata: "Completata" };

function toCampaign(row: Record<string, unknown>): Campaign {
  return {
    id: String(row.id),
    nome: String(row.nome),
    canale: String(row.canale),
    stato: String(row.stato),
    messaggio: row.messaggio != null ? String(row.messaggio) : null,
  };
}

function CampaignForm({ campaign, prefix = "" }: { campaign?: Campaign; prefix?: string }) {
  const id = (n: string) => (prefix ? `${prefix}-${n}` : n);
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={id("nome")}>Nome campagna *</Label>
        <Input id={id("nome")} name="nome" required defaultValue={campaign?.nome} className="rounded-xl" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("canale")}>Canale</Label>
          <select id={id("canale")} name="canale" defaultValue={campaign?.canale ?? "email"}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm">
            {CAMPAIGN_CANALI.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("stato")}>Stato</Label>
          <select id={id("stato")} name="stato" defaultValue={campaign?.stato ?? "bozza"}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm">
            {CAMPAIGN_STATI.map((s) => <option key={s} value={s}>{statoLabel[s]}</option>)}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("messaggio")}>Messaggio</Label>
        <Textarea id={id("messaggio")} name="messaggio" defaultValue={campaign?.messaggio ?? ""} className="rounded-xl" />
      </div>
    </>
  );
}

export default function MarketingModule({ clientName, marketingCampaigns: raw = [] }: ModuleComponentProps) {
  const [showForm, setShowForm] = useState(false);
  const [createState, createAction, createPending] = useActionState(createMarketingCampaignAction, null);
  const campaigns = raw.map((r) => toCampaign(r as Record<string, unknown>));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <ModuleHeader title="Marketing" description={`Campagne e comunicazioni di ${clientName}.`} />
        <Button type="button" className="gesta-glow rounded-xl" onClick={() => setShowForm((v) => !v)}>
          {showForm ? <><X className="size-4" /> Chiudi</> : <><Plus className="size-4" /> Nuova campagna</>}
        </Button>
      </div>

      {showForm && (
        <Panel className="mb-6 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Megaphone className="size-4" /> Nuova campagna</h3>
          <form action={createAction} className="mt-4 space-y-3">
            <CampaignForm />
            <Button type="submit" className="rounded-xl" disabled={createPending}>{createPending ? "Salvataggio..." : "Crea"}</Button>
            {createState?.error && <p className="text-sm text-destructive">{createState.error}</p>}
          </form>
        </Panel>
      )}

      {campaigns.length === 0 ? (
        <Panel className="border-dashed p-8 text-center text-sm text-muted-foreground">Nessuna campagna.</Panel>
      ) : (
        <ul className="space-y-3">
          {campaigns.map((c) => <CampaignCard key={c.id} campaign={c} />)}
        </ul>
      )}
    </div>
  );
}

function CampaignCard({ campaign: c }: { campaign: Campaign }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(updateMarketingCampaignAction, null);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteMarketingCampaignAction, null);

  if (editing) {
    return (
      <Panel className="p-4">
        <form action={editAction} className="space-y-3">
          <input type="hidden" name="campaignId" value={c.id} />
          <CampaignForm campaign={c} prefix={`e-${c.id}`} />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={editPending}>Salva</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Annulla</Button>
          </div>
          {editState?.error && <p className="text-xs text-destructive">{editState.error}</p>}
        </form>
      </Panel>
    );
  }

  return (
    <Panel hover className="p-4">
      <div className="flex justify-between gap-2">
        <div>
          <p className="font-medium">{c.nome}</p>
          <p className="text-xs text-muted-foreground">{c.canale} · {statoLabel[c.stato] ?? c.stato}</p>
          {c.messaggio && <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{c.messaggio}</p>}
        </div>
        <div className="flex gap-1">
          <Button type="button" size="icon" variant="ghost" className="size-7" onClick={() => setEditing(true)}><Pencil className="size-3.5" /></Button>
          <form action={deleteAction}>
            <input type="hidden" name="campaignId" value={c.id} />
            <Button type="submit" size="icon" variant="ghost" className="size-7 text-destructive" disabled={deletePending}
              onClick={(e) => { if (!confirm("Eliminare campagna?")) e.preventDefault(); }}><Trash2 className="size-3.5" /></Button>
          </form>
        </div>
      </div>
      {deleteState?.error && <p className="text-xs text-destructive">{deleteState.error}</p>}
    </Panel>
  );
}
