import { listGlobalInvoices } from "@/lib/data/admin";
import { Panel } from "@/components/dashboard/panel";

export default async function AdminInvoicesPage() {
  const rows = await listGlobalInvoices();

  return (
    <div>
      <h1 className="text-2xl font-bold">Fatture</h1>
      <Panel className="mt-8 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-muted-foreground">
              <th className="p-3 text-left">Cliente</th>
              <th className="p-3 text-left">Numero</th>
              <th className="p-3 text-left">Importo</th>
              <th className="p-3 text-left">Stato</th>
              <th className="p-3 text-left">Data</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border/40">
                <td className="p-3">{r.cliente}</td>
                <td className="p-3 font-mono text-xs">{r.numero}</td>
                <td className="p-3">€{Number(r.importo).toFixed(2)}</td>
                <td className="p-3">{r.stato}</td>
                <td className="p-3">{r.data_fattura}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">Nessuna fattura.</p>
        )}
      </Panel>
    </div>
  );
}
