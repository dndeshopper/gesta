import Link from "next/link";
import { ArrowRight, TrendingUp, CalendarDays, Bot, Zap, Target } from "lucide-react";
import { getCurrentClient } from "@/lib/data/access";
import { getEnabledEntries } from "@/lib/data/service";
import { resolveIcon } from "@/lib/icons";
import { Panel } from "@/components/dashboard/panel";

const stats = [
  { label: "Nuovi lead", value: "24", change: "+6 questa settimana", icon: TrendingUp },
  { label: "Appuntamenti", value: "38", change: "8 oggi", icon: CalendarDays },
  { label: "Conversazioni AI", value: "1.284", change: "92% risolte", icon: Bot },
  { label: "Automazioni attive", value: "7", change: "su 9 disponibili", icon: Zap },
  { label: "Conversioni", value: "18%", change: "+3% vs mese scorso", icon: Target },
];

export default async function DashboardHome() {
  const client = await getCurrentClient();
  const entries = client ? await getEnabledEntries(client.id) : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Ciao, {client?.companyName} 👋
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ecco una panoramica della tua attività.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Panel key={s.label} hover className="p-5">
              <Icon className="size-5 text-primary" />
              <p className="mt-3 text-2xl font-bold tracking-tight">{s.value}</p>
              <p className="text-xs font-medium text-muted-foreground">
                {s.label}
              </p>
              <p className="mt-1 text-xs text-primary/80">{s.change}</p>
            </Panel>
          );
        })}
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">I tuoi moduli</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((e) => {
            const Icon = resolveIcon(e.icon);
            return (
              <Link key={e.slug} href={`/dashboard/${e.slug}`}>
                <Panel hover className="group flex h-full flex-col p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
                      <Icon className="size-5 text-primary" />
                    </div>
                    <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                  <p className="mt-4 font-semibold">{e.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {e.description}
                  </p>
                </Panel>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
