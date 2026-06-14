import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser, isImpersonating } from "@/lib/data/access";
import { getEnabledEntries } from "@/lib/data/modules";
import {
  getDashboardStats,
  getInvoices,
  getSubscription,
} from "@/lib/data/metrics";
import { resolveIcon } from "@/lib/icons";
import { Panel } from "@/components/dashboard/panel";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { OnboardingChecklist } from "@/components/dashboard/onboarding-checklist";
import { getOnboardingChecklist } from "@/lib/data/onboarding";
import {
  resolveTrialStatus,
  syncTrialExpiration,
} from "@/lib/data/subscription-lifecycle";

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function DashboardHome() {
  const user = await getCurrentUser();
  if (!user) return null;

  await syncTrialExpiration(user.id);

  const impersonating = await isImpersonating();

  const [entries, stats, subscription, invoices, onboarding] =
    await Promise.all([
      getEnabledEntries(user.id),
      getDashboardStats(user.id),
      getSubscription(user.id),
      getInvoices(user.id),
      getOnboardingChecklist(user.id, {
        includeSiteEditing: impersonating,
      }),
    ]);

  const trial = resolveTrialStatus(subscription);

  const prossimaFattura = trial.isTrial
    ? `Fine prova: ${formatDate(subscription?.prossimoRinnovo ?? null)}`
    : subscription?.prossimoRinnovo
      ? formatDate(subscription.prossimoRinnovo)
      : "Nessuna fattura programmata";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Ciao, {user.azienda.nomeAttivita}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Codice cliente:{" "}
          <span className="font-mono text-foreground">
            {user.codiceCliente}
          </span>
        </p>
      </div>

      <OnboardingChecklist
        items={onboarding.items}
        completed={onboarding.completed}
        total={onboarding.total}
      />

      <StatsGrid
        stats={stats}
        subscription={subscription}
        pianoAttivo={user.pianoAttivo}
        trial={trial}
      />

      <Panel className="p-5">
        <p className="text-xs font-medium text-muted-foreground">
          Prossima fattura
        </p>
        <p className="mt-2 text-lg font-semibold">{prossimaFattura}</p>
        {invoices.length === 0 && (
          <p className="mt-1 text-xs text-muted-foreground">
            Nessuna fattura emessa. Lo storico sarà disponibile in Abbonamento.
          </p>
        )}
        <Link
          href="/dashboard/abbonamento"
          className="mt-3 inline-flex text-sm text-primary hover:underline"
        >
          Gestisci abbonamento →
        </Link>
      </Panel>

      <div>
        <h2 className="mb-4 text-lg font-semibold">I tuoi moduli</h2>
        {entries.length === 0 ? (
          <Panel className="p-6 text-sm text-muted-foreground">
            Nessun modulo attivo sul tuo account. Contatta il supporto GESTA.
          </Panel>
        ) : (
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
        )}
      </div>
    </div>
  );
}
