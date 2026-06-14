"use client";

import { useActionState, useState } from "react";
import { Calendar, Check, Clock, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  confirmAppointmentAction,
  createAppointmentAction,
  createBookingAvailabilityAction,
  deleteAppointmentAction,
  deleteBookingAvailabilityAction,
  updateAppointmentAction,
} from "@/app/dashboard/actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ModuleComponentProps } from "@/lib/modules/registry";
import { cn } from "@/lib/utils";

const GIORNI = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
] as const;

const STATO_LABELS: Record<string, string> = {
  in_attesa: "In attesa",
  confermato: "Confermato",
  annullato: "Annullato",
};

type Appointment = {
  id: string;
  titolo: string;
  cliente_nome: string | null;
  cliente_email: string | null;
  lead_id: string | null;
  ai_conversation_id: string | null;
  stato: string;
  starts_at: string;
};

type Availability = {
  id: string;
  giorno_settimana: number;
  ora_inizio: string;
  ora_fine: string;
  slot_minuti: number;
};

type LeadOption = { id: string; nome: string };

type AiOption = { id: string; label: string };

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString("it-IT", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toAppointment(row: Record<string, unknown>): Appointment {
  return {
    id: String(row.id),
    titolo: String(row.titolo),
    cliente_nome:
      row.cliente_nome != null ? String(row.cliente_nome) : null,
    cliente_email:
      row.cliente_email != null ? String(row.cliente_email) : null,
    lead_id: row.lead_id != null ? String(row.lead_id) : null,
    ai_conversation_id:
      row.ai_conversation_id != null
        ? String(row.ai_conversation_id)
        : null,
    stato: String(row.stato ?? "in_attesa"),
    starts_at: String(row.starts_at),
  };
}

function toAvailability(row: Record<string, unknown>): Availability {
  return {
    id: String(row.id),
    giorno_settimana: Number(row.giorno_settimana),
    ora_inizio: String(row.ora_inizio).slice(0, 5),
    ora_fine: String(row.ora_fine).slice(0, 5),
    slot_minuti: Number(row.slot_minuti ?? 60),
  };
}

function AppointmentFormFields({
  appointment,
  leads,
  aiConversations,
  prefix = "",
}: {
  appointment?: Appointment;
  leads: LeadOption[];
  aiConversations: AiOption[];
  prefix?: string;
}) {
  const id = (name: string) => (prefix ? `${prefix}-${name}` : name);
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={id("titolo")}>Titolo *</Label>
        <Input
          id={id("titolo")}
          name="titolo"
          required
          defaultValue={appointment?.titolo}
          placeholder="Consulenza, visita, sopralluogo..."
          className="rounded-xl"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("lead_id")}>Lead CRM</Label>
          <select
            id={id("lead_id")}
            name="lead_id"
            defaultValue={appointment?.lead_id ?? ""}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm"
          >
            <option value="">— Nessun lead —</option>
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("ai_conversation_id")}>Conversazione AI</Label>
          <select
            id={id("ai_conversation_id")}
            name="ai_conversation_id"
            defaultValue={appointment?.ai_conversation_id ?? ""}
            className="flex h-10 w-full rounded-xl border border-input bg-secondary/50 px-3 text-sm"
          >
            <option value="">— Nessuna —</option>
            {aiConversations.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("cliente_nome")}>Nome cliente</Label>
          <Input
            id={id("cliente_nome")}
            name="cliente_nome"
            defaultValue={appointment?.cliente_nome ?? ""}
            className="rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("cliente_email")}>Email cliente</Label>
          <Input
            id={id("cliente_email")}
            name="cliente_email"
            type="email"
            defaultValue={appointment?.cliente_email ?? ""}
            className="rounded-xl"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("starts_at")}>Data e ora *</Label>
        <Input
          id={id("starts_at")}
          name="starts_at"
          type="datetime-local"
          required
          defaultValue={
            appointment ? toDatetimeLocal(appointment.starts_at) : undefined
          }
          className="rounded-xl"
        />
      </div>
    </>
  );
}

