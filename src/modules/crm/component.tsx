"use client";

import { useActionState, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { LeadContactPanel } from "@/components/crm/lead-contact-panel";
import {
  createLeadAction,
  deleteLeadAction,
  updateLeadAction,
  updateLeadStatoAction,
} from "@/app/dashboard/actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ModuleComponentProps } from "@/lib/modules/registry";
import { LEAD_STATI, type LeadStato } from "@/lib/data/lead-constants";
import { cn } from "@/lib/utils";

const statoLabels: Record<LeadStato, string> = {
  nuovo: "Nuovi Lead",
  contattato: "Contattati",
  trattativa: "In Trattativa",
  cliente: "Clienti",
};

const statoAccent: Record<LeadStato, string> = {
  nuovo: "bg-sky-500/15 text-sky-400",
  contattato: "bg-amber-500/15 text-amber-400",
  trattativa: "bg-violet-500/15 text-violet-400",
  cliente: "bg-emerald-500/15 text-emerald-400",
};

type Lead = {
  id: string;
  nome: string;
  email: string | null;
  telefono: string | null;
  fonte: string | null;
  stato: LeadStato;
  note: string | null;
};

function toLead(row: Record<string, unknown>): Lead {
  const stato = String(row.stato ?? "nuovo");
  return {
    id: String(row.id),
    nome: String(row.nome),
    email: row.email != null ? String(row.email) : null,
    telefono: row.telefono != null ? String(row.telefono) : null,
    fonte: row.fonte != null ? String(row.fonte) : null,
    stato: LEAD_STATI.includes(stato as LeadStato)
      ? (stato as LeadStato)
      : "nuovo",
    note: row.note != null ? String(row.note) : null,
  };
}

function LeadFormFields({
  lead,
  prefix = "",
}: {
  lead?: Lead;
  prefix?: string;
}) {
  const id = (name: string) => (prefix ? `${prefix}-${name}` : name);
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={id("nome")}>Nome *</Label>
        <Input
          id={id("nome")}
          name="nome"
          required
          defaultValue={lead?.nome}
          placeholder="Mario Rossi"
          className="rounded-xl"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("email")}>Email</Label>
          <Input
            id={id("email")}
            name="email"
            type="email"
            defaultValue={lead?.email ?? ""}
            placeholder="mario@email.it"
            className="rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("telefono")}>Telefono</Label>
          <Input
            id={id("telefono")}
            name="telefono"
            defaultValue={lead?.telefono ?? ""}
            placeholder="+39 333 1234567"
            className="rounded-xl"
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("fonte")}>Fonte</Label>
          <Input
            id={id("fonte")}
            name="fonte"
            defaultValue={lead?.fonte ?? ""}
            placeholder="Sito web, passaparola..."
            className="rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("stato")}>Stato</Label>
          <select
            id={id("stato")}
            name="stato"
            defaultValue={lead?.stato ?? "nuovo"}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            {LEAD_STATI.map((s) => (
              <option key={s} value={s}>
                {statoLabels[s]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("note")}>Note</Label>
        <Textarea
          id={id("note")}
          name="note"
          defaultValue={lead?.note ?? ""}
          placeholder="Note interne, follow-up, dettagli..."
          className="min-h-[80px] rounded-xl"
        />
      </div>
    </>
  );
}

function LeadCard({ lead }: { lead: Lead }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(
    updateLeadAction,
    null
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteLeadAction,
    null
  );
  const [, statoAction, statoPending] = useActionState(
    updateLeadStatoAction,
    null
  );

  if (editing) {
    return (
      <Panel className="p-4">
        <form action={editAction} className="space-y-3">
          <input type="hidden" name="leadId" value={lead.id} />
          <LeadFormFields lead={lead} prefix={`edit-${lead.id}`} />
          <div className="flex gap-2">
            <Button
              type="submit"
              size="sm"
              className="rounded-xl"
              disabled={editPending}
            >
              {editPending ? "Salvataggio..." : "Salva"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-xl"
              onClick={() => setEditing(false)}
            >
              Annulla
            </Button>
          </div>
          {editState?.error && (
            <p className="text-xs text-destructive">{editState.error}</p>
          )}
        </form>
      </Panel>
    );
  }

  return (
    <Panel hover className="p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium">{lead.nome}</p>
        <div className="flex shrink-0 gap-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7 rounded-lg"
            onClick={() => setEditing(true)}
            aria-label="Modifica lead"
          >
            <Pencil className="size-3.5" />
          </Button>
          <form action={deleteAction}>
            <input type="hidden" name="leadId" value={lead.id} />
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              className="size-7 rounded-lg text-destructive hover:text-destructive"
              disabled={deletePending}
              aria-label="Elimina lead"
              onClick={(e) => {
                if (!confirm(`Eliminare il lead "${lead.nome}"?`)) {
                  e.preventDefault();
                }
              }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </form>
        </div>
      </div>

      <p className="mt-1 text-xs text-muted-foreground">
        {lead.fonte || "—"}
      </p>
      {(lead.email || lead.telefono) && (
        <p className="mt-2 text-xs text-primary/80">
          {[lead.email, lead.telefono].filter(Boolean).join(" · ")}
        </p>
      )}
      <LeadContactPanel lead={lead} />
      {lead.note && (
        <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">
          {lead.note}
        </p>
      )}

      <form action={statoAction} className="mt-3">
        <input type="hidden" name="leadId" value={lead.id} />
        <select
          name="stato"
          defaultValue={lead.stato}
          disabled={statoPending}
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          className="w-full rounded-lg border border-border/60 bg-secondary/40 px-2 py-1.5 text-xs outline-none focus-visible:border-primary/40"
        >
          {LEAD_STATI.map((s) => (
            <option key={s} value={s}>
              {statoLabels[s]}
            </option>
          ))}
        </select>
      </form>

      {deleteState?.error && (
        <p className="mt-2 text-xs text-destructive">{deleteState.error}</p>
      )}
    </Panel>
  );
}

export default function CrmModule({
  clientName,
  leads: rawLeads = [],
  slug,
}: ModuleComponentProps) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStato, setFilterStato] = useState<LeadStato | "">("");
  const [filterFonte, setFilterFonte] = useState("");
  const [createState, createAction, createPending] = useActionState(
    createLeadAction,
    null
  );

  const leads = rawLeads.map((row) => toLead(row as Record<string, unknown>));
  const title = slug === "leads" ? "Lead Management" : "CRM";

  const fonti = useMemo(
    () =>
      [...new Set(leads.map((l) => l.fonte).filter(Boolean))] as string[],
    [leads]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (filterStato && lead.stato !== filterStato) return false;
      if (filterFonte && lead.fonte !== filterFonte) return false;
      if (!q) return true;
      const hay = [
        lead.nome,
        lead.email,
        lead.telefono,
        lead.fonte,
        lead.note,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [leads, search, filterStato, filterFonte]);

  const byStato = new Map<LeadStato, Lead[]>();
  for (const stato of LEAD_STATI) byStato.set(stato, []);
  for (const lead of filtered) {
    byStato.get(lead.stato)?.push(lead);
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <ModuleHeader
          title={title}
          description={`Pipeline di vendita di ${clientName}. Aggiungi lead, spostali tra le fasi e aggiorna i contatti.`}
        />
        <Button
          type="button"
          className="gesta-glow shrink-0 rounded-xl"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? (
            <>
              <X className="size-4" />
              Chiudi
            </>
          ) : (
            <>
              <Plus className="size-4" />
              Nuovo lead
            </>
          )}
        </Button>
      </div>

      <Panel className="mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cerca nome, email, telefono, note..."
              className="rounded-xl pl-9"
            />
          </div>
          <select
            value={filterStato}
            onChange={(e) =>
              setFilterStato(e.target.value as LeadStato | "")
            }
            className="h-10 rounded-xl border border-input bg-secondary/50 px-3 text-sm"
          >
            <option value="">Tutti gli stati</option>
            {LEAD_STATI.map((s) => (
              <option key={s} value={s}>
                {statoLabels[s]}
              </option>
            ))}
          </select>
          <select
            value={filterFonte}
            onChange={(e) => setFilterFonte(e.target.value)}
            className="h-10 rounded-xl border border-input bg-secondary/50 px-3 text-sm"
          >
            <option value="">Tutte le fonti</option>
            {fonti.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {filtered.length} di {leads.length} lead
        </p>
      </Panel>

      {showForm && (
        <Panel className="mb-6 p-5">
          <h3 className="text-sm font-semibold">Aggiungi lead</h3>
          <form action={createAction} className="mt-4 space-y-3">
            <LeadFormFields />
            <Button
              type="submit"
              className="rounded-xl"
              disabled={createPending}
            >
              {createPending ? "Salvataggio..." : "Crea lead"}
            </Button>
            {createState?.error && (
              <p className="text-sm text-destructive">{createState.error}</p>
            )}
          </form>
        </Panel>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {LEAD_STATI.map((stato) => {
          const items = byStato.get(stato) ?? [];
          return (
            <div key={stato} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    statoAccent[stato]
                  )}
                >
                  {statoLabels[stato]}
                </span>
                <span className="text-xs text-muted-foreground">
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <Panel className="border-dashed p-4 text-center">
                  <p className="text-xs text-muted-foreground">Nessun lead</p>
                </Panel>
              ) : (
                items.map((lead) => <LeadCard key={lead.id} lead={lead} />)
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
