import { Suspense } from "react";
import { listAdminClients } from "@/lib/data/admin";
import { ClientsTable } from "@/components/admin/clients-table";
import { CreateClientForm } from "@/components/admin/create-client-form";

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; plan?: string }>;
}) {
  const sp = await searchParams;
  const clients = await listAdminClients({
    q: sp.q,
    status: sp.status ?? "all",
    plan: sp.plan ?? "all",
  });

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Clienti</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Gestione account registrati sulla piattaforma.
      </p>
      <div className="mt-8 space-y-8">
        <CreateClientForm />
        <Suspense fallback={<p className="text-sm">Caricamento...</p>}>
          <ClientsTable clients={clients} />
        </Suspense>
      </div>
    </div>
  );
}
