"use client";

import { useCallback, useState } from "react";
import type {
  InteriorDesignRadarResult,
  InteriorDesignSearchParams,
} from "@/modules/opportunity-radar/types";

export function useInteriorDesignRadar() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InteriorDesignRadarResult | null>(null);

  const search = useCallback(async (params: InteriorDesignSearchParams) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/radar/interior-design/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      let data: InteriorDesignRadarResult & { error?: string };
      try {
        data = (await res.json()) as InteriorDesignRadarResult & { error?: string };
      } catch {
        setError("Risposta del server non valida. Riprova.");
        setResult({
          available: false,
          message: "Errore durante la ricerca.",
          properties: [],
          meta: null,
        });
        return;
      }

      if (!res.ok) {
        setError(data.error ?? "Errore durante la ricerca.");
        setResult({
          available: false,
          message: data.error ?? "Errore durante la ricerca.",
          properties: [],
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
        properties: [],
        meta: null,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, result, search };
}
