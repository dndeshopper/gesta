"use client";

import { useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { resolveIcon } from "@/lib/icons";
import { Panel } from "@/components/dashboard/panel";
import { adminToggleModuleAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import type { AdminUserRow } from "@/lib/data/modules";
import type { ModuleRecord } from "@/lib/data/types";

type UserState = {
  user: AdminUserRow;
  enabledModuleIds: string[];
};

export function AdminPanel({
  users,
  modules,
}: {
  users: UserState[];
  modules: ModuleRecord[];
}) {
  const [pending, startTransition] = useTransition();
  const [busyKey, setBusyKey] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          Assegna moduli ai clienti
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ogni cliente può avere solo i 4 moduli core. Attiva o disattiva per
          account.
        </p>
      </div>

      {users.length === 0 && (
        <Panel className="p-6 text-sm text-muted-foreground">
          Nessun cliente registrato. Alla registrazione vengono attivati
          automaticamente i 4 moduli core.
        </Panel>
      )}

      {users.map(({ user, enabledModuleIds }) => {
        const enabled = new Set(enabledModuleIds);
        return (
          <Panel key={user.id} className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">{user.nomeAttivita}</h2>
                <p className="text-xs text-muted-foreground">
                  {user.nome} {user.cognome} · {user.email}
                </p>
                <p className="font-mono text-xs text-primary">
                  {user.codiceCliente}
                </p>
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs capitalize">
                Piano {user.pianoAttivo}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {modules.map((m) => {
                const Icon = resolveIcon(m.icon);
                const isOn = enabled.has(m.id);
                const key = `${user.id}:${m.id}`;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      setBusyKey(key);
                      startTransition(async () => {
                        await adminToggleModuleAction(user.id, m.id, !isOn);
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
                    <Icon className="size-5 shrink-0 text-primary" />
                    <span className="flex-1 text-sm font-medium">{m.name}</span>
                    {busyKey === key ? (
                      <Loader2 className="size-4 animate-spin text-muted-foreground" />
                    ) : isOn ? (
                      <Check className="size-4 text-primary" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Panel>
        );
      })}
    </div>
  );
}
