"use client";

import { useActionState, useState } from "react";
import { Pencil, Plus, Receipt, Trash2, X } from "lucide-react";
import {
  createClientInvoiceAction,
  deleteClientInvoiceAction,
  updateClientInvoiceAction,
} from "@/app/dashboard/module-actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INVOICE_STATI } from "@/lib/data/module-constants";
import type { ModuleComponentProps } from "@/lib/modules/registry";

type Invoice = {
  id: string;
  numero: string;
  importo: number;
  stato: string;
  data_fattura: string;
};

const statoLabel: Record<string, string> = {
  bozza: "Bozza",
  inviata: "Inviata",
  pagata: "Pagata",
  paid: "Pagata",
  scaduta: "Scaduta",
};

function toInvoice(row: Record<string, unknown>): Invoice {
  return {
    id: String(row.id),
    numero: String(row.numero),
    importo: Number(row.importo),
    stato: String(row.stato),
    data_fattura: String(row.data_fattura),
  };
}

function InvoiceForm({ invoice, prefix = "" }: { invoice?: Invoice; prefix?: string }) {
  const id = (n: string) => (prefix ? `${prefix}-${n}` : n);
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("numero")}>Numero *</Label>
          <Input id={id("numero")} name="numero" required defaultValue={invoice?.numero} className="rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("importo")}>Importo (€) *</Label>
          <Input id={id("importo")} name="importo" type="number" step="0.01" min={0} required defaultValue={invoice?.importo ?? 0} className="rounded-xl" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("stato")}>Stato</Label>
          <select id={id("stato")} name="stato" defaultValue={invoice?.stato === "paid" ? "pagata" : invoice?.stato ?? "bozza"}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm">
            {INVOICE_STATI.map((s) => <option key={s} value={s}>{statoLabel[s]}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("data_fattura")}>Data</Label>
          <Input id={id("data_fattura")} name="data_fattura" type="date" defaultValue={invoice?.data_fattura} className="rounded-xl" />
        </div>
      </div>
    </>
  );
}

export default function InvoicesModule({ clientName, clientInvoices: raw = [] }: ModuleComponentProps) {
  const [showForm, setShowForm] = useState(false);
  const [createState, createAction, createPending] = useActionState(createClientInvoiceAction, null);
  const invoices = raw.map((r) => toInvoice(r as Record<string, unknown>));
  const total = invoices.filter((i) => i.stato === "pagata" || i.stato === "paid").reduce((s, i) => s + i.importo, 0);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <ModuleHeader title="Fatture" description={`Fatturazione di ${clientName}. Incassato: €${total.toFixed(2)}.`} />
        <Button type="button" className="gesta-glow rounded-xl" onClick={() => setShowForm((v) => !v)}>
          {showForm ? <><X className="size-4" /> Chiudi</> : <><Plus className="size-4" /> Nuova fattura</>}
        </Button>
      </div>

      {showForm && (
        <Panel className="mb-6 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Receipt className="size-4" /> Nuova fattura</h3>
          <form action={createAction} className="mt-4 space-y-3">
            <InvoiceForm />
            <Button type="submit" className="rounded-xl" disabled={createPending}>{createPending ? "Salvataggio..." : "Crea"}</Button>
            {createState?.error && <p className="text-sm text-destructive">{createState.error}</p>}
          </form>
        </Panel>
      )}

      {invoices.length === 0 ? (
        <Panel className="border-dashed p-8 text-center text-sm text-muted-foreground">Nessuna fattura.</Panel>
      ) : (
        <ul className="space-y-3">
          {invoices.map((inv) => <InvoiceCard key={inv.id} invoice={inv} />)}
        </ul>
      )}
    </div>
  );
}

function InvoiceCard({ invoice: inv }: { invoice: Invoice }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(updateClientInvoiceAction, null);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteClientInvoiceAction, null);

  if (editing) {
    return (
      <Panel className="p-4">
        <form action={editAction} className="space-y-3">
          <input type="hidden" name="invoiceId" value={inv.id} />
          <InvoiceForm invoice={inv} prefix={`e-${inv.id}`} />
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
          <p className="font-medium">{inv.numero}</p>
          <p className="text-sm text-muted-foreground">€{inv.importo.toFixed(2)} · {inv.data_fattura}</p>
          <p className="mt-1 text-xs">{statoLabel[inv.stato] ?? inv.stato}</p>
        </div>
        <div className="flex gap-1">
          <Button type="button" size="icon" variant="ghost" className="size-7" onClick={() => setEditing(true)}><Pencil className="size-3.5" /></Button>
          <form action={deleteAction}>
            <input type="hidden" name="invoiceId" value={inv.id} />
            <Button type="submit" size="icon" variant="ghost" className="size-7 text-destructive" disabled={deletePending}
              onClick={(e) => { if (!confirm("Eliminare fattura?")) e.preventDefault(); }}><Trash2 className="size-3.5" /></Button>
          </form>
        </div>
      </div>
      {deleteState?.error && <p className="text-xs text-destructive">{deleteState.error}</p>}
    </Panel>
  );
}
