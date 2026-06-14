"use client";

import { ModuleHeader } from "@/components/dashboard/panel";
import { DemoDataBanner } from "@/modules/opportunity-radar/components/demo-data-banner";
import { FiltersBar } from "@/modules/opportunity-radar/components/filters-bar";
import { IdealProfileCard } from "@/modules/opportunity-radar/components/ideal-profile-card";
import { InsightSection } from "@/modules/opportunity-radar/components/insight-section";
import { InteriorDesignRadarView } from "@/modules/opportunity-radar/components/interior-design/interior-design-radar-view";
import { OnboardingWizard } from "@/modules/opportunity-radar/components/onboarding-wizard";
import { OpportunityDrawer } from "@/modules/opportunity-radar/components/opportunity-drawer";
import { OpportunityTable } from "@/modules/opportunity-radar/components/opportunity-table";
import { RealEstateRadarView } from "@/modules/opportunity-radar/components/real-estate/real-estate-radar-view";
import { StatsCards } from "@/modules/opportunity-radar/components/stats-cards";
import { useRadar } from "@/modules/opportunity-radar/hooks/use-radar";
import {
  isInteriorDesignProfession,
  isRealEstateProfession,
} from "@/modules/opportunity-radar/services/radar-data-policy";
import type { ModuleComponentProps } from "@/lib/modules/registry";

function onboardingTitle(profession: string | null | undefined): string {
  if (isRealEstateProfession(profession)) return "Radar Immobiliare";
  if (isInteriorDesignProfession(profession)) return "Radar Opportunità Interior Design™";
  return "Radar Opportunità AI";
}

function onboardingDescription(profession: string | null | undefined): string {
  if (isRealEstateProfession(profession)) {
    return "Configura il radar per analizzare il mercato immobiliare con dati reali e verificabili.";
  }
  if (isInteriorDesignProfession(profession)) {
    return "Configura il radar per individuare immobili reali con potenziale per interior design e home staging.";
  }
  return "Configura il radar per individuare opportunità compatibili con il tuo profilo.";
}

export default function OpportunityRadarModule({
  clientName,
}: ModuleComponentProps) {
  const storageKey = `radar-${clientName.replace(/\s+/g, "-").toLowerCase()}`;
  const radar = useRadar(storageKey);
  const profession = radar.profile?.profession;
  const isRealEstate = isRealEstateProfession(profession);
  const isInteriorDesign = isInteriorDesignProfession(profession);

  if (!radar.ready) {
    return (
      <p className="text-sm text-muted-foreground">Caricamento Radar Opportunità...</p>
    );
  }

  if (!radar.profile?.onboardingCompleted) {
    return (
      <div className="space-y-6">
        <ModuleHeader
          title={onboardingTitle(profession)}
          description={onboardingDescription(profession)}
        />
        <OnboardingWizard onComplete={radar.completeOnboarding} />
      </div>
    );
  }

  if (isRealEstate && radar.profile) {
    return <RealEstateRadarView profile={radar.profile} />;
  }

  if (isInteriorDesign && radar.profile) {
    return <InteriorDesignRadarView profile={radar.profile} />;
  }

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Radar Opportunità AI"
        description="L'intelligenza artificiale individua nuove opportunità di business compatibili con il tuo profilo professionale."
      />

      <DemoDataBanner />

      <StatsCards stats={radar.stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <IdealProfileCard summary={radar.profile!.idealProfileSummary} />
        <InsightSection insight={radar.insight} />
      </div>

      <FiltersBar
        filters={radar.filters}
        categories={radar.categories}
        onChange={(patch) => radar.setFilters((f) => ({ ...f, ...patch }))}
      />

      <OpportunityTable
        opportunities={radar.opportunities}
        onView={radar.openOpportunity}
      />

      <OpportunityDrawer
        opportunity={radar.selected}
        onClose={() => radar.setSelectedId(null)}
        onStatusChange={radar.setOpportunityStatus}
      />
    </div>
  );
}
