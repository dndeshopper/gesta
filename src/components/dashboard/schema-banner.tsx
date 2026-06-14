import { AlertTriangle } from "lucide-react";
import type { SchemaStatus } from "@/lib/db/schema-status";

export function SchemaBanner({ status }: { status: SchemaStatus }) {
  if (status.ready) return null;

  return (
    <div className="flex items-start gap-3 border-b border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-500" />
      <div>
        <p className="font-medium text-amber-200">
          Database da aggiornare per attivare tutti i moduli
        </p>
        <p className="mt-1 text-muted-foreground">
          Esegui nel Supabase SQL Editor:{" "}
          <code className="rounded bg-secondary px-1 text-xs">
            setup-primo-cliente.sql
          </code>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Colonne mancanti: {status.missing.join(", ")}
        </p>
        <p className="mt-2 text-xs">
          Oppure da terminale:{" "}
          <code className="rounded bg-secondary px-1">npm run db:migrate</code>
        </p>
      </div>
    </div>
  );
}
