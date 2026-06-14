"use client";

import { Euro, Radar, Target, TrendingUp } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import { formatEuro } from "@/modules/opportunity-radar/services/ai-scoring-engine";
import type { RadarStats } from "@/modules/opportunity-radar/types";

export function StatsCards({ stats }: { stats: RadarStats }) {
  const cards = [
    {
      icon: Radar,
      label: "Opportunità trovate oggi",
      value: String(stats.foundToday),
    },
    {
      icon: Target,
      label: "Alta priorità",
      value: String(stats.highPriority),
    },
    {
      icon: Euro,
      label: "Budget potenziale totale",
      value: formatEuro(stats.totalBudget),
    },
    {
      icon: TrendingUp,
      label: "Compatibilità media",
      value: `${stats.avgConversion}%`,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ icon: Icon, label, value }) => (
        <Panel key={label} hover className="p-5">
          <Icon className="size-5 text-primary" />
          <p className="mt-3 text-2xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </Panel>
      ))}
    </div>
  );
}
