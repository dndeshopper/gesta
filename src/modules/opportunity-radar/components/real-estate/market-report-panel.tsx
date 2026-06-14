"use client";

import { BarChart3, TrendingUp } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import { formatEuro } from "@/modules/opportunity-radar/services/ai-scoring-engine";
import type { RealEstateMarketReport } from "@/modules/opportunity-radar/types";

export function MarketReportPanel({
  report,
}: {
  report: RealEstateMarketReport | null;
}) {
  if (!report) return null;

  return (
    <Panel className="p-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="size-5 text-primary" />
        <h2 className="text-lg font-semibold">Report di mercato — {report.zone}</h2>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-secondary/40 p-4">
          <p className="text-xs text-muted-foreground">Prezzo medio €/mq</p>
          <p className="mt-1 text-xl font-bold">
            {report.avgPricePerSqm != null
              ? `${formatEuro(report.avgPricePerSqm)}/mq`
              : "Non disponibile"}
          </p>
        </div>
        <div className="rounded-xl bg-secondary/40 p-4">
          <p className="text-xs text-muted-foreground">Annunci analizzati</p>
          <p className="mt-1 text-xl font-bold">{report.listingsCount}</p>
        </div>
      </div>

      {report.demandSupplyNote && (
        <div className="mt-4 rounded-xl border border-border/60 p-4 text-sm">
          <p className="font-medium">Domanda e offerta</p>
          <p className="mt-1 text-muted-foreground">{report.demandSupplyNote}</p>
        </div>
      )}

      {report.trendNote && (
        <div className="mt-4 rounded-xl border border-border/60 p-4 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <TrendingUp className="size-4 text-primary" />
            Andamento locale
          </p>
          <p className="mt-1 text-muted-foreground">{report.trendNote}</p>
        </div>
      )}

      {report.avgPricePerSqm == null &&
        !report.demandSupplyNote &&
        !report.trendNote &&
        report.investmentOpportunities.length === 0 && (
          <p className="mt-4 text-sm text-muted-foreground">
            Statistiche di mercato aggiuntive non disponibili per questa ricerca.
          </p>
        )}

      {report.investmentOpportunities.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-medium">Opportunità rilevate (da fonte verificata)</p>

          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {report.investmentOpportunities.map((item, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-primary">•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}