function AppointmentCard({
  appointment,
  leads,
  aiConversations,
}: {
  appointment: Appointment;
  leads: LeadOption[];
  aiConversations: AiOption[];
}) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(
    updateAppointmentAction,
    null
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteAppointmentAction,
    null
  );
  const [confirmState, confirmAction, confirmPending] = useActionState(
    confirmAppointmentAction,
    null
  );

  const leadName = leads.find((l) => l.id === appointment.lead_id)?.nome;

  if (editing) {
    return (
      <Panel className="p-4">
        <form action={editAction} className="space-y-3">
          <input type="hidden" name="appointmentId" value={appointment.id} />
          <AppointmentFormFields
            appointment={appointment}
            leads={leads}
            aiConversations={aiConversations}
            prefix={`edit-${appointment.id}`}
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="rounded-xl" disabled={editPending}>
              {editPending ? "Salvataggio..." : "Salva"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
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
    <Panel hover className="flex gap-4 p-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15">
        <Clock className="size-5 text-primary" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-medium">{appointment.titolo}</p>
            <span
              className={cn(
                "mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium",
                appointment.stato === "confermato"
                  ? "bg-emerald-500/15 text-emerald-400"
                  : appointment.stato === "annullato"
                    ? "bg-red-500/15 text-red-400"
                    : "bg-amber-500/15 text-amber-400"
              )}
            >
              {STATO_LABELS[appointment.stato] ?? appointment.stato}
            </span>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7 rounded-lg"
              onClick={() => setEditing(true)}
            >
              <Pencil className="size-3.5" />
            </Button>
            <form action={deleteAction}>
              <input type="hidden" name="appointmentId" value={appointment.id} />
              <Button
                type="submit"
                size="icon"
                variant="ghost"
                className="size-7 text-destructive"
                disabled={deletePending}
                onClick={(e) => {
                  if (!confirm(`Eliminare "${appointment.titolo}"?`)) e.preventDefault();
                }}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </form>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {formatWhen(appointment.starts_at)}
        </p>
        {appointment.cliente_nome && (
          <p className="mt-1 text-sm">{appointment.cliente_nome}</p>
        )}
        {leadName && (
          <p className="mt-1 text-xs text-primary">CRM: {leadName}</p>
        )}
        {appointment.stato === "in_attesa" && (
          <form action={confirmAction} className="mt-3">
            <input type="hidden" name="appointmentId" value={appointment.id} />
            <Button
              type="submit"
              size="sm"
              variant="outline"
              className="rounded-xl"
              disabled={confirmPending}
            >
              <Check className="size-3.5" />
              {confirmPending ? "Conferma..." : "Conferma e invia email"}
            </Button>
            {confirmState?.error && (
              <p className="mt-1 text-xs text-destructive">{confirmState.error}</p>
            )}
          </form>
        )}
        {deleteState?.error && (
          <p className="mt-2 text-xs text-destructive">{deleteState.error}</p>
        )}
      </div>
    </Panel>
  );
}

function AvailabilityRow({ slot }: { slot: Availability }) {
  const [, deleteAction] = useActionState(deleteBookingAvailabilityAction, null);
  return (
    <li className="flex items-center justify-between rounded-xl border border-border/60 px-3 py-2 text-sm">
      <span>
        {GIORNI[slot.giorno_settimana]} · {slot.ora_inizio}–{slot.ora_fine}
      </span>
      <form action={deleteAction}>
        <input type="hidden" name="availabilityId" value={slot.id} />
        <Button type="submit" size="sm" variant="ghost" className="text-destructive">
          <Trash2 className="size-3.5" />
        </Button>
      </form>
    </li>
  );
}

export default function BookingModule({
  clientName,
  appointments: rawAppointments = [],
  bookingAvailability: rawAvailability = [],
  leads: rawLeads = [],
  aiConversations: rawAi = [],
  slug,
}: ModuleComponentProps) {
  const [showForm, setShowForm] = useState(false);
  const [createState, createAction, createPending] = useActionState(
    createAppointmentAction,
    null
  );
  const [availState, availAction, availPending] = useActionState(
    createBookingAvailabilityAction,
    null
  );

  const appointments = rawAppointments.map((r) =>
    toAppointment(r as Record<string, unknown>)
  );
  const availability = rawAvailability.map((r) =>
    toAvailability(r as Record<string, unknown>)
  );
  const leads: LeadOption[] = rawLeads.map((r) => ({
    id: String((r as Record<string, unknown>).id),
    nome: String((r as Record<string, unknown>).nome),
  }));
  const aiConversations: AiOption[] = rawAi.map((r) => {
    const row = r as Record<string, unknown>;
    const msg = String(row.messaggio ?? "Conversazione");
    const nome = row.cliente_nome ? String(row.cliente_nome) : "";
    return {
      id: String(row.id),
      label: nome ? `${nome}: ${msg.slice(0, 40)}` : msg.slice(0, 50),
    };
  });

  const title = slug === "calendar" ? "Calendario" : "Booking";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <ModuleHeader
          title={title}
          description={`Prenotazioni e disponibilità di ${clientName}. Collegato a CRM e AI Assistant.`}
        />
        <Button
          type="button"
          className="gesta-glow shrink-0 rounded-xl"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? <><X className="size-4" /> Chiudi</> : <><Plus className="size-4" /> Nuovo appuntamento</>}
        </Button>
      </div>

      <Panel className="mb-6 p-5">
        <div className="flex items-center gap-2">
          <Calendar className="size-5 text-primary" />
          <h3 className="text-sm font-semibold">Disponibilità settimanale</h3>
        </div>
        <form action={availAction} className="mt-4 grid gap-3 sm:grid-cols-4">
          <select
            name="giorno_settimana"
            required
            className="h-10 rounded-xl border border-input bg-secondary/50 px-3 text-sm"
          >
            {GIORNI.map((g, i) => (
              <option key={g} value={i}>
                {g}
              </option>
            ))}
          </select>
          <Input name="ora_inizio" type="time" required className="rounded-xl" />
          <Input name="ora_fine" type="time" required className="rounded-xl" />
          <Button type="submit" className="rounded-xl" disabled={availPending}>
            {availPending ? "..." : "Aggiungi fascia"}
          </Button>
        </form>
        {availState?.error && (
          <p className="mt-2 text-xs text-destructive">{availState.error}</p>
        )}
        {availability.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">
            Nessuna fascia configurata — tutti gli orari sono accettati.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {availability.map((slot) => (
              <AvailabilityRow key={slot.id} slot={slot} />
            ))}
          </ul>
        )}
      </Panel>

      {showForm && (
        <Panel className="mb-6 p-5">
          <h3 className="text-sm font-semibold">Nuovo appuntamento</h3>
          <form action={createAction} className="mt-4 space-y-3">
            <AppointmentFormFields leads={leads} aiConversations={aiConversations} />
            <Button type="submit" className="rounded-xl" disabled={createPending}>
              {createPending ? "Salvataggio..." : "Crea appuntamento"}
            </Button>
            {createState?.error && (
              <p className="text-sm text-destructive">{createState.error}</p>
            )}
          </form>
        </Panel>
      )}

      {appointments.length === 0 ? (
        <Panel className="border-dashed p-8 text-center">
          <p className="text-sm font-medium">Nessun appuntamento</p>
        </Panel>
      ) : (
        <ul className="space-y-3">
          {appointments.map((apt) => (
            <li key={apt.id}>
              <AppointmentCard
                appointment={apt}
                leads={leads}
                aiConversations={aiConversations}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
