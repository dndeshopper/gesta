"use client";

import { useState, useTransition } from "react";
import type { ModuleRecord } from "@/lib/data/types";
import { adminToggleModuleAction } from "@/app/admin/actions";
import { Panel } from "@/components/dashboard/panel";
import { resolveIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

export function ClientModulesManager({
  clientId,
  modules,
  enabledModuleIds,
}: {
  clientId: string;
  modules: ModuleRecord[];
  enabledModuleIds: string[];
}) {
  const enabled = new Set(enabledModuleIds);
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);

  return (
    <Panel className="p-6">
      <h2 className="text-lg font-semibold">Moduli assegnati</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Moduli core: CRM, Radar Opportunità, Booking, AI Assistant, Il mio sito.
      </p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {modules.map((mod) => {
          const Icon = resolveIcon(mod.icon);
          const isOn = enabled.has(mod.id);
          const key = `${clientId}:${mod.id}`;
          return (
            <li key={mod.id}>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  setBusy(key);
                  startTransition(async () => {
                    await adminToggleModuleAction(clientId, mod.id, !isOn);
                    setBusy(null);
                  });
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors",
                  isOn
                    ? "border-primary/40 bg-primary/10"
                    : "border-border/50 bg-secondary/20"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className="size-4 text-primary" />
                  <div>
                    <p className="text-sm font-medium">{mod.name}</p>
                    <p className="text-xs text-muted-foreground">{mod.slug}</p>
                  </div>
                </div>
                <span className="text-xs font-medium">
                  {busy === key ? "..." : isOn ? "Attivo" : "Off"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
