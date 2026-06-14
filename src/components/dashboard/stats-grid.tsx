import {
  Bot,
  CalendarDays,
  CreditCard,
  TrendingUp,
  Zap,
  Gauge,
} from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import type { DashboardStats, SubscriptionInfo } from "@/lib/data/types";
import type { TrialStatus } from "@/lib/data/subscription-lifecycle";

const emptyHints: Record<string, string> = {
  leads: "Nessun lead ricevuto al momento.",
  appointments: "Nessun appuntamento registrato.",
  ai: "Nessuna conversazione AI ancora.",
  automations: "Nessuna automazione attiva.",
  usage: "Utilizzo AI non ancora disponibile.",
};

export function StatsGrid({
  stats,
  subscription,
  pianoAttivo,
  trial,
}: {
  stats: DashboardStats;
  subscription: SubscriptionInfo | null;
  pianoAttivo: string;
  trial?: TrialStatus;
}) {
  const cards = [
    {
      label: "Lead ricevuti",
      value: stats.leads,
      hint: stats.leads === 0 ? emptyHints.leads : `${stats.leads} totali`,
      icon: TrendingUp,
    },
    {
      label: "Appuntamenti",
      value: stats.appointments,
      hint:
        stats.appointments === 0
          ? emptyHints.appointments
          : `${stats.appointments} in calendario`,
      icon: CalendarDays,
    },
    {
      label: "Conversazioni AI",
      value: stats.aiConversations,
      hint: stats.aiConversations === 0 ? emptyHints.ai : "Dal database",
      icon: Bot,
    },
    {
      label: "Automazioni attive",
      value: stats.automationsActive,
      hint:
        stats.automationsActive === 0
          ? emptyHints.automations
          : `${stats.automationsActive} attive`,
      icon: Zap,
    },
    {
      label: "Utilizzo mensile AI",
      value: stats.aiUsagePercent === 0 ? "0%" : `${stats.aiUsagePercent}%`,
      hint:
        stats.aiConversations === 0
          ? emptyHints.usage
          : "Conversazioni risolte / totali",
      icon: Gauge,
    },
    {
      label: trial?.isTrial ? "Prova gratuita" : "Piano attivo",
      value: trial?.isTrial
        ? `${trial.daysLeft ?? 0} gg`
        : trial?.isExpired
          ? "Scaduta"
          : pianoAttivo,
      hint: trial?.isTrial
        ? `Scade il ${trial.endsAt ? new Date(`${trial.endsAt}T12:00:00`).toLocaleDateString("it-IT") : "—"}`
        : trial?.isExpired
          ? "Solo sito vetrina attivo"
          : subscription
            ? `${subscription.prezzoMensile}€/mese`
            : "Nessun abbonamento",
      icon: CreditCard,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((c) => {
        const Icon = c.icon;
        const displayValue =
          typeof c.value === "number" ? String(c.value) : c.value;
        return (
          <Panel key={c.label} hover className="p-5">
            <Icon className="size-5 text-primary" />
            <p className="mt-3 text-2xl font-bold tracking-tight">
              {displayValue}
            </p>
            <p className="text-xs font-medium text-muted-foreground">
              {c.label}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p>
          </Panel>
        );
      })}
    </div>
  );
}
