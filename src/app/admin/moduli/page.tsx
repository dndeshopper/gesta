import {
  getEnabledModuleIds,
  listAllUsersForAdmin,
  listCatalogModules,
  listModules,
} from "@/lib/data/modules";
import { AdminPanel } from "@/components/dashboard/admin-panel";
import { ModuleCatalogPanel } from "@/components/admin/module-catalog-panel";

export default async function AdminModulesPage() {
  const [catalog, users, assignableModules] = await Promise.all([
    listCatalogModules(),
    listAllUsersForAdmin(),
    listModules(),
  ]);

  const userStates = await Promise.all(
    users.map(async (user) => {
      const enabledModuleIds = await getEnabledModuleIds(user.id);
      return { user, enabledModuleIds };
    })
  );

  return (
    <div className="space-y-12">
      <ModuleCatalogPanel catalog={catalog} />

      <div className="border-t border-border/60 pt-10">
        <AdminPanel users={userStates} modules={assignableModules} />
      </div>
    </div>
  );
}
