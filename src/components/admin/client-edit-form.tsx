"use client";

import { adminUpdateClientAction } from "@/app/admin/actions";
import type { AdminClientDetail } from "@/lib/data/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel } from "@/components/dashboard/panel";

export function ClientEditForm({ client }: { client: AdminClientDetail }) {
  return (
    <Panel className="p-6">
      <form action={adminUpdateClientAction} className="space-y-4">
        <input type="hidden" name="clientId" value={client.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input name="nome" defaultValue={client.nome} className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label>Cognome</Label>
            <Input
              name="cognome"
              defaultValue={client.cognome}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              name="email"
              type="email"
              defaultValue={client.email}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label>Telefono</Label>
            <Input
              name="telefono"
              defaultValue={client.telefono ?? ""}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Nome attività</Label>
            <Input
              name="nomeAttivita"
              defaultValue={client.nomeAttivita}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Input
              name="categoria"
              defaultValue={client.categoria ?? ""}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label>Piano</Label>
            <select
              name="piano"
              defaultValue={client.pianoAttivo}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="starter">Starter</option>
              <option value="business">Business</option>
              <option value="growth">Growth</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Stato account</Label>
            <select
              name="accountStatus"
              defaultValue={client.accountStatus}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="active">Attivo</option>
              <option value="disabled">Disattivato</option>
            </select>
          </div>
        </div>
        <Button type="submit" className="rounded-xl">
          Salva modifiche
        </Button>
      </form>
    </Panel>
  );
}
