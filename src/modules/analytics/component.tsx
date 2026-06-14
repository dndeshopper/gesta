"use client";

import { BarChart3, Bot, Calendar, FileText, Megaphone, Receipt, Star, Users, Zap } from "lucide-react";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import type { ModuleComponentProps } from "@/lib/modules/registry";
import type { AnalyticsSummary } from "@/lib/data/analytics-types";

export default function AnalyticsModule({
  clientName,
  analytics,
}: ModuleComponentProps) {
  const s: AnalyticsSummary = analytics ?? {
    leads: 0,
    appointments: 0,
    aiConversations: 0,
    aiResolved: 0,
    automationsActive: 0,
    reviews: 0,
    avgReviewScore: 0,
    quotes: 0,
    quotesAcceptedValue: 0,
    invoices: 0,
    invoicesPaidValue: 0,
    campaigns: 0,
    campaignsActive: 0,
    ticketsOpen: 0,
  };

  const aiPct =
    s.aiConversations === 0
      ? 0
      : Math.round((s.aiResolved / s.aiConversations) * 100);

  const metrics = [
    { icon: Users, label: "Lead", value: s.leads },
    { icon: Calendar, label: "Appuntamenti", value: s.appointments },
    { icon: Bot, label: "Conversazioni AI", value: s.aiConversations, hint: `${aiPct}% risolte` },
    { icon: Zap, label: "Automazioni attive", value: s.automationsActive },
    { icon: Star, label: "Recensioni", value: s.reviews, hint: `Media ${s.avgReviewScore}/5` },
    { icon: FileText, label: "Preventivi", value: s.quotes, hint: `€${s.quotesAcceptedValue.toFixed(0)} accettati` },
    { icon: Receipt, label: "Fatture", value: s.invoices, hint: `€${s.invoicesPaidValue.toFixed(0)} incassati` },
    { icon: Megaphone, label: "Campagne", value: s.campaigns, hint: `${s.campaignsActive} attive` },
  ];

  return (
    <div>
      <ModuleHeader
        title="Analytics"
        description={`Panoramica attività e performance di ${clientName} — dati reali dal database.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((m) => (
          <Panel key={m.label} hover className="p-5">
            <m.icon className="size-5 text-primary" />
            <p className="mt-3 text-2xl font-bold tabular-nums">{m.value}</p>
            <p className="text-xs text-muted-foreground">{m.label}</p>
            {m.hint && <p className="mt-1 text-xs text-primary/70">{m.hint}</p>}
          </Panel>
        ))}
      </div>

      <Panel className="mt-6 p-5">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <BarChart3 className="size-4 text-primary" />
          Riepilogo
        </h3>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          <li>Ticket aperti: <strong className="text-foreground">{s.ticketsOpen}</strong></li>
          <li>Valore preventivi accettati: <strong className="text-foreground">€{s.quotesAcceptedValue.toFixed(2)}</strong></li>
          <li>Fatturato incassato: <strong className="text-foreground">€{s.invoicesPaidValue.toFixed(2)}</strong></li>
        </ul>
      </Panel>
    </div>
  );
}
