"use client";

import { Puzzle, Wrench } from "lucide-react";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import type { ModuleComponentProps } from "@/lib/modules/registry";

export default function CustomModule({ slug, clientName }: ModuleComponentProps) {
  const title = slug
    .replace(/^custom-?/, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div>
      <ModuleHeader
        title={title ? `Custom · ${title}` : "Modulo personalizzato"}
        description={`Funzionalità su misura attivata per ${clientName}.`}
      />

      <Panel className="flex flex-col items-center gap-4 p-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 ring-1 ring-primary/30">
          <Puzzle className="size-7 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Modulo personalizzato attivo</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Questo spazio è dedicato a una funzionalità sviluppata su misura per
            questo cliente. La logica specifica viene caricata dinamicamente in
            base allo slug{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">
              {slug}
            </code>
            .
          </p>
        </div>
        <button
          type="button"
          className="mt-2 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm transition-colors hover:bg-secondary"
        >
          <Wrench className="size-4" />
          Configura modulo
        </button>
      </Panel>
    </div>
  );
}
