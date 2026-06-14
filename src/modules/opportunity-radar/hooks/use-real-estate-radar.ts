"use client";

import { useCallback, useState } from "react";
import type {
  RealEstateRadarResult,
  RealEstateSearchParams,
} from "@/modules/opportunity-radar/types";

export function useRealEstateRadar() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RealEstateRadarResult | null>(null);
  const [lastSearch, setLastSearch] = useState<RealEstateSearchParams | null>(
    null
  );

  const search = useCallback(async (params: RealEstateSearchParams) => {
    setLoading(true);
    setError(null);
    setLastSearch(params);

    try {
      const res = await fetch("/api/radar/real-estate/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      let data: RealEstateRadarResult & { error?: string };
      try {
        data = (await res.json()) as RealEstateRadarResult & { error?: string };
      } catch {
        setError("Risposta del server non valida. Riprova.");
        setResult({
          available: false,
          message: "Errore durante la ricerca.",
          listings: [],
          marketReport: null,
          meta: null,
        });
        return;
      }

      if (!res.ok) {
        setError(data.error ?? "Errore durante la ricerca.");
        setResult({
          available: false,
          message: data.error ?? "Errore durante la ricerca.",
          listings: [],
          marketReport: null,
          meta: null,
        });
        return;
      }

      setResult(data);
    } catch {
      setError("Connessione non riuscita. Verifica la rete e riprova.");
      setResult({
        available: false,
        message: "Errore di connessione.",
        listings: [],
        marketReport: null,
        meta: null,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, result, lastSearch, search };
}
