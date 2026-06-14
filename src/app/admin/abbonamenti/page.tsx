import { listGlobalSubscriptions } from "@/lib/data/admin";
import { Panel } from "@/components/dashboard/panel";

export default async function AdminSubscriptionsPage() {
  const rows = await listGlobalSubscriptions();

  return (
    <div>
      <h1 className="text-2xl font-bold">Abbonamenti</h1>
      <Panel className="mt-8 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-muted-foreground">
              <th className="p-3 text-left">Cliente</th>
              <th className="p-3 text-left">Piano</th>
              <th className="p-3 text-left">Prezzo</th>
              <th className="p-3 text-left">Stato</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border/40">
                <td className="p-3">{r.cliente}</td>
                <td className="p-3 capitalize">{r.piano}</td>
                <td className="p-3">€{Number(r.prezzo_mensile).toFixed(2)}</td>
                <td className="p-3">{r.stato_pagamento}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">
            Nessun abbonamento.
          </p>
        )}
      </Panel>
    </div>
  );
}
