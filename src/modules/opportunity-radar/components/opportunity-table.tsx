"use client";

import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatEuro,
  getScoreTier,
} from "@/modules/opportunity-radar/services/ai-scoring-engine";
import type { Opportunity } from "@/modules/opportunity-radar/types";
import { Panel } from "@/components/dashboard/panel";
import { cn } from "@/lib/utils";

const STATO_LABELS: Record<string, string> = {
  nuova: "Nuova",
  visualizzata: "Visualizzata",
  salvata: "Salvata",
  contattata: "Contattata",
  ignorata: "Ignorata",
  convertita: "Convertita",
};

export function OpportunityTable({
  opportunities,
  onView,
}: {
  opportunities: Opportunity[];
  onView: (id: string) => void;
}) {
  if (opportunities.length === 0) {
    return (
      <Panel className="p-8 text-center text-sm text-muted-foreground">
        Nessuna opportunità corrisponde ai filtri selezionati.
      </Panel>
    );
  }

  return (
    <Panel className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="border-b border-border/60 bg-secondary/30 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">Categoria</th>
              <th className="px-4 py-3 font-medium">Score AI</th>
              <th className="px-4 py-3 font-medium">Budget</th>
              <th className="px-4 py-3 font-medium">Compatibilità</th>
              <th className="px-4 py-3 font-medium">Stato</th>
              <th className="px-4 py-3 font-medium">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {opportunities.map((o) => {
              const tier = getScoreTier(o.score);
              return (
                <tr
                  key={o.id}
                  className="border-t border-border/40 transition hover:bg-secondary/20"
                >
                  <td className="px-4 py-3 font-medium">
                    {o.nome}
                    {o.isDemo && (
                      <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-normal text-amber-400">
                        Demo
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{o.categoria}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
                        tier.className
                      )}
                    >
                      {o.score}
                    </span>
                  </td>
                  <td className="px-4 py-3">{formatEuro(o.budgetStimato)}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-primary">{o.compatibilita}%</span>
                  </td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">
                    {STATO_LABELS[o.stato] ?? o.stato}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="rounded-lg"
                      onClick={() => onView(o.id)}
                    >
                      <Eye className="size-4" />
                      Visualizza
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
