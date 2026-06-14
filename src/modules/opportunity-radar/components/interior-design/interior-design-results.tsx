"use client";

import { Eye, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/dashboard/panel";
import { formatEuro, getScoreTier } from "@/modules/opportunity-radar/services/ai-scoring-engine";
import type { InteriorDesignProperty } from "@/modules/opportunity-radar/types";
import { cn } from "@/lib/utils";

export function InteriorDesignResults({
  properties,
  onSelect,
}: {
  properties: InteriorDesignProperty[];
  onSelect: (property: InteriorDesignProperty) => void;
}) {
  if (properties.length === 0) return null;

  return (
    <Panel className="overflow-hidden p-0">
      <div className="border-b border-border/60 px-5 py-4">
        <h2 className="text-sm font-semibold">
          Opportunità individuate ({properties.length})
        </h2>
        <p className="text-xs text-muted-foreground">
          Immobili reali ordinati per potenziale commerciale interior design.
        </p>
      </div>
      <div className="divide-y divide-border/40">
        {properties.map((p) => {
          const analysis = p.analysis;
          if (!analysis) return null;
          const score = analysis.commercialOpportunityScore;
          const tier = score != null ? getScoreTier(score) : null;
          return (
            <div
              key={p.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium">{p.title}</p>
                <p className="text-xs text-muted-foreground">
                  {p.zone} · {p.propertyType}
                  {p.surfaceSqm > 0 ? ` · ${p.surfaceSqm} mq` : ""}
                  {p.price > 0 ? ` · ${formatEuro(p.price)}` : ""}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
                  {analysis.designPotentialScore != null && (
                    <span className="rounded bg-secondary px-2 py-0.5">
                      Design {analysis.designPotentialScore}
                    </span>
                  )}
                  {analysis.homeStagingScore != null && (
                    <span className="rounded bg-secondary px-2 py-0.5">
                      Staging {analysis.homeStagingScore}
                    </span>
                  )}
                  {analysis.commercialPriority && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/10 px-2 py-0.5 text-amber-400">
                      <Flame className="size-2.5" />
                      {analysis.commercialPriority}
                    </span>
                  )}
                  {analysis.photoAnalysisPerformed && (
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-400">
                      Foto analizzate
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                {tier && score != null && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
                      tier.className
                    )}
                  >
                    {score}
                  </span>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                  onClick={() => onSelect(p)}
                >
                  <Eye className="size-4" />
                  Report
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
