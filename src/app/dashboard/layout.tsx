import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getCurrentUser, isImpersonating } from "@/lib/data/access";
import { getEnabledEntries } from "@/lib/data/modules";
import { getSubscription } from "@/lib/data/metrics";
import { ensureSiteSlug } from "@/lib/data/site-content";
import {
  resolveTrialStatus,
  syncTrialExpiration,
} from "@/lib/data/subscription-lifecycle";
import { getSchemaStatus } from "@/lib/db/schema-status";
import { DashboardShell } from "@/components/dashboard/shell";
import { ImpersonationBanner } from "@/components/dashboard/impersonation-banner";
import { SchemaBanner } from "@/components/dashboard/schema-banner";
import { TrialBanner } from "@/components/dashboard/trial-banner";

export const metadata: Metadata = {
  title: "Dashboard | GESTA",
  description:
    "Piattaforma GESTA — moduli, automazioni e AI per la tua attività.",
};

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) {
    const session = await getSession();
    if (session?.role === "admin") {
      redirect("/admin");
    }
    redirect("/api/auth/clear-session?to=/login?error=sessione");
  }

  await syncTrialExpiration(user.id);

  const [entries, schemaStatus, subscription] = await Promise.all([
    getEnabledEntries(user.id),
    getSchemaStatus().catch(() => ({ ready: true, missing: [] as string[] })),
    getSubscription(user.id),
  ]);

  await ensureSiteSlug(user.id, user.azienda.nomeAttivita).catch(() => {});

  const trial = resolveTrialStatus(subscription);
  const impersonating = await isImpersonating();

  return (
    <DashboardShell
      user={user}
      entries={entries}
      showAdminNav={false}
      impersonating={impersonating}
      banner={
        <>
          {!schemaStatus.ready && <SchemaBanner status={schemaStatus} />}
          {!impersonating && <TrialBanner trial={trial} />}
          {impersonating && (
            <ImpersonationBanner clientName={user.azienda.nomeAttivita} />
          )}
        </>
      }
    >
      {children}
    </DashboardShell>
  );
}
