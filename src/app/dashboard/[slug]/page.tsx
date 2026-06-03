import { notFound } from "next/navigation";
import { getCurrentClient } from "@/lib/data/access";
import { getEnabledSlugs } from "@/lib/data/service";
import { ModuleRenderer } from "@/components/dashboard/module-renderer";

export default async function ModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const client = await getCurrentClient();
  if (!client) notFound();

  // Access control: a client can only open modules assigned to it,
  // even when typing the URL manually.
  const enabled = await getEnabledSlugs(client.id);
  if (!enabled.has(slug)) notFound();

  return <ModuleRenderer slug={slug} clientName={client.companyName} />;
}
