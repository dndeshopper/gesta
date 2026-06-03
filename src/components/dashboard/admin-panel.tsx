"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, Plus, Puzzle } from "lucide-react";
import { resolveIcon } from "@/lib/icons";
import { Panel } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createCustomModuleAction,
  toggleModuleAction,
} from "@/app/dashboard/actions";
import { cn } from "@/lib/utils";
import type { Client, ModuleRecord } from "@/lib/data/types";

type ClientState = {
  client: Client;
  enabledModuleIds: string[];
  customModules: { name: string; slug: string }[];
};

export function AdminPanel({
  clients,
  modules,
}: {
  clients: ClientState[];
  modules: ModuleRecord[];
}) {
  const [pending, startTransition] = useTransition();
  const [busyKey, setBusyKey] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Funzioni Personalizzate
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Assegna, attiva o disattiva i moduli per ogni cliente e crea moduli su
          misura.
        </p>
      </div>

      {clients.map(({ client, enabledModuleIds, customModules }) => {
        const enabled = new Set(enabledModuleIds);
        return (
          <Panel key={client.id} className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">{client.companyName}</h2>
                <p className="text-xs text-muted-foreground">{client.email}</p>
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs capitalize">
                Piano {client.plan}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {modules.map((m) => {
                const Icon = resolveIcon(m.icon);
                const isOn = enabled.has(m.id);
                const key = `${client.id}:${m.id}`;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      setBusyKey(key);
                      startTransition(async () => {
                        await toggleModuleAction(client.id, m.id, !isOn);
                        setBusyKey(null);
                      });
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border p-3 text-left transition-all",
                      isOn
                        ? "border-primary/40 bg-primary/10"
                        : "border-border/60 bg-background/40 hover:border-border"
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg",
                        isOn ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{m.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {m.category}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "flex size-5 items-center justify-center rounded-full",
                        isOn ? "bg-primary text-primary-foreground" : "border border-border"
                      )}
                    >
                      {busyKey === key ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : isOn ? (
                        <Check className="size-3" />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            {customModules.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {customModules.map((c) => (
                  <span
                    key={c.slug}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary"
                  >
                    <Puzzle className="size-3" />
                    {c.name}
                  </span>
                ))}
              </div>
            )}

            <form
              action={createCustomModuleAction}
              className="mt-5 flex flex-col gap-2 border-t border-border/50 pt-4 sm:flex-row"
            >
              <input type="hidden" name="clientId" value={client.id} />
              <Input
                name="name"
                required
                placeholder="Nome modulo personalizzato"
                className="rounded-xl"
              />
              <Input
                name="description"
                placeholder="Descrizione (opzionale)"
                className="rounded-xl"
              />
              <Button type="submit" className="shrink-0 rounded-xl">
                <Plus className="size-4" />
                Crea modulo
              </Button>
            </form>
          </Panel>
        );
      })}
    </div>
  );
}
