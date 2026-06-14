"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type CitySuggestion = { label: string; key: string };

const MAX_CITIES = 10;

export function CityTagsInput({
  cities,
  onChange,
  disabled,
  id = "city-tags",
}: {
  cities: string[];
  onChange: (cities: string[]) => void;
  disabled?: boolean;
  id?: string;
}) {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (input.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/radar/cities?q=${encodeURIComponent(input.trim())}`
        );
        const data = (await res.json()) as CitySuggestion[];
        setSuggestions(Array.isArray(data) ? data : []);
        setOpen(true);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [input]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function addCity(label: string) {
    setError(null);
    const trimmed = label.trim();
    if (!trimmed) return;

    if (cities.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setError("Città già inserita");
      return;
    }
    if (cities.length >= MAX_CITIES) {
      setError(`Massimo ${MAX_CITIES} città per ricerca`);
      return;
    }

    onChange([...cities, trimmed]);
    setInput("");
    setSuggestions([]);
    setOpen(false);
  }

  async function resolveAndAdd(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const exact = suggestions.find(
      (s) => s.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (exact) {
      addCity(exact.label);
      return;
    }

    try {
      const res = await fetch(
        `/api/radar/cities/resolve?name=${encodeURIComponent(trimmed)}`
      );
      const data = (await res.json()) as { valid: boolean; label?: string };
      if (data.valid && data.label) {
        addCity(data.label);
        return;
      }
    } catch {
      /* ignore */
    }

    setError("Città non riconosciuta. Seleziona un comune dall'elenco.");
  }

  function removeCity(label: string) {
    onChange(cities.filter((c) => c !== label));
    setError(null);
  }

  return (
    <div className="space-y-2" ref={wrapRef}>
      <Label htmlFor={id}>Città *</Label>
      <p className="text-xs text-muted-foreground">
        Aggiungi un comune alla volta — copertura su tutta Italia
      </p>

      {cities.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {cities.map((city) => (
            <span
              key={city}
              className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary"
            >
              <MapPin className="size-3" />
              {city}
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeCity(city)}
                className="rounded-full p-0.5 hover:bg-primary/20"
                aria-label={`Rimuovi ${city}`}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative flex gap-2">
        <Input
          id={id}
          value={input}
          disabled={disabled || cities.length >= MAX_CITIES}
          onChange={(e) => {
            setInput(e.target.value);
            setError(null);
          }}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void resolveAndAdd(input);
            }
          }}
          placeholder="es. Roma, Cuneo, Matera..."
          className="rounded-xl"
          autoComplete="off"
        />
        <Button
          type="button"
          variant="outline"
          className="shrink-0 rounded-xl"
          disabled={disabled || !input.trim() || cities.length >= MAX_CITIES}
          onClick={() => void resolveAndAdd(input)}
        >
          <Plus className="size-4" />
          Aggiungi
        </Button>

        {open && suggestions.length > 0 && (
          <ul
            className={cn(
              "absolute left-0 right-12 top-full z-20 mt-1 max-h-52 overflow-y-auto",
              "rounded-xl border border-border/60 bg-popover py-1 shadow-lg"
            )}
          >
            {suggestions.map((s) => (
              <li key={s.key}>
                <button
                  type="button"
                  className="flex w-full px-3 py-2 text-left text-sm hover:bg-secondary/60"
                  onClick={() => addCity(s.label)}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {loading && (
        <p className="text-xs text-muted-foreground">Ricerca comuni...</p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
