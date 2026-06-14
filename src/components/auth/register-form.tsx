"use client";

import { useActionState } from "react";
import { registerAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="nome">Nome *</Label>
          <Input id="nome" name="nome" required className="rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cognome">Cognome *</Label>
          <Input id="cognome" name="cognome" required className="rounded-xl" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="nomeAttivita">Nome attività *</Label>
        <Input
          id="nomeAttivita"
          name="nomeAttivita"
          required
          placeholder="Es. Barbiere Rossi"
          className="rounded-xl"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="categoria">Categoria</Label>
        <Input
          id="categoria"
          name="categoria"
          placeholder="Es. Parrucchiere, dentista..."
          className="rounded-xl"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-xl"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="telefono">Telefono</Label>
        <Input
          id="telefono"
          name="telefono"
          type="tel"
          autoComplete="tel"
          className="rounded-xl"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password * (min. 8 caratteri)</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded-xl"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm">Conferma password *</Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded-xl"
        />
      </div>
      {state?.error && (
        <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button
        type="submit"
        className="w-full rounded-xl gesta-glow"
        disabled={pending}
      >
        {pending ? "Creazione account..." : "Crea account e vai alla dashboard"}
      </Button>
    </form>
  );
}
