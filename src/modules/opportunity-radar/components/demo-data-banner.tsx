"use client";

import { Info } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import { DEMO_DATA_LABEL } from "@/modules/opportunity-radar/services/radar-data-policy";

export function DemoDataBanner() {
  return (
    <Panel className="flex items-start gap-3 border-amber-500/25 bg-amber-500/5 p-4">
      <Info className="mt-0.5 size-5 shrink-0 text-amber-400" />
      <p className="text-sm text-muted-foreground">{DEMO_DATA_LABEL}</p>
    </Panel>
  );
}
