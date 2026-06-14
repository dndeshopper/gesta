import { listGlobalTickets } from "@/lib/data/admin";
import { Panel } from "@/components/dashboard/panel";

export default async function AdminTicketsPage() {
  const rows = await listGlobalTickets();

  return (
    <div>
      <h1 className="text-2xl font-bold">Ticket supporto</h1>
      <Panel className="mt-8 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-muted-foreground">
              <th className="p-3 text-left">Cliente</th>
              <th className="p-3 text-left">Titolo</th>
              <th className="p-3 text-left">Stato</th>
              <th className="p-3 text-left">Priorità</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border/40">
                <td className="p-3">{r.cliente}</td>
                <td className="p-3">{r.titolo}</td>
                <td className="p-3">{r.stato}</td>
                <td className="p-3">{r.priorita}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">
            Nessun ticket. Esegui la migration 0003_admin_rbac.sql se la tabella
            non esiste ancora.
          </p>
        )}
      </Panel>
    </div>
  );
}
