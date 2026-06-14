import { listGlobalAiConversations } from "@/lib/data/admin";
import { Panel } from "@/components/dashboard/panel";

export default async function AdminAiPage() {
  const rows = await listGlobalAiConversations();

  return (
    <div>
      <h1 className="text-2xl font-bold">Assistenti AI</h1>
      <Panel className="mt-8 space-y-3">
        {rows.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-border/50 p-4 text-sm"
          >
            <p className="font-medium">{r.cliente}</p>
            <p className="mt-1 text-muted-foreground line-clamp-2">
              {r.messaggio ?? "—"}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {r.risolta ? "Risolta" : "Aperta"} ·{" "}
              {new Date(r.created_at).toLocaleString("it-IT")}
            </p>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="text-center text-muted-foreground">Nessuna conversazione.</p>
        )}
      </Panel>
    </div>
  );
}
