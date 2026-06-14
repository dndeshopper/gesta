"use client";

import { AlertTriangle, Building2, Shield } from "lucide-react";
import { ModuleHeader, Panel } from "@/components/dashboard/panel";
import { DataTransparencyPanel } from "@/modules/opportunity-radar/components/real-estate/data-transparency-panel";
import { ListingsTable } from "@/modules/opportunity-radar/components/real-estate/listings-table";
import { MarketReportPanel } from "@/modules/opportunity-radar/components/real-estate/market-report-panel";
import { RealEstateSearchForm } from "@/modules/opportunity-radar/components/real-estate/real-estate-search-form";
import { IdealProfileCard } from "@/modules/opportunity-radar/components/ideal-profile-card";
import { useRealEstateRadar } from "@/modules/opportunity-radar/hooks/use-real-estate-radar";
import {
  ACCURACY_FIRST_PRINCIPLE,
  ALLOWED_REAL_ESTATE_SOURCES,
  RADAR_IMMOBILIARE_RULES,
} from "@/modules/opportunity-radar/services/radar-data-policy";
import type { RadarProfile } from "@/modules/opportunity-radar/types";

export function RealEstateRadarView({ profile }: { profile: RadarProfile }) {
  const { loading, error, result, search } = useRealEstateRadar();

  const showResults = !!(result?.available && result.listings.length > 0);
  const showNoResults = result && !result.available && !loading;

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Radar Immobiliare"
        description="Analisi del mercato immobiliare da API dedicate o ricerca web su annunci pubblici."
      />

      <Panel className="border-emerald-500/25 bg-emerald-500/5 p-4">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 size-5 shrink-0 text-emerald-400" />
          <p className="text-sm font-medium text-foreground">
            {ACCURACY_FIRST_PRINCIPLE}
          </p>
        </div>
      </Panel>

      <Panel className="border-primary/20 bg-primary/5 p-5">
        <div className="flex gap-3">
          <Building2 className="size-5 shrink-0 text-primary" />
          <div className="text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Politica dati</p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              {RADAR_IMMOBILIARE_RULES.slice(1).map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <p className="mt-3">Fonti: {ALLOWED_REAL_ESTATE_SOURCES.join(" · ")}</p>
          </div>
        </div>
      </Panel>

      <IdealProfileCard summary={profile.idealProfileSummary} />

      <RealEstateSearchForm loading={loading} onSearch={search} />

      {error && (
        <Panel className="border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Panel>
      )}

      {showNoResults && (
        <Panel className="flex items-start gap-3 border-amber-500/30 bg-amber-500/5 p-5">
          <AlertTriangle className="size-5 shrink-0 text-amber-400" />
          <p className="font-semibold text-amber-100/90">
            {result?.message ?? "Nessun annuncio trovato per questa ricerca."}
          </p>
        </Panel>
      )}

      {showResults && result && (
        <>
          <DataTransparencyPanel meta={result.meta} />
          <MarketReportPanel report={result.marketReport} />
          <ListingsTable listings={result.listings} />
        </>
      )}

      {!result && !loading && !error && (
        <Panel className="p-8 text-center text-sm text-muted-foreground">
          Inserisci una zona e avvia la ricerca. Gli annunci vengono recuperati da
          portali pubblici o da API integrate.
        </Panel>
      )}
    </div>
  );
}
