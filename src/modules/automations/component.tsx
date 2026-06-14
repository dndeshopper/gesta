"use client";

import { useActionState, useState } from "react";
import { Pencil, Plus, Trash2, X, Zap } from "lucide-react";
import {
  createAutomationAction,
  deleteAutomationAction,
  toggleAutomationAction,
  updateAutomationAction,
} from "@/app/dashboard/module-actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ModuleComponentProps } from "@/lib/modules/registry";

type Automation = {
  id: string;
  nome: string;
  descrizione: string | null;
  attiva: boolean;
};

function toAutomation(row: Record<string, unknown>): Automation {
  return {
    id: String(row.id),
    nome: String(row.nome),
    descrizione: row.descrizione != null ? String(row.descrizione) : null,
    attiva: Boolean(row.attiva),
  };
}

function AutomationForm({
  automation,
  prefix = "",
}: {
  automation?: Automation;
  prefix?: string;
}) {
  const id = (n: string) => (prefix ? `${prefix}-${n}` : n);
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={id("nome")}>Nome *</Label>
        <Input
          id={id("nome")}
          name="nome"
          required
          defaultValue={automation?.nome}
          className="rounded-xl"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("descrizione")}>Descrizione</Label>
        <Textarea
          id={id("descrizione")}
          name="descrizione"
          defaultValue={automation?.descrizione ?? ""}
          className="min-h-[80px] rounded-xl"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="attiva"
          defaultChecked={automation?.attiva ?? false}
          className="rounded"
        />
        Attiva subito
      </label>
    </>
  );
}

function AutomationCard({ automation }: { automation: Automation }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(
    updateAutomationAction,
    null
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteAutomationAction,
    null
  );
  const [, toggleAction, togglePending] = useActionState(
    toggleAutomationAction,
    null
  );

  if (editing) {
    return (
      <Panel className="p-4">
        <form action={editAction} className="space-y-3">
          <input type="hidden" name="automationId" value={automation.id} />
          <AutomationForm automation={automation} prefix={`e-${automation.id}`} />
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="rounded-xl" disabled={editPending}>
              {editPending ? "Salvataggio..." : "Salva"}
            </Button>
            <Button type="button" size="sm" variant="ghost" className="rounded-xl" onClick={() => setEditing(false)}>
              Annulla
            </Button>
          </div>
          {editState?.error && <p className="text-xs text-destructive">{editState.error}</p>}
        </form>
      </Panel>
    );
  }

  return (
    <Panel hover className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium">{automation.nome}</p>
          {automation.descrizione && (
            <p className="mt-1 text-xs text-muted-foreground">{automation.descrizione}</p>
          )}
        </div>
        <div className="flex gap-1">
          <Button type="button" size="icon" variant="ghost" className="size-7 rounded-lg" onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" />
          </Button>
          <form action={deleteAction}>
            <input type="hidden" name="automationId" value={automation.id} />
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              className="size-7 rounded-lg text-destructive"
              disabled={deletePending}
              onClick={(e) => {
                if (!confirm(`Eliminare "${automation.nome}"?`)) e.preventDefault();
              }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </form>
        </div>
      </div>
      <form action={toggleAction} className="mt-3">
        <input type="hidden" name="automationId" value={automation.id} />
        <input type="hidden" name="attiva" value={String(!automation.attiva)} />
        <Button type="submit" size="sm" variant="outline" className="rounded-xl" disabled={togglePending}>
          {automation.attiva ? "Disattiva" : "Attiva"}
        </Button>
      </form>
      {deleteState?.error && <p className="mt-2 text-xs text-destructive">{deleteState.error}</p>}
    </Panel>
  );
}

export default function AutomationsModule({
  clientName,
  automations: raw = [],
  slug,
}: ModuleComponentProps) {
  const [showForm, setShowForm] = useState(false);
  const [createState, createAction, createPending] = useActionState(
    createAutomationAction,
    null
  );
  const automations = raw.map((r) => toAutomation(r as Record<string, unknown>));
  const title = slug === "whatsapp" ? "WhatsApp" : "Automazioni";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <ModuleHeader
          title={title}
          description={
            slug === "whatsapp"
              ? `Automazioni e workflow WhatsApp di ${clientName}.`
              : `Workflow e automazioni di ${clientName}.`
          }
        />
        <Button type="button" className="gesta-glow rounded-xl" onClick={() => setShowForm((v) => !v)}>
          {showForm ? <><X className="size-4" /> Chiudi</> : <><Plus className="size-4" /> Nuova automazione</>}
        </Button>
      </div>

      {slug === "whatsapp" && (
        <Panel className="mb-6 p-5">
          <p className="text-sm text-muted-foreground">
            Le conversazioni WhatsApp in tempo reale richiedono il collegamento API Business.
            Nel frattempo puoi creare e gestire le automazioni qui sotto.
          </p>
        </Panel>
      )}

      {showForm && (
        <Panel className="mb-6 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Zap className="size-4 text-primary" />
            Nuova automazione
          </h3>
          <form action={createAction} className="mt-4 space-y-3">
            <AutomationForm />
            <Button type="submit" className="rounded-xl" disabled={createPending}>
              {createPending ? "Salvataggio..." : "Crea automazione"}
            </Button>
            {createState?.error && <p className="text-sm text-destructive">{createState.error}</p>}
          </form>
        </Panel>
      )}

      {automations.length === 0 ? (
        <Panel className="border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">Nessuna automazione. Creane una per iniziare.</p>
        </Panel>
      ) : (
        <ul className="space-y-3">
          {automations.map((a) => (
            <li key={a.id}><AutomationCard automation={a} /></li>
          ))}
        </ul>
      )}
    </div>
  );
}
