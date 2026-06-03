import { notFound } from "next/navigation";
import { getCurrentClient } from "@/lib/data/access";
import {
  getEnabledEntries,
  getEnabledModuleIds,
  listAllClients,
  listModules,
} from "@/lib/data/service";
import { AdminPanel } from "@/components/dashboard/admin-panel";

export default async function AdminPage() {
  const current = await getCurrentClient();
  if (!current?.isAdmin) notFound();

  const [clients, modules] = await Promise.all([
    listAllClients(),
    listModules(),
  ]);

  const clientStates = await Promise.all(
    clients.map(async (client) => {
      const [enabledModuleIds, entries] = await Promise.all([
        getEnabledModuleIds(client.id),
        getEnabledEntries(client.id),
      ]);
      const customModules = entries
        .filter((e) => e.isCustom)
        .map((e) => ({ name: e.name, slug: e.slug }));
      return { client, enabledModuleIds, customModules };
    })
  );

  return <AdminPanel clients={clientStates} modules={modules} />;
}
