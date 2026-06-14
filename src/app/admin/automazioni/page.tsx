import { listGlobalAutomations } from "@/lib/data/admin";
import { Panel } from "@/components/dashboard/panel";

export default async function AdminAutomationsPage() {
  const rows = await listGlobalAutomations();

  return (
    <div>
      <h1 className="text-2xl font-bold">Automazioni</h1>
      <Panel className="mt-8 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-muted-foreground">
              <th className="p-3 text-left">Cliente</th>
              <th className="p-3 text-left">Nome</th>
              <th className="p-3 text-left">Attiva</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border/40">
                <td className="p-3">{r.cliente}</td>
                <td className="p-3">{r.nome}</td>
                <td className="p-3">{r.attiva ? "Sì" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">
            Nessuna automazione.
          </p>
        )}
      </Panel>
    </div>
  );
}
