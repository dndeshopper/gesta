"use client";

import { useActionState, useState } from "react";
import { Pencil, Plus, Star, Trash2, X } from "lucide-react";
import {
  createReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/app/dashboard/module-actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ModuleComponentProps } from "@/lib/modules/registry";

type Review = {
  id: string;
  autore: string;
  voto: number;
  testo: string | null;
  fonte: string | null;
  created_at: string;
};

function toReview(row: Record<string, unknown>): Review {
  return {
    id: String(row.id),
    autore: String(row.autore),
    voto: Number(row.voto),
    testo: row.testo != null ? String(row.testo) : null,
    fonte: row.fonte != null ? String(row.fonte) : null,
    created_at: String(row.created_at),
  };
}

function Stars({ voto }: { voto: number }) {
  return (
    <span className="inline-flex gap-0.5 text-amber-400">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`size-3.5 ${n <= voto ? "fill-current" : "opacity-30"}`} />
      ))}
    </span>
  );
}

function ReviewForm({ review, prefix = "" }: { review?: Review; prefix?: string }) {
  const id = (n: string) => (prefix ? `${prefix}-${n}` : n);
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("autore")}>Autore *</Label>
          <Input id={id("autore")} name="autore" required defaultValue={review?.autore} className="rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("voto")}>Voto (1-5) *</Label>
          <Input id={id("voto")} name="voto" type="number" min={1} max={5} required defaultValue={review?.voto ?? 5} className="rounded-xl" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("fonte")}>Fonte</Label>
        <Input id={id("fonte")} name="fonte" defaultValue={review?.fonte ?? ""} placeholder="Google, Facebook..." className="rounded-xl" />
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("testo")}>Testo</Label>
        <Textarea id={id("testo")} name="testo" defaultValue={review?.testo ?? ""} className="rounded-xl" />
      </div>
    </>
  );
}

export default function ReviewsModule({
  clientName,
  reviews: raw = [],
}: ModuleComponentProps) {
  const [showForm, setShowForm] = useState(false);
  const [createState, createAction, createPending] = useActionState(createReviewAction, null);
  const reviews = raw.map((r) => toReview(r as Record<string, unknown>));
  const avg = reviews.length === 0 ? 0 : reviews.reduce((s, r) => s + r.voto, 0) / reviews.length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <ModuleHeader
          title="Reviews"
          description={`Recensioni di ${clientName}. Media: ${avg.toFixed(1)}/5 (${reviews.length} totali).`}
        />
        <Button type="button" className="gesta-glow rounded-xl" onClick={() => setShowForm((v) => !v)}>
          {showForm ? <><X className="size-4" /> Chiudi</> : <><Plus className="size-4" /> Nuova recensione</>}
        </Button>
      </div>

      {showForm && (
        <Panel className="mb-6 p-5">
          <form action={createAction} className="space-y-3">
            <ReviewForm />
            <Button type="submit" className="rounded-xl" disabled={createPending}>
              {createPending ? "Salvataggio..." : "Aggiungi recensione"}
            </Button>
            {createState?.error && <p className="text-sm text-destructive">{createState.error}</p>}
          </form>
        </Panel>
      )}

      {reviews.length === 0 ? (
        <Panel className="border-dashed p-8 text-center text-sm text-muted-foreground">
          Nessuna recensione. Aggiungine una manualmente o collega Google/Facebook.
        </Panel>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ReviewCard({ review: r }: { review: Review }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(updateReviewAction, null);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteReviewAction, null);

  if (editing) {
    return (
      <Panel className="p-4">
        <form action={editAction} className="space-y-3">
          <input type="hidden" name="reviewId" value={r.id} />
          <ReviewForm review={r} prefix={`e-${r.id}`} />
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="rounded-xl" disabled={editPending}>Salva</Button>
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
          <p className="font-medium">{r.autore}</p>
          <Stars voto={r.voto} />
          {r.testo && <p className="mt-2 text-sm text-muted-foreground">{r.testo}</p>}
          {r.fonte && <p className="mt-1 text-xs text-primary/80">{r.fonte}</p>}
        </div>
        <div className="flex gap-1">
          <Button type="button" size="icon" variant="ghost" className="size-7" onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" />
          </Button>
          <form action={deleteAction}>
            <input type="hidden" name="reviewId" value={r.id} />
            <Button type="submit" size="icon" variant="ghost" className="size-7 text-destructive" disabled={deletePending}
              onClick={(e) => { if (!confirm("Eliminare recensione?")) e.preventDefault(); }}>
              <Trash2 className="size-3.5" />
            </Button>
          </form>
        </div>
      </div>
      {deleteState?.error && <p className="text-xs text-destructive">{deleteState.error}</p>}
    </Panel>
  );
}
