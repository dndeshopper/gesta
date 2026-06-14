"use client";

import { ExternalLink } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import { formatEuro } from "@/modules/opportunity-radar/services/ai-scoring-engine";
import type { RealEstateListing } from "@/modules/opportunity-radar/types";

export function ListingsTable({ listings }: { listings: RealEstateListing[] }) {
  if (listings.length === 0) return null;

  return (
    <Panel className="overflow-hidden p-0">
      <div className="border-b border-border/60 px-5 py-4">
        <h2 className="text-sm font-semibold">Annunci verificati</h2>
        <p className="text-xs text-muted-foreground">
          Dati da portali e fonti integrate — nessun annuncio inventato.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-secondary/30 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Immobile</th>
              <th className="px-4 py-3 font-medium">Zona</th>
              <th className="px-4 py-3 font-medium">Prezzo</th>
              <th className="px-4 py-3 font-medium">€/mq</th>
              <th className="px-4 py-3 font-medium">Fonte</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l.id} className="border-t border-border/40">
                <td className="px-4 py-3">
                  <p className="font-medium">{l.title}</p>
                  <p className="text-xs text-muted-foreground">{l.address}</p>
                  {l.comparisonNote && (
                    <p className="mt-1 text-[10px] text-amber-400/90">
                      {l.comparisonNote}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{l.zone}</td>
                <td className="px-4 py-3">
                  {l.price > 0 ? formatEuro(l.price) : "Non disponibile"}
                </td>
                <td className="px-4 py-3">
                  {l.pricePerSqm > 0
                    ? `${formatEuro(l.pricePerSqm)}/mq`
                    : "Non disponibile"}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {l.source}
                </td>
                <td className="px-4 py-3">
                  {l.sourceUrl && (
                    <a
                      href={l.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      Vedi
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
