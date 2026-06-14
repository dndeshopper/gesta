import { listGlobalLeads } from "@/lib/data/admin";
import { Panel } from "@/components/dashboard/panel";

export default async function AdminLeadsPage() {
  const leads = await listGlobalLeads();

  return (
    <div>
      <h1 className="text-2xl font-bold">Lead globali</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Tutti i lead registrati dai clienti ({leads.length}).
      </p>
      <Panel className="mt-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border/60 text-xs uppercase text-muted-foreground">
              <th className="p-3">Cliente</th>
              <th className="p-3">Nome</th>
              <th className="p-3">Email</th>
              <th className="p-3">Stato</th>
              <th className="p-3">Data</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id} className="border-b border-border/40">
                <td className="p-3">{l.cliente}</td>
                <td className="p-3">{l.nome}</td>
                <td className="p-3 text-muted-foreground">{l.email ?? "—"}</td>
                <td className="p-3">{l.stato}</td>
                <td className="p-3 text-muted-foreground">
                  {new Date(l.created_at).toLocaleDateString("it-IT")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leads.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">Nessun lead.</p>
        )}
      </Panel>
    </div>
  );
}
