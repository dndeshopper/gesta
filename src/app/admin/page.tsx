import { getPlatformOverview } from "@/lib/data/admin";
import { StatCard } from "@/components/admin/stat-card";

export default async function AdminOverviewPage() {
  const stats = await getPlatformOverview();

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Panoramica</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Statistiche globali della piattaforma (dati da database).
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Clienti totali" value={stats.totalClients} />
        <StatCard label="Clienti attivi" value={stats.activeClients} />
        <StatCard label="Account disattivati" value={stats.disabledClients} />
        <StatCard label="Lead globali" value={stats.totalLeads} />
        <StatCard label="Appuntamenti" value={stats.totalAppointments} />
        <StatCard label="Conversazioni AI" value={stats.totalAiConversations} />
        <StatCard label="Automazioni attive" value={stats.activeAutomations} />
        <StatCard label="Ticket aperti" value={stats.openTickets} />
        <StatCard label="Fatture emesse" value={stats.totalInvoices} />
      </div>
    </div>
  );
}
