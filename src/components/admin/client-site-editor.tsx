import { getSiteContentByUser } from "@/lib/data/site-content";
import { SiteEditor } from "@/modules/website/site-editor";
import { Panel } from "@/components/dashboard/panel";
import { ClientSiteTemplatePicker } from "@/components/admin/client-site-template-picker";

export async function AdminClientSiteEditor({
  clientId,
  nomeAttivita,
}: {
  clientId: string;
  nomeAttivita: string;
}) {
  const site = await getSiteContentByUser(clientId);

  if (!site) {
    return (
      <Panel className="p-6 text-sm text-muted-foreground">
        Contenuti sito non disponibili. Esegui{" "}
        <code className="rounded bg-secondary px-1 text-xs">
          setup-primo-cliente.sql
        </code>{" "}
        su Supabase.
      </Panel>
    );
  }

  return (
    <div className="space-y-6">
      <ClientSiteTemplatePicker
        clientId={clientId}
        currentTemplate={site.siteTemplate}
        siteSlug={site.siteSlug}
      />

      <div>
        <h2 className="text-lg font-semibold">Sito vetrina — {nomeAttivita}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Solo tu come admin puoi modificare template, immagini e testi. Il
          cliente vede il sito in sola lettura.
        </p>
        <p className="mt-2 font-mono text-xs text-primary">{site.websiteUrl}</p>
      </div>
      <SiteEditor site={site} adminClientId={clientId} />
    </div>
  );
}
