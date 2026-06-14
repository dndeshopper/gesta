"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { discoverOpportunities } from "@/modules/opportunity-radar/services/ai-lead-discovery";
import { usesVerifiedPropertyDataOnly } from "@/modules/opportunity-radar/services/radar-data-policy";
import { generateIdealProfileSummary } from "@/modules/opportunity-radar/services/ai-ideal-customer-profile";
import {
  computeRadarStats,
  filterOpportunities,
} from "@/modules/opportunity-radar/services/ai-opportunity-analyzer";
import { generateInsight } from "@/modules/opportunity-radar/services/ai-recommendation-engine";
import {
  loadLearningEvents,
  loadOpportunities,
  loadRadarProfile,
  saveOpportunities,
  saveRadarProfile,
  trackLearningEvent,
  updateOpportunityStatus,
} from "@/modules/opportunity-radar/store/radar-store";
import type {
  Opportunity,
  RadarFilters,
  RadarProfile,
} from "@/modules/opportunity-radar/types";

const DEFAULT_FILTERS: RadarFilters = {
  search: "",
  categoria: "tutte",
  compatibilitaMin: 0,
  scoreMin: 0,
  budgetMin: 0,
  stato: "tutti",
  dataDa: "",
};

export function useRadar(storageKey: string) {
  const [profile, setProfile] = useState<RadarProfile | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [filters, setFilters] = useState<RadarFilters>(DEFAULT_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [learningEvents, setLearningEvents] = useState(
    () => [] as ReturnType<typeof loadLearningEvents>
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = loadRadarProfile(storageKey);
    const stored = loadOpportunities(storageKey);
    const discovered = discoverOpportunities(p);
    const verifiedOnly = usesVerifiedPropertyDataOnly(p?.profession);

    setProfile(p);
    if (verifiedOnly) {
      setOpportunities([]);
      saveOpportunities(storageKey, []);
    } else {
      setOpportunities(stored ?? discovered);
      if (!stored) saveOpportunities(storageKey, discovered);
    }
    setLearningEvents(loadLearningEvents(storageKey));
    setReady(true);
  }, [storageKey]);

  const filtered = useMemo(
    () => filterOpportunities(opportunities, filters),
    [opportunities, filters]
  );

  const stats = useMemo(() => computeRadarStats(opportunities), [opportunities]);
  const insight = useMemo(
    () => generateInsight(opportunities, learningEvents),
    [opportunities, learningEvents]
  );

  const categories = useMemo(
    () => ["tutte", ...new Set(opportunities.map((o) => o.categoria))],
    [opportunities]
  );

  const selected = useMemo(
    () => opportunities.find((o) => o.id === selectedId) ?? null,
    [opportunities, selectedId]
  );

  const persistProfile = useCallback(
    (next: RadarProfile) => {
      saveRadarProfile(storageKey, next);
      setProfile(next);
    },
    [storageKey]
  );

  const completeOnboarding = useCallback(
    (draft: Omit<RadarProfile, "onboardingCompleted" | "idealProfileSummary">) => {
      const summary = generateIdealProfileSummary({
        ...draft,
        onboardingCompleted: true,
        idealProfileSummary: "",
      });
      const next: RadarProfile = {
        ...draft,
        onboardingCompleted: true,
        idealProfileSummary: summary,
      };
      persistProfile(next);
      const opps = discoverOpportunities(next);
      saveOpportunities(storageKey, opps);
      setOpportunities(opps);
    },
    [persistProfile, storageKey]
  );

  const openOpportunity = useCallback(
    (id: string) => {
      setSelectedId(id);
      trackLearningEvent(storageKey, id, "viewed");
      setLearningEvents(loadLearningEvents(storageKey));
      const next = updateOpportunityStatus(storageKey, id, "visualizzata");
      setOpportunities(next);
    },
    [storageKey]
  );

  const setOpportunityStatus = useCallback(
    (id: string, stato: Opportunity["stato"], learn?: Parameters<typeof trackLearningEvent>[2]) => {
      if (learn) {
        trackLearningEvent(storageKey, id, learn);
        setLearningEvents(loadLearningEvents(storageKey));
      }
      const next = updateOpportunityStatus(storageKey, id, stato);
      setOpportunities(next);
    },
    [storageKey]
  );

  return {
    ready,
    profile,
    opportunities: filtered,
    allOpportunities: opportunities,
    filters,
    setFilters,
    stats,
    insight,
    categories,
    selected,
    selectedId,
    setSelectedId,
    openOpportunity,
    completeOnboarding,
    setOpportunityStatus,
    persistProfile,
  };
}

export type UseRadarReturn = ReturnType<typeof useRadar>;
