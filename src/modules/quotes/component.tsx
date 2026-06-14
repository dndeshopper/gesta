"use client";

import { useActionState, useState } from "react";
import { FileText, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createQuoteAction,
  deleteQuoteAction,
  updateQuoteAction,
} from "@/app/dashboard/module-actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { QUOTE_STATI } from "@/lib/data/module-constants";
import type { ModuleComponentProps } from "@/lib/modules/registry";

type Quote = {
  id: string;
  titolo: string;
  cliente_nome: string | null;
  importo: number;
  stato: string;
  scadenza: string | null;
  note: string | null;
};

const statoLabel: Record<string, string> = {
  bozza: "Bozza",
  inviato: "Inviato",
  accettato: "Accettato",
  rifiutato: "Rifiutato",
};

function toQuote(row: Record<string, unknown>): Quote {
  return {
    id: String(row.id),
    titolo: String(row.titolo),
    cliente_nome: row.cliente_nome != null ? String(row.cliente_nome) : null,
    importo: Number(row.importo),
    stato: String(row.stato),
    scadenza: row.scadenza != null ? String(row.scadenza) : null,
    note: row.note != null ? String(row.note) : null,
  };
}

function QuoteForm({ quote, prefix = "" }: { quote?: Quote; prefix?: string }) {
  const id = (n: string) => (prefix ? `${prefix}-${n}` : n);
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={id("titolo")}>Titolo *</Label>
        <Input id={id("titolo")} name="titolo" required defaultValue={quote?.titolo} className="rounded-xl" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("cliente_nome")}>Cliente</Label>
          <Input id={id("cliente_nome")} name="cliente_nome" defaultValue={quote?.cliente_nome ?? ""} className="rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("importo")}>Importo (€)</Label>
          <Input id={id("importo")} name="importo" type="number" step="0.01" min={0} defaultValue={quote?.importo ?? 0} className="rounded-xl" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("stato")}>Stato</Label>
          <select id={id("stato")} name="stato" defaultValue={quote?.stato ?? "bozza"}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm">
            {QUOTE_STATI.map((s) => <option key={s} value={s}>{statoLabel[s]}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("scadenza")}>Scadenza</Label>
          <Input id={id("scadenza")} name="scadenza" type="date" defaultValue={quote?.scadenza ?? ""} className="rounded-xl" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("note")}>Note</Label>
        <Textarea id={id("note")} name="note" defaultValue={quote?.note ?? ""} className="rounded-xl" />
      </div>
    </>
  );
}

export default function QuotesModule({ clientName, quotes: raw = [] }: ModuleComponentProps) {
  const [showForm, setShowForm] = useState(false);
  const [createState, createAction, createPending] = useActionState(createQuoteAction, null);
  const quotes = raw.map((r) => toQuote(r as Record<string, unknown>));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <ModuleHeader title="Preventivi" description={`Preventivi e offerte di ${clientName}.`} />
        <Button type="button" className="gesta-glow rounded-xl" onClick={() => setShowForm((v) => !v)}>
          {showForm ? <><X className="size-4" /> Chiudi</> : <><Plus className="size-4" /> Nuovo preventivo</>}
        </Button>
      </div>

      {showForm && (
        <Panel className="mb-6 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><FileText className="size-4" /> Nuovo preventivo</h3>
          <form action={createAction} className="mt-4 space-y-3">
            <QuoteForm />
            <Button type="submit" className="rounded-xl" disabled={createPending}>{createPending ? "Salvataggio..." : "Crea"}</Button>
            {createState?.error && <p className="text-sm text-destructive">{createState.error}</p>}
          </form>
        </Panel>
      )}

      {quotes.length === 0 ? (
        <Panel className="border-dashed p-8 text-center text-sm text-muted-foreground">Nessun preventivo.</Panel>
      ) : (
        <ul className="space-y-3">
          {quotes.map((q) => <QuoteCard key={q.id} quote={q} />)}
        </ul>
      )}
    </div>
  );
}

function QuoteCard({ quote: q }: { quote: Quote }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(updateQuoteAction, null);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteQuoteAction, null);

  if (editing) {
    return (
      <Panel className="p-4">
        <form action={editAction} className="space-y-3">
          <input type="hidden" name="quoteId" value={q.id} />
          <QuoteForm quote={q} prefix={`e-${q.id}`} />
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
          <p className="font-medium">{q.titolo}</p>
          <p className="text-sm text-muted-foreground">{q.cliente_nome ?? "—"} · €{q.importo.toFixed(2)}</p>
          <p className="mt-1 text-xs"><span className="rounded-full bg-primary/15 px-2 py-0.5">{statoLabel[q.stato] ?? q.stato}</span></p>
        </div>
        <div className="flex gap-1">
          <Button type="button" size="icon" variant="ghost" className="size-7" onClick={() => setEditing(true)}><Pencil className="size-3.5" /></Button>
          <form action={deleteAction}>
            <input type="hidden" name="quoteId" value={q.id} />
            <Button type="submit" size="icon" variant="ghost" className="size-7 text-destructive" disabled={deletePending}
              onClick={(e) => { if (!confirm("Eliminare preventivo?")) e.preventDefault(); }}><Trash2 className="size-3.5" /></Button>
          </form>
        </div>
      </div>
      {deleteState?.error && <p className="text-xs text-destructive">{deleteState.error}</p>}
    </Panel>
  );
}
