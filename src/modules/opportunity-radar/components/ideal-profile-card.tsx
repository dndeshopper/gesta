"use client";

import { Target } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";

export function IdealProfileCard({ summary }: { summary: string }) {
  return (
    <Panel className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-6">
      <div className="flex items-center gap-2">
        <Target className="size-5 text-primary" />
        <h2 className="text-lg font-semibold">Profilo Cliente Ideale</h2>
      </div>
      <div className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
        {summary.split("\n\n").map((block, i) => (
          <p key={i}>{block}</p>
        ))}
      </div>
    </Panel>
  );
}
