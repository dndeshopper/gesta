"use client";

import { useActionState } from "react";
import { inviteLoginAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function InviteLoginForm() {
  const [state, formAction, pending] = useActionState(inviteLoginAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="inviteCode">Codice invito</Label>
        <Input
          id="inviteCode"
          name="inviteCode"
          required
          autoComplete="off"
          placeholder="Es. 2511"
          className="rounded-xl font-mono tracking-widest"
          inputMode="text"
          maxLength={32}
        />
        <p className="text-xs text-muted-foreground">
          Accesso diretto alla dashboard senza registrazione, se hai ricevuto un
          codice.
        </p>
      </div>
      {state?.error && (
        <p className="text-sm text-destructive">{state.error}</p>
      )}
      <Button
        type="submit"
        variant="outline"
        className="w-full rounded-xl border-primary/40"
        disabled={pending}
      >
        {pending ? "Verifica codice..." : "Accedi con codice invito"}
      </Button>
    </form>
  );
}
