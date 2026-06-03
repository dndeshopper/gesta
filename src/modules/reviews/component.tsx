"use client";

import { Star } from "lucide-react";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import type { ModuleComponentProps } from "@/lib/modules/registry";

const reviews = [
  { name: "Marco R.", rating: 5, text: "Servizio impeccabile, super consigliato!" },
  { name: "Giulia B.", rating: 5, text: "Prenotazione facilissima e personale gentile." },
  { name: "Luca V.", rating: 4, text: "Molto bene, tornerò sicuramente." },
  { name: "Sara C.", rating: 5, text: "Esperienza top dall'inizio alla fine." },
];

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={
            i < rating
              ? "size-4 fill-amber-400 text-amber-400"
              : "size-4 text-muted-foreground/40"
          }
        />
      ))}
    </div>
  );
}

export default function ReviewsModule({ clientName }: ModuleComponentProps) {
  const avg =
    reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;

  return (
    <div>
      <ModuleHeader
        title="Reviews"
        description={`Recensioni raccolte per ${clientName}.`}
      />

      <Panel className="mb-6 flex items-center gap-6 p-6">
        <div className="text-center">
          <p className="text-4xl font-bold">{avg.toFixed(1)}</p>
          <Stars rating={Math.round(avg)} />
        </div>
        <div className="h-12 w-px bg-border" />
        <div>
          <p className="text-sm font-medium">{reviews.length} recensioni</p>
          <p className="text-xs text-muted-foreground">
            Aggiornato in tempo reale da Google e dal sito.
          </p>
        </div>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2">
        {reviews.map((r) => (
          <Panel key={r.name} hover className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">{r.name}</p>
              <Stars rating={r.rating} />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              &ldquo;{r.text}&rdquo;
            </p>
          </Panel>
        ))}
      </div>
    </div>
  );
}
