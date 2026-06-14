"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function TenantContactForm({
  siteSlug,
  servizi,
}: {
  siteSlug: string;
  servizi: { nome: string }[];
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError(null);

    const fd = new FormData(e.currentTarget);
    const body = {
      siteSlug,
      nome: String(fd.get("nome") ?? ""),
      email: String(fd.get("email") ?? ""),
      telefono: String(fd.get("telefono") ?? ""),
      servizio: String(fd.get("servizio") ?? ""),
      messaggio: String(fd.get("messaggio") ?? ""),
    };

    try {
      const res = await fetch("/api/site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Invio fallito");
      setStatus("ok");
      e.currentTarget.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Errore imprevisto");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="nome">Nome *</Label>
          <Input id="nome" name="nome" required className="rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            className="rounded-xl"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="telefono">Telefono</Label>
          <Input id="telefono" name="telefono" className="rounded-xl" />
        </div>
        {servizi.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor="servizio">Servizio</Label>
            <select
              id="servizio"
              name="servizio"
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="">Seleziona...</option>
              {servizi.map((s) => (
                <option key={s.nome} value={s.nome}>
                  {s.nome}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="messaggio">Messaggio</Label>
        <Textarea id="messaggio" name="messaggio" className="rounded-xl" />
      </div>
      <Button
        type="submit"
        className="rounded-xl"
        disabled={status === "loading"}
      >
        {status === "loading" ? "Invio..." : "Invia richiesta"}
      </Button>
      {status === "ok" && (
        <p className="text-sm text-emerald-500">
          Messaggio inviato. Ti ricontatteremo presto.
        </p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </form>
  );
}
