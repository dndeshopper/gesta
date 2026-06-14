"use client";

import Link from "next/link";
import { ExternalLink, Globe, Monitor } from "lucide-react";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { DomainConnect } from "@/modules/website/domain-connect";
import { SiteEditor } from "@/modules/website/site-editor";
import { SiteViewer } from "@/modules/website/site-viewer";
import type { ModuleComponentProps } from "@/lib/modules/registry";
import type { DomainStatus } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/site-content";

function slugifySubdomain(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function WebsiteModule({
  clientName,
  websiteUrl,
  customDomain = null,
  domainStatus = "not_connected",
  siteContent,
  canEditSite = false,
}: ModuleComponentProps) {
  const site = siteContent as SiteContent | null | undefined;
  const previewUrl = site?.websiteUrl ?? websiteUrl ?? "/";
  const displayUrl = previewUrl.replace(/\/$/, "");
  const gestaSubdomain = `${slugifySubdomain(clientName)}.gesta.app`;
  const publicUrl =
    domainStatus === "connected" && customDomain
      ? `https://${customDomain}`
      : displayUrl;

  const iframeSrc = `${displayUrl}${displayUrl.includes("?") ? "&" : "?"}preview=${Date.now()}`;

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Il mio sito"
        description={
          canEditSite
            ? `Editor sito per ${clientName}. Pubblica su ${displayUrl}`
            : `Il tuo sito vetrina è online su ${displayUrl}. Contenuti e grafiche gestiti da GESTA.`
        }
      />

      {site ? (
        canEditSite ? (
          <SiteEditor site={site} />
        ) : (
          <SiteViewer site={site} />
        )
      ) : (
        <Panel className="p-5 text-sm text-muted-foreground">
          Caricamento contenuti sito...
        </Panel>
      )}

      {canEditSite && (
        <DomainConnect
          clientName={clientName}
          customDomain={customDomain}
          domainStatus={domainStatus as DomainStatus}
          gestaSubdomain={gestaSubdomain}
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button asChild className="gesta-glow rounded-xl">
          <Link href={publicUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="size-4" />
            Apri il sito
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Panel className="p-5">
          <Globe className="size-5 text-primary" />
          <p className="mt-3 text-sm font-medium">URL pubblico</p>
          <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
            {publicUrl}
          </p>
        </Panel>
        <Panel className="p-5">
          <Monitor className="size-5 text-primary" />
          <p className="mt-3 text-sm font-medium">Slug sito</p>
          <p className="mt-1 font-mono text-xs text-primary">
            {site?.siteSlug ?? "—"}
          </p>
        </Panel>
      </div>

      <Panel className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <p className="text-sm font-medium">Anteprima live</p>
          <span className="text-xs text-muted-foreground">
            Aggiorna dopo ogni salvataggio
          </span>
        </div>
        <div className="relative aspect-[16/10] w-full bg-background">
          <iframe
            title={`Anteprima sito ${clientName}`}
            src={iframeSrc}
            className="absolute inset-0 size-full border-0"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        </div>
      </Panel>
    </div>
  );
}
