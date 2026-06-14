"use client";

import { Brain } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import type { RadarInsight } from "@/modules/opportunity-radar/types";

export function InsightSection({ insight }: { insight: RadarInsight }) {
  return (
    <Panel className="border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-transparent p-6">
      <div className="flex items-center gap-2">
        <Brain className="size-5 text-violet-400" />
        <h2 className="text-lg font-semibold">{insight.title}</h2>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{insight.body}</p>
      <p className="mt-3 rounded-xl bg-secondary/40 px-4 py-3 text-sm">
        <span className="font-medium text-foreground">Consiglio: </span>
        {insight.recommendation}
      </p>
    </Panel>
  );
}
