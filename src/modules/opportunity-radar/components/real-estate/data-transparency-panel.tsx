"use client";

import { ShieldCheck } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import type { DataSourceMeta } from "@/modules/opportunity-radar/types";

export function DataTransparencyPanel({ meta }: { meta: DataSourceMeta | null }) {
  if (!meta) return null;

  return (
    <Panel className="border-emerald-500/20 bg-emerald-500/5 p-4">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-400" />
        <div className="space-y-1 text-xs">
          <p className="font-semibold text-foreground">Trasparenza dati</p>
          <p>
            <span className="text-muted-foreground">Aggiornamento: </span>
            {new Date(meta.updatedAt).toLocaleString("it-IT")}
          </p>
          <p>
            <span className="text-muted-foreground">Fonte: </span>
            {meta.source}
          </p>
          <p>
            <span className="text-muted-foreground">Affidabilità: </span>
            <span className="capitalize">{meta.reliability}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Annunci analizzati: </span>
            {meta.listingsAnalyzed}
          </p>
          {meta.isEstimate && meta.estimateDisclaimer && (
            <p className="mt-2 rounded-lg bg-amber-500/10 px-2 py-1 text-amber-200/90">
              Stima: {meta.estimateDisclaimer}
            </p>
          )}
        </div>
      </div>
    </Panel>
  );
}
