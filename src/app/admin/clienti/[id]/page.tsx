import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminClientDetail } from "@/lib/data/admin";
import { ClientEditForm } from "@/components/admin/client-edit-form";
import { ClientModulesManager } from "@/components/admin/client-modules-manager";
import { ClientSubscriptionPanel } from "@/components/admin/client-subscription-panel";
import { adminImpersonateFormAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { listModules } from "@/lib/data/modules";
import { getEnabledModuleIds } from "@/lib/data/modules";
import { AdminClientSiteEditor } from "@/components/admin/client-site-editor";

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [client, modules, enabledIds] = await Promise.all([
    getAdminClientDetail(id),
    listModules(),
    getEnabledModuleIds(id),
  ]);

  if (!client) notFound();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/clienti"
            className="text-xs text-muted-foreground hover:text-primary"
          >
            ← Clienti
          </Link>
          <h1 className="mt-2 text-2xl font-bold">{client.nomeAttivita}</h1>
          <p className="font-mono text-sm text-muted-foreground">
            {client.codiceCliente}
          </p>
        </div>
        <form action={adminImpersonateFormAction}>
          <input type="hidden" name="clientId" value={id} />
          <Button type="submit" variant="outline" className="rounded-xl">
            Visualizza dashboard cliente
          </Button>
        </form>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ClientEditForm client={client} />
        <ClientSubscriptionPanel client={client} />
      </div>

      <div className="mt-8">
        <AdminClientSiteEditor clientId={id} nomeAttivita={client.nomeAttivita} />
      </div>

      <div className="mt-8">
        <ClientModulesManager
          clientId={id}
          modules={modules}
          enabledModuleIds={enabledIds}
        />
      </div>
    </div>
  );
}
