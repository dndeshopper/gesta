"use client";

import { useState, useTransition } from "react";
import { LayoutTemplate } from "lucide-react";
import { adminUpdateSiteTemplateAction } from "@/app/admin/site-actions";
import { Panel } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SITE_TEMPLATE_CATALOG } from "@/site-templates/registry";
import type { SiteTemplateId } from "@/site-templates/types";

export function ClientSiteTemplatePicker({
  clientId,
  currentTemplate,
  siteSlug,
}: {
  clientId: string;
  currentTemplate: SiteTemplateId;
  siteSlug: string;
}) {
  const [selected, setSelected] = useState<SiteTemplateId>(currentTemplate);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const meta = SITE_TEMPLATE_CATALOG.find((t) => t.id === selected);

  return (
    <Panel className="p-6">
      <div className="flex items-start gap-3">
        <LayoutTemplate className="mt-0.5 size-5 text-primary" />
        <div className="flex-1">
          <h2 className="text-lg font-semibold">Template grafico</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Scegli il layout del sito pubblico. Per personalizzazioni
            approfondite modifica il codice in{" "}
            <code className="rounded bg-secondary px-1 text-xs">
              {meta?.folder ?? "src/site-templates/"}
            </code>
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <Label htmlFor="site-template">Layout</Label>
        <select
          id="site-template"
          value={selected}
          onChange={(e) =>
            setSelected(e.target.value as SiteTemplateId)
          }
          className="flex h-10 w-full max-w-md rounded-xl border border-input bg-background px-3 text-sm"
        >
          {SITE_TEMPLATE_CATALOG.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        {meta && (
          <p className="text-xs text-muted-foreground">{meta.description}</p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          className="rounded-xl"
          disabled={pending || selected === currentTemplate}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const result = await adminUpdateSiteTemplateAction(
                clientId,
                selected
              );
              if (result.error) setError(result.error);
            });
          }}
        >
          {pending ? "Applicazione..." : "Applica template"}
        </Button>
        <a
          href={`/s/${siteSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline"
        >
          Anteprima sito →
        </a>
      </div>

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      {selected !== currentTemplate && !error && (
        <p className="mt-3 text-xs text-amber-500">
          Clicca &quot;Applica template&quot; per cambiare il layout sul sito
          pubblico.
        </p>
      )}
    </Panel>
  );
}
