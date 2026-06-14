"use client";

import { Puzzle } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import { resolveIcon } from "@/lib/icons";
import type { ModuleRecord } from "@/lib/data/types";

export function ModuleCatalogPanel({
  catalog,
}: {
  catalog: ModuleRecord[];
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">Moduli piattaforma</h2>
      </div>

      <Panel className="p-6">
        <h3 className="font-semibold">
          Moduli disponibili ({catalog.length}/4)
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Assegnali ai clienti nella sezione sotto o da Admin → Clienti.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {catalog.map((mod) => {
            const Icon = resolveIcon(mod.icon);
            return (
              <li
                key={mod.id}
                className="flex items-start gap-3 rounded-xl border border-border/50 bg-background/40 p-3"
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="font-medium">{mod.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    /dashboard/{mod.slug}
                  </p>
                  {mod.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {mod.description}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {catalog.length === 0 && (
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Puzzle className="size-4" />
            Moduli non trovati nel database. Esegui le migration Supabase.
          </p>
        )}
      </Panel>
    </div>
  );
}
