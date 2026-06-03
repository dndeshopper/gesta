import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentClient } from "@/lib/data/access";
import { getEnabledEntries, listAllClients } from "@/lib/data/service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = {
  title: "Dashboard | GESTA",
  description: "Piattaforma GESTA — moduli, automazioni e AI per la tua attività.",
};

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const client = await getCurrentClient();
  if (!client) redirect("/");

  const entries = await getEnabledEntries(client.id);

  const demoClients = isSupabaseConfigured
    ? undefined
    : (await listAllClients()).map((c) => ({ id: c.id, name: c.companyName }));

  return (
    <DashboardShell client={client} entries={entries} demoClients={demoClients}>
      {children}
    </DashboardShell>
  );
}
