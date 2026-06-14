import { ModuleHeader } from "@/components/dashboard/panel";
import type { ModuleComponentProps } from "@/lib/modules/registry";

export default function GenericModule({
  slug,
  clientName,
  leads = [],
  appointments = [],
  aiConversations = [],
  automations = [],
}: ModuleComponentProps) {
  return (
    <div>
      <ModuleHeader
        title={slug}
        description={`Modulo ${slug} per ${clientName} — dati dal tuo account.`}
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Stat label="Lead collegati" value={leads.length} />
        <Stat label="Appuntamenti" value={appointments.length} />
        <Stat label="Conversazioni AI" value={aiConversations.length} />
        <Stat label="Automazioni" value={automations.length} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-5">
      <p className="text-xs uppercase text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
    </div>
  );
}
