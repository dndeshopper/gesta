import { getCurrentUser } from "@/lib/data/access";
import { getInvoices, getSubscription } from "@/lib/data/metrics";
import {
  resolveTrialStatus,
  syncTrialExpiration,
} from "@/lib/data/subscription-lifecycle";
import { Panel } from "@/components/dashboard/panel";

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatEuro(amount: number): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default async function AbbonamentoPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  await syncTrialExpiration(user.id);

  const [subscription, invoices] = await Promise.all([
    getSubscription(user.id),
    getInvoices(user.id),
  ]);

  const trial = resolveTrialStatus(subscription);
  const statoLabel: Record<string, string> = {
    trial: "Prova gratuita",
    active: "Attivo",
    expired: "Prova scaduta",
    cancelled: "Annullato",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Abbonamento</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Piano, pagamenti e fatture del tuo account ({user.codiceCliente}).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Piano attivo
          </p>
          <p className="mt-2 text-2xl font-bold capitalize">
            {subscription?.piano ?? user.pianoAttivo}
          </p>
          {!subscription && (
            <p className="mt-2 text-sm text-muted-foreground">
              Nessun record abbonamento nel database. Contatta il supporto.
            </p>
          )}
        </Panel>

        <Panel className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Prezzo mensile
          </p>
          <p className="mt-2 text-2xl font-bold">
            {trial.isTrial || trial.isExpired
              ? "Gratis"
              : subscription
                ? formatEuro(subscription.prezzoMensile)
                : "—"}
            {subscription && !trial.isTrial && !trial.isExpired && (
              <span className="text-base font-normal text-muted-foreground">
                /mese
              </span>
            )}
          </p>
        </Panel>

        <Panel className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Stato pagamento
          </p>
          <p className="mt-2 text-lg font-semibold">
            {statoLabel[subscription?.statoPagamento ?? ""] ??
              subscription?.statoPagamento ??
              "—"}
          </p>
        </Panel>

        <Panel className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {trial.isTrial ? "Fine prova gratuita" : "Prossimo rinnovo"}
          </p>
          <p className="mt-2 text-lg font-semibold">
            {formatDate(subscription?.prossimoRinnovo ?? null)}
          </p>
          {trial.isExpired && (
            <p className="mt-2 text-sm text-muted-foreground">
              Contatta GESTA per attivare l&apos;abbonamento e riattivare CRM,
              Booking e AI Assistant.
            </p>
          )}
          {!subscription?.prossimoRinnovo && (
            <p className="mt-1 text-xs text-muted-foreground">
              Data non ancora disponibile.
            </p>
          )}
        </Panel>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Storico fatture</h2>
        {invoices.length === 0 ? (
          <Panel className="p-6 text-sm text-muted-foreground">
            Nessuna fattura emessa al momento.
          </Panel>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border/60">
            <table className="w-full text-sm">
              <thead className="bg-secondary/40 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Numero</th>
                  <th className="px-4 py-3 font-medium">Data</th>
                  <th className="px-4 py-3 font-medium">Importo</th>
                  <th className="px-4 py-3 font-medium">Stato</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="border-t border-border/40 bg-card/40"
                  >
                    <td className="px-4 py-3 font-medium">{inv.numero}</td>
                    <td className="px-4 py-3">
                      {formatDate(inv.dataFattura)}
                    </td>
                    <td className="px-4 py-3">{formatEuro(inv.importo)}</td>
                    <td className="px-4 py-3 capitalize">{inv.stato}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
