"use client";

import { useState } from "react";
import { BookingCalendarPicker } from "@/components/site/booking-calendar-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function TenantBookingForm({
  siteSlug,
  availabilityHint = null,
  variant = "default",
}: {
  siteSlug: string;
  availabilityHint?: string | null;
  variant?: "default" | "luxury";
}) {
  const luxury = variant === "luxury";
  const [formKey, setFormKey] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError(null);

    const fd = new FormData(e.currentTarget);
    const starts_at = String(fd.get("starts_at") ?? "").trim();
    if (!starts_at) {
      setStatus("error");
      setError("Seleziona data e orario dal calendario.");
      return;
    }

    const body = {
      siteSlug,
      nome: String(fd.get("nome") ?? ""),
      email: String(fd.get("email") ?? ""),
      telefono: String(fd.get("telefono") ?? ""),
      titolo: String(fd.get("titolo") ?? ""),
      starts_at,
      note: String(fd.get("note") ?? ""),
    };

    try {
      const res = await fetch("/api/site/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Prenotazione fallita");
      setStatus("ok");
      setFormKey((k) => k + 1);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Errore imprevisto");
    }
  }

  const labelClass = luxury
    ? "!text-[10px] !font-medium !uppercase !tracking-[0.14em] !text-white/55"
    : undefined;

  return (
    <form key={formKey} onSubmit={onSubmit} className="space-y-4">
      {availabilityHint && (
        <p
          className={cn(
            "rounded-xl px-3 py-2 text-xs",
            luxury
              ? "border border-[#c9a86a]/15 bg-black/40 text-white/50"
              : "bg-secondary/40 text-muted-foreground"
          )}
        >
          <span
            className={cn(
              "font-medium",
              luxury ? "text-[#c9a86a]" : "text-foreground"
            )}
          >
            Orari disponibili:{" "}
          </span>
          {availabilityHint}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="book-nome" className={labelClass}>
            Nome *
          </Label>
          <Input
            id="book-nome"
            name="nome"
            required
            className={cn(!luxury && "rounded-xl")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="book-email" className={labelClass}>
            Email *
          </Label>
          <Input
            id="book-email"
            name="email"
            type="email"
            required
            className={cn(!luxury && "rounded-xl")}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="book-telefono" className={labelClass}>
            Telefono
          </Label>
          <Input
            id="book-telefono"
            name="telefono"
            className={cn(!luxury && "rounded-xl")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="book-titolo" className={labelClass}>
            Tipo appuntamento
          </Label>
          <Input
            id="book-titolo"
            name="titolo"
            placeholder="Consulenza, sopralluogo..."
            className={cn(!luxury && "rounded-xl")}
          />
        </div>
      </div>

      <BookingCalendarPicker siteSlug={siteSlug} variant={variant} />

      <div className="space-y-2">
        <Label htmlFor="book-note" className={labelClass}>
          Note
        </Label>
        <Textarea id="book-note" name="note" className={cn(!luxury && "rounded-xl")} />
      </div>
      <Button
        type="submit"
        className={cn(!luxury && "rounded-xl", luxury && "mp-btn-gold-solid mp-btn-gold w-full justify-center")}
        disabled={status === "loading"}
      >
        {status === "loading" ? "Invio..." : "Prenota appuntamento"}
      </Button>
      {status === "ok" && (
        <p className={cn("text-sm", luxury ? "text-[#c9a86a]" : "text-emerald-500")}>
          Prenotazione inviata. Riceverai conferma via email.
        </p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </form>
  );
}
