"use client";

import { useActionState, useState } from "react";
import { LifeBuoy, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createSupportTicketAction,
  deleteSupportTicketAction,
  updateSupportTicketAction,
} from "@/app/dashboard/module-actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TICKET_PRIORITA, TICKET_STATI } from "@/lib/data/module-constants";
import type { ModuleComponentProps } from "@/lib/modules/registry";

type Ticket = {
  id: string;
  titolo: string;
  messaggio: string | null;
  stato: string;
  priorita: string;
};

const statoLabel: Record<string, string> = {
  aperto: "Aperto",
  in_lavorazione: "In lavorazione",
  chiuso: "Chiuso",
};

function toTicket(row: Record<string, unknown>): Ticket {
  return {
    id: String(row.id),
    titolo: String(row.titolo),
    messaggio: row.messaggio != null ? String(row.messaggio) : null,
    stato: String(row.stato),
    priorita: String(row.priorita),
  };
}

function TicketForm({ ticket, prefix = "" }: { ticket?: Ticket; prefix?: string }) {
  const id = (n: string) => (prefix ? `${prefix}-${n}` : n);
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={id("titolo")}>Titolo *</Label>
        <Input id={id("titolo")} name="titolo" required defaultValue={ticket?.titolo} className="rounded-xl" />
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("messaggio")}>Messaggio</Label>
        <Textarea id={id("messaggio")} name="messaggio" defaultValue={ticket?.messaggio ?? ""} className="rounded-xl" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("stato")}>Stato</Label>
          <select id={id("stato")} name="stato" defaultValue={ticket?.stato ?? "aperto"}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm">
            {TICKET_STATI.map((s) => <option key={s} value={s}>{statoLabel[s]}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("priorita")}>Priorità</Label>
          <select id={id("priorita")} name="priorita" defaultValue={ticket?.priorita ?? "normale"}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm">
            {TICKET_PRIORITA.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>
    </>
  );
}

export default function SupportTicketsModule({ clientName, supportTickets: raw = [] }: ModuleComponentProps) {
  const [showForm, setShowForm] = useState(false);
  const [createState, createAction, createPending] = useActionState(createSupportTicketAction, null);
  const tickets = raw.map((r) => toTicket(r as Record<string, unknown>));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <ModuleHeader title="Ticket Supporto" description={`Richieste di assistenza per ${clientName}.`} />
        <Button type="button" className="gesta-glow rounded-xl" onClick={() => setShowForm((v) => !v)}>
          {showForm ? <><X className="size-4" /> Chiudi</> : <><Plus className="size-4" /> Nuovo ticket</>}
        </Button>
      </div>

      {showForm && (
        <Panel className="mb-6 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><LifeBuoy className="size-4" /> Nuovo ticket</h3>
          <form action={createAction} className="mt-4 space-y-3">
            <TicketForm />
            <Button type="submit" className="rounded-xl" disabled={createPending}>{createPending ? "Salvataggio..." : "Apri ticket"}</Button>
            {createState?.error && <p className="text-sm text-destructive">{createState.error}</p>}
          </form>
        </Panel>
      )}

      {tickets.length === 0 ? (
        <Panel className="border-dashed p-8 text-center text-sm text-muted-foreground">Nessun ticket aperto.</Panel>
      ) : (
        <ul className="space-y-3">
          {tickets.map((t) => <TicketCard key={t.id} ticket={t} />)}
        </ul>
      )}
    </div>
  );
}

function TicketCard({ ticket: t }: { ticket: Ticket }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(updateSupportTicketAction, null);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteSupportTicketAction, null);

  if (editing) {
    return (
      <Panel className="p-4">
        <form action={editAction} className="space-y-3">
          <input type="hidden" name="ticketId" value={t.id} />
          <TicketForm ticket={t} prefix={`e-${t.id}`} />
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
          <p className="font-medium">{t.titolo}</p>
          {t.messaggio && <p className="mt-1 text-sm text-muted-foreground">{t.messaggio}</p>}
          <p className="mt-2 text-xs">{statoLabel[t.stato] ?? t.stato} · {t.priorita}</p>
        </div>
        <div className="flex gap-1">
          <Button type="button" size="icon" variant="ghost" className="size-7" onClick={() => setEditing(true)}><Pencil className="size-3.5" /></Button>
          <form action={deleteAction}>
            <input type="hidden" name="ticketId" value={t.id} />
            <Button type="submit" size="icon" variant="ghost" className="size-7 text-destructive" disabled={deletePending}
              onClick={(e) => { if (!confirm("Eliminare ticket?")) e.preventDefault(); }}><Trash2 className="size-3.5" /></Button>
          </form>
        </div>
      </div>
      {deleteState?.error && <p className="text-xs text-destructive">{deleteState.error}</p>}
    </Panel>
  );
}
