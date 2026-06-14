"use client";

import { useState } from "react";
import { AlertTriangle, Palette, Shield } from "lucide-react";
import { ModuleHeader, Panel } from "@/components/dashboard/panel";
import { DataTransparencyPanel } from "@/modules/opportunity-radar/components/real-estate/data-transparency-panel";
import { IdealProfileCard } from "@/modules/opportunity-radar/components/ideal-profile-card";
import { InteriorDesignPropertyDrawer } from "@/modules/opportunity-radar/components/interior-design/interior-design-property-drawer";
import { InteriorDesignResults } from "@/modules/opportunity-radar/components/interior-design/interior-design-results";
import { InteriorDesignSearchForm } from "@/modules/opportunity-radar/components/interior-design/interior-design-search-form";
import { useInteriorDesignRadar } from "@/modules/opportunity-radar/hooks/use-interior-design-radar";
import {
  ACCURACY_FIRST_PRINCIPLE,
  ALLOWED_REAL_ESTATE_SOURCES,
  RADAR_INTERIOR_DESIGN_RULES,
} from "@/modules/opportunity-radar/services/radar-data-policy";
import type {
  InteriorDesignProperty,
  RadarProfile,
} from "@/modules/opportunity-radar/types";

export function InteriorDesignRadarView({ profile }: { profile: RadarProfile }) {
  const { loading, error, result, search } = useInteriorDesignRadar();
  const [selected, setSelected] = useState<InteriorDesignProperty | null>(null);

  const showResults = !!(result?.available && result.properties.length > 0);
  const showUnavailable = result && !result.available && !loading;

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Radar Opportunità Interior Design™"
        description="Individua immobili reali con elevato potenziale per redesign, home staging e valorizzazione."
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
          <Palette className="size-5 shrink-0 text-primary" />
          <div className="text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Criteri di analisi</p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              {RADAR_INTERIOR_DESIGN_RULES.slice(1).map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>
      </Panel>

      <IdealProfileCard summary={profile.idealProfileSummary} />

      <InteriorDesignSearchForm loading={loading} onSearch={search} />

      {error && (
        <Panel className="border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Panel>
      )}

      {showUnavailable && (
        <Panel className="flex items-start gap-3 border-amber-500/30 bg-amber-500/5 p-5">
          <AlertTriangle className="size-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold text-amber-100/90">
              {result?.message ?? "Nessun annuncio trovato per questa ricerca."}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Prova con un&apos;altra zona o tipologia. Fonti:{" "}
              {ALLOWED_REAL_ESTATE_SOURCES.join(" · ")}
            </p>
          </div>
        </Panel>
      )}

      {showResults && result && (
        <>
          <DataTransparencyPanel meta={result.meta} />
          <InteriorDesignResults
            properties={result.properties}
            onSelect={setSelected}
          />
        </>
      )}

      {!result && !loading && !error && (
        <Panel className="p-8 text-center text-sm text-muted-foreground">
          Cerca una zona per individuare immobili reali con potenziale interior
          design da portali pubblici o API integrate.
        </Panel>
      )}

      <InteriorDesignPropertyDrawer
        property={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
