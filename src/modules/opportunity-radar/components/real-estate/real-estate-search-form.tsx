"use client";

import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel } from "@/components/dashboard/panel";
import { CityTagsInput } from "@/modules/opportunity-radar/components/city-tags-input";
import { PRIVATE_SELLERS_ONLY_NOTE } from "@/modules/opportunity-radar/services/radar-data-policy";
import type { RealEstateSearchParams } from "@/modules/opportunity-radar/types";
import { useState } from "react";

export function RealEstateSearchForm({
  loading,
  onSearch,
}: {
  loading: boolean;
  onSearch: (params: RealEstateSearchParams) => void;
}) {
  const [cities, setCities] = useState<string[]>([]);
  const [prezzoMin, setPrezzoMin] = useState("");
  const [prezzoMax, setPrezzoMax] = useState("");
  const [superficieMin, setSuperficieMin] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cities.length === 0) {
      setFormError("Aggiungi almeno una città");
      return;
    }
    setFormError(null);
    onSearch({
      citta: cities,
      tipo: "Appartamento",
      prezzoMin: prezzoMin ? Number(prezzoMin) : undefined,
      prezzoMax: prezzoMax ? Number(prezzoMax) : undefined,
      superficieMin: superficieMin ? Number(superficieMin) : undefined,
    });
  }

  return (
    <Panel className="p-5">
      <h2 className="text-sm font-semibold">Ricerca mercato immobiliare</h2>
      <p className="mt-1 text-xs text-muted-foreground">{PRIVATE_SELLERS_ONLY_NOTE}</p>
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3">
          <CityTagsInput
            cities={cities}
            onChange={setCities}
            disabled={loading}
            id="re-cities"
          />
        </div>
        <div className="space-y-1">
          <Label>Tipologia</Label>
          <Input value="Appartamento (solo privati)" disabled className="rounded-xl" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="re-min">Prezzo min. €</Label>
          <Input
            id="re-min"
            type="number"
            min={0}
            value={prezzoMin}
            onChange={(e) => setPrezzoMin(e.target.value)}
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="re-max">Prezzo max. €</Label>
          <Input
            id="re-max"
            type="number"
            min={0}
            value={prezzoMax}
            onChange={(e) => setPrezzoMax(e.target.value)}
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="re-mq">Superficie min. mq</Label>
          <Input
            id="re-mq"
            type="number"
            min={0}
            value={superficieMin}
            onChange={(e) => setSuperficieMin(e.target.value)}
            className="rounded-xl"
          />
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-3">
          {formError && (
            <p className="text-xs text-destructive">{formError}</p>
          )}
          <Button
            type="submit"
            className="gesta-glow w-fit rounded-xl"
            disabled={loading || cities.length === 0}
          >
            <Search className="size-4" />
            {loading
              ? "Analisi in corso..."
              : cities.length > 1
                ? `Cerca in ${cities.length} città`
                : "Cerca appartamenti da privati"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
