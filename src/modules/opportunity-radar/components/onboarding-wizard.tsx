"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PROFESSIONS,
  SPECIALIZATIONS_BY_PROFESSION,
} from "@/modules/opportunity-radar/data/profession-options";
import type { BestClient, Profession } from "@/modules/opportunity-radar/types";
import { cn } from "@/lib/utils";

type Draft = {
  profession: Profession | null;
  specializations: string[];
  idealClientDescription: string;
  bestClients: BestClient[];
};

export function OnboardingWizard({
  onComplete,
}: {
  onComplete: (draft: Draft) => void;
}) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft>({
    profession: null,
    specializations: [],
    idealClientDescription: "",
    bestClients: [],
  });

  const specs =
    draft.profession ? SPECIALIZATIONS_BY_PROFESSION[draft.profession] : [];

  function toggleSpec(label: string) {
    setDraft((d) => ({
      ...d,
      specializations: d.specializations.includes(label)
        ? d.specializations.filter((s) => s !== label)
        : [...d.specializations, label],
    }));
  }

  function addClient() {
    setDraft((d) => ({
      ...d,
      bestClients: [
        ...d.bestClients,
        {
          id: crypto.randomUUID(),
          nome: "",
          settore: "",
          valoreProgetto: "",
          note: "",
        },
      ],
    }));
  }

  function updateClient(id: string, patch: Partial<BestClient>) {
    setDraft((d) => ({
      ...d,
      bestClients: d.bestClients.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  }

  function removeClient(id: string) {
    setDraft((d) => ({
      ...d,
      bestClients: d.bestClients.filter((c) => c.id !== id),
    }));
  }

  const canNext =
    (step === 1 && draft.profession) ||
    (step === 2 && draft.specializations.length > 0) ||
    (step === 3 && draft.idealClientDescription.trim().length > 10) ||
    step === 4;

  return (
    <Panel className="mx-auto max-w-2xl p-6 sm:p-8">
      <div className="mb-8 flex gap-2">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              s <= step ? "bg-primary" : "bg-secondary"
            )}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Qual è la tua professione?</h2>
          <p className="text-sm text-muted-foreground">
            Il radar personalizzerà le opportunità in base al tuo profilo.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {PROFESSIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    profession: p.id,
                    specializations: [],
                  }))
                }
                className={cn(
                  "rounded-xl border px-4 py-3 text-left text-sm transition",
                  draft.profession === p.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border/60 hover:border-primary/40"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Specializzazione</h2>
          <p className="text-sm text-muted-foreground">
            Seleziona i segmenti su cui vuoi concentrarti.
          </p>
          <div className="flex flex-wrap gap-2">
            {specs.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => toggleSpec(label)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition",
                  draft.specializations.includes(label)
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border/60 hover:border-primary/30"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Descrivi il tuo cliente ideale</h2>
          <Textarea
            rows={6}
            placeholder={`Esempio:\nCerco ville di lusso acquistate negli ultimi 12 mesi con budget superiore a 20.000 euro.\n\noppure\n\nCerco aziende che stanno aprendo una nuova sede.`}
            value={draft.idealClientDescription}
            onChange={(e) =>
              setDraft((d) => ({ ...d, idealClientDescription: e.target.value }))
            }
            className="rounded-xl"
          />
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Ultimi clienti migliori</h2>
          <p className="text-sm text-muted-foreground">
            Inserisci i clienti con cui hai avuto maggior successo (opzionale ma
            consigliato).
          </p>
          {draft.bestClients.map((c) => (
            <div
              key={c.id}
              className="space-y-3 rounded-xl border border-border/60 p-4"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => removeClient(c.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Nome cliente</Label>
                  <Input
                    value={c.nome}
                    onChange={(e) => updateClient(c.id, { nome: e.target.value })}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Settore</Label>
                  <Input
                    value={c.settore}
                    onChange={(e) => updateClient(c.id, { settore: e.target.value })}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Valore progetto</Label>
                  <Input
                    placeholder="es. 25000"
                    value={c.valoreProgetto}
                    onChange={(e) =>
                      updateClient(c.id, { valoreProgetto: e.target.value })
                    }
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label>Note</Label>
                  <Input
                    value={c.note}
                    onChange={(e) => updateClient(c.id, { note: e.target.value })}
                    className="rounded-xl"
                  />
                </div>
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" className="rounded-xl" onClick={addClient}>
            <Plus className="size-4" />
            Aggiungi cliente
          </Button>
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <Button
          type="button"
          variant="ghost"
          className="rounded-xl"
          disabled={step === 1}
          onClick={() => setStep((s) => s - 1)}
        >
          <ArrowLeft className="size-4" />
          Indietro
        </Button>
        {step < 4 ? (
          <Button
            type="button"
            className="gesta-glow rounded-xl"
            disabled={!canNext}
            onClick={() => setStep((s) => s + 1)}
          >
            Avanti
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button
            type="button"
            className="gesta-glow rounded-xl"
            onClick={() => onComplete(draft)}
          >
            Attiva Radar AI
          </Button>
        )}
      </div>
    </Panel>
  );
}
