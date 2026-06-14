import Link from "next/link";
import { adminStopImpersonateAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function ImpersonationBanner({ clientName }: { clientName: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/30 bg-primary/10 px-4 py-2 text-sm">
      <span>
        Stai visualizzando la dashboard di <strong>{clientName}</strong>{" "}
        (modalità impersonificazione).
      </span>
      <div className="flex gap-2">
        <Link
          href="/admin/clienti"
          className="text-xs text-primary hover:underline"
        >
          Torna all&apos;admin
        </Link>
        <form action={adminStopImpersonateAction}>
          <Button type="submit" size="sm" variant="outline" className="h-7 text-xs">
            Esci da impersonificazione
          </Button>
        </form>
      </div>
    </div>
  );
}
