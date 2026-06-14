import { Lock } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import type { SiteContent } from "@/lib/data/site-content";

export function SiteViewer({ site }: { site: SiteContent }) {
  return (
    <Panel className="p-5">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 size-5 shrink-0 text-primary" />
        <div>
          <p className="font-medium">Sito gestito da GESTA</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Template, grafiche e contenuti del sito vetrina sono curati dal
            nostro team. Puoi visualizzare il sito e usarlo con i moduli
            operativi (CRM, Booking, AI). Per modifiche al design contatta il
            supporto.
          </p>
        </div>
      </div>
      <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Titolo</dt>
          <dd className="font-medium">{site.heroTitolo}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Categoria</dt>
          <dd>{site.categoria ?? "—"}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Sottotitolo</dt>
          <dd>{site.heroSottotitolo}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Servizi</dt>
          <dd>{site.servizi.length} configurati</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Contatto</dt>
          <dd>{site.telefono ?? site.email ?? "—"}</dd>
        </div>
      </dl>
    </Panel>
  );
}
