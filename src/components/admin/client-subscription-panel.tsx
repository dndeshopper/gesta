"use client";

import {
  adminActivateSubscriptionAction,
  adminExtendTrialAction,
} from "@/app/admin/actions";
import type { AdminClientDetail } from "@/lib/data/admin";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/dashboard/panel";

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(`${iso}T12:00:00`).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const statoLabel: Record<string, string> = {
  trial: "Prova gratuita",
  active: "Abbonamento attivo",
  expired: "Prova scaduta",
  cancelled: "Annullato",
};

export function ClientSubscriptionPanel({
  client,
}: {
  client: AdminClientDetail;
}) {
  const sub = client.subscription;

  return (
    <Panel className="p-6">
      <h2 className="font-semibold">Abbonamento e prova</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div>
          <dt className="text-muted-foreground">Registrato il</dt>
          <dd>
            {new Date(client.createdAt).toLocaleDateString("it-IT")}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Stato</dt>
          <dd className="font-medium capitalize">
            {statoLabel[sub?.statoPagamento ?? ""] ?? sub?.statoPagamento ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Scadenza / rinnovo</dt>
          <dd>{formatDate(sub?.prossimoRinnovo ?? null)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Prezzo mensile</dt>
          <dd>
            {sub?.statoPagamento === "trial" || sub?.statoPagamento === "expired"
              ? "Gratis (prova)"
              : `${sub?.prezzoMensile ?? 0}€`}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-2">
        <form action={adminActivateSubscriptionAction}>
          <input type="hidden" name="clientId" value={client.id} />
          <Button type="submit" size="sm" className="rounded-xl">
            Attiva abbonamento pagante
          </Button>
        </form>
        <form action={adminExtendTrialAction}>
          <input type="hidden" name="clientId" value={client.id} />
          <input type="hidden" name="days" value="7" />
          <Button type="submit" size="sm" variant="outline" className="rounded-xl">
            Estendi prova +7 giorni
          </Button>
        </form>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Dopo la scadenza resta attivo solo Il mio sito (vetrina). Attivando
        l&apos;abbonamento si riabilitano tutti i moduli.
      </p>
    </Panel>
  );
}
