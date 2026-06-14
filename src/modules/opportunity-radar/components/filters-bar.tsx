"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { RadarFilters } from "@/modules/opportunity-radar/types";
import { Panel } from "@/components/dashboard/panel";

export function FiltersBar({
  filters,
  categories,
  onChange,
}: {
  filters: RadarFilters;
  categories: string[];
  onChange: (patch: Partial<RadarFilters>) => void;
}) {
  return (
    <Panel className="p-4">
      <div className="grid gap-4 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cerca opportunità..."
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            className="rounded-xl pl-9"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Categoria</Label>
          <select
            value={filters.categoria}
            onChange={(e) => onChange({ categoria: e.target.value })}
            className="h-10 w-full rounded-xl border border-border/60 bg-background px-3 text-sm"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "tutte" ? "Tutte" : c}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Score min.</Label>
          <Input
            type="number"
            min={0}
            max={100}
            value={filters.scoreMin || ""}
            onChange={(e) =>
              onChange({ scoreMin: Number(e.target.value) || 0 })
            }
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Compatibilità min.</Label>
          <Input
            type="number"
            min={0}
            max={100}
            value={filters.compatibilitaMin || ""}
            onChange={(e) =>
              onChange({ compatibilitaMin: Number(e.target.value) || 0 })
            }
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Budget min. €</Label>
          <Input
            type="number"
            min={0}
            value={filters.budgetMin || ""}
            onChange={(e) =>
              onChange({ budgetMin: Number(e.target.value) || 0 })
            }
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Stato</Label>
          <select
            value={filters.stato}
            onChange={(e) => onChange({ stato: e.target.value })}
            className="h-10 w-full rounded-xl border border-border/60 bg-background px-3 text-sm"
          >
            <option value="tutti">Tutti</option>
            <option value="nuova">Nuova</option>
            <option value="visualizzata">Visualizzata</option>
            <option value="salvata">Salvata</option>
            <option value="contattata">Contattata</option>
            <option value="ignorata">Ignorata</option>
            <option value="convertita">Convertita</option>
          </select>
        </div>
      </div>
    </Panel>
  );
}
