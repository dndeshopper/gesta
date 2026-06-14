"use client";

import { useState, useTransition } from "react";
import {
  ExternalLink,
  Flame,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  TrendingUp,
  UserPlus,
  X,
} from "lucide-react";
import { createLeadAction } from "@/app/dashboard/actions";
import { LeadContactPanel } from "@/components/crm/lead-contact-panel";
import { Button } from "@/components/ui/button";
import { formatPhoneDisplay } from "@/lib/crm/radar-contact-message";
import { formatEuro, getScoreTier } from "@/modules/opportunity-radar/services/ai-scoring-engine";
import { VALUATION_ESTIMATE_DISCLAIMER } from "@/modules/opportunity-radar/services/radar-data-policy";
import type { InteriorDesignProperty } from "@/modules/opportunity-radar/types";
import { cn } from "@/lib/utils";

function ScoreBadge({
  label,
  score,
}: {
  label: string;
  score: number | null;
}) {
  if (score == null) {
    return (
      <div className="rounded-xl bg-secondary/40 p-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 text-sm text-muted-foreground">Non disponibile</p>
      </div>
    );
  }
  const tier = getScoreTier(score);
  return (
    <div className="rounded-xl bg-secondary/40 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold">{score}</p>
      <span
        className={cn(
          "mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset",
          tier.className
        )}
      >
        {tier.label}
      </span>
    </div>
  );
}

export function InteriorDesignPropertyDrawer({
  property,
  onClose,
}: {
  property: InteriorDesignProperty | null;
  onClose: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [crmDone, setCrmDone] = useState(false);

  if (!property) return null;

  const a = property.analysis;
  if (!a) return null;

  const leadPreview = {
    nome: property.sellerName
      ? `${property.sellerName} — ${property.zone}`
      : `Proprietario — ${property.zone}`,
    telefono: property.sellerPhone ?? null,
    fonte: "radar-interior-design" as const,
    note: [
      `Radar Interior Design™`,
      `Immobile: ${property.title}`,
      `Link: ${property.sourceUrl}`,
      `Località: ${property.zone}`,
    ].join("\n"),
  };

  function addToCrm() {
    const fd = new FormData();
    fd.set("nome", leadPreview.nome);
    if (property!.sellerPhone) {
      fd.set("telefono", property!.sellerPhone);
    }
    fd.set("fonte", "radar-interior-design");
    fd.set(
      "note",
      [
        `Radar Interior Design™`,
        `Immobile: ${property!.title}`,
        `Link: ${property!.sourceUrl}`,
        `Località: ${property!.zone}`,
        `Design Score: ${a.designPotentialScore ?? "N/D"}`,
        `Home Staging Score: ${a.homeStagingScore ?? "N/D"}`,
        `Commercial Score: ${a.commercialOpportunityScore ?? "N/D"}`,
        `Priorità: ${a.commercialPriority ?? "N/D"}`,
        `Base analisi: ${a.scoreBasedOn}`,
        ...(a.scoreRationale ?? []),
        ...(a.sellableServices.length
          ? [`Servizi: ${a.sellableServices.join(", ")}`]
          : []),
      ].join("\n")
    );
    startTransition(async () => {
      const res = await createLeadAction(null, fd);
      if (!res?.error) setCrmDone(true);
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-lg flex-col border-l border-border/60 bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
          <h2 className="text-lg font-semibold">Report opportunità</h2>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="size-5" />
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div>
            <p className="font-medium">{property.title}</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5" />
              {property.zone} — {property.address}
            </p>
            <a
              href={property.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              Annuncio verificato ({property.source})
              <ExternalLink className="size-3" />
            </a>
            {property.sellerName && (
              <p className="mt-2 text-xs text-muted-foreground">
                Venditore privato: {property.sellerName}
              </p>
            )}
            {property.sellerPhone ? (
              <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400">
                <Phone className="size-3.5" />
                {formatPhoneDisplay(property.sellerPhone)}
              </p>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">
                Telefono non disponibile per questo annuncio
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Tipologia</p>
              <p className="font-medium">{property.propertyType}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Metratura</p>
              <p className="font-medium">{property.surfaceSqm} mq</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Prezzo</p>
              <p className="font-medium">
                {property.price > 0 ? formatEuro(property.price) : "Non disponibile"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Priorità commerciale</p>
              <p className="flex items-center gap-1 font-medium capitalize">
                {a.commercialPriority ? (
                  <>
                    <Flame className="size-3.5 text-amber-400" />
                    {a.commercialPriority}
                  </>
                ) : (
                  "Non disponibile"
                )}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <ScoreBadge label="Design Potential" score={a.designPotentialScore} />
            <ScoreBadge label="Home Staging" score={a.homeStagingScore} />
            <ScoreBadge
              label="Commercial Opportunity"
              score={a.commercialOpportunityScore}
            />
          </div>

          {a.aestheticSummary && (
            <div className="rounded-xl border border-border/60 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <Palette className="size-4 text-primary" />
                Analisi estetica (foto verificate)
              </p>
              <p className="mt-2 text-muted-foreground">{a.aestheticSummary}</p>
            </div>
          )}

          {a.designSuggestions && (
            <div className="rounded-xl border border-border/60 p-4 text-sm">
              <p className="font-medium">Suggerimenti interior design</p>
              {a.designSuggestions.recommendedStyle && (
                <p className="mt-2">
                  <span className="text-muted-foreground">Stile: </span>
                  {a.designSuggestions.recommendedStyle}
                </p>
              )}
              {a.designSuggestions.priorityInterventions.length > 0 && (
                <ul className="mt-2 list-inside list-disc text-muted-foreground">
                  {a.designSuggestions.priorityInterventions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {a.designSuggestions.colorPalette.length > 0 && (
                <p className="mt-2 text-muted-foreground">
                  Palette: {a.designSuggestions.colorPalette.join(", ")}
                </p>
              )}
              {a.designSuggestions.investmentLevel && (
                <p className="mt-2 text-muted-foreground">
                  Investimento: {a.designSuggestions.investmentLevel}
                </p>
              )}
            </div>
          )}

          {a.valuationEstimate && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <TrendingUp className="size-4 text-amber-400" />
                Potenziale valorizzazione (stima indicativa)
              </p>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                {a.valuationEstimate.perceivedValueIncrease && (
                  <li>{a.valuationEstimate.perceivedValueIncrease}</li>
                )}
                {a.valuationEstimate.commercialAppeal && (
                  <li>{a.valuationEstimate.commercialAppeal}</li>
                )}
                {a.valuationEstimate.photoAppeal && (
                  <li>{a.valuationEstimate.photoAppeal}</li>
                )}
                {a.valuationEstimate.saleVelocity && (
                  <li>{a.valuationEstimate.saleVelocity}</li>
                )}
              </ul>
              <p className="mt-3 text-xs text-amber-200/80">
                {VALUATION_ESTIMATE_DISCLAIMER}
              </p>
            </div>
          )}

          {a.scoreRationale.length > 0 && (
            <div className="text-xs text-muted-foreground">
              <p className="font-medium text-foreground">Motivazione punteggio</p>
              <ul className="mt-2 list-inside list-disc space-y-1">
                {a.scoreRationale.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-2">
                Base analisi:{" "}
                <span className="capitalize">{a.scoreBasedOn.replace(/-/g, " ")}</span>
                {a.photoAnalysisPerformed && " · Foto analizzate con AI"}
              </p>
            </div>
          )}

          {a.sellableServices.length > 0 && (
            <div className="text-sm">
              <p className="font-medium">Servizi vendibili</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {a.sellableServices.map((s) => (
                  <li
                    key={s}
                    className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="border-t border-border/60 p-5">
          {property.sellerPhone && (
            <div className="mb-4">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <MessageCircle className="size-3.5" />
                Messaggio precreato per il contatto
              </p>
              <LeadContactPanel lead={leadPreview} />
            </div>
          )}
          <Button
            type="button"
            className="w-full rounded-xl"
            disabled={pending || crmDone}
            onClick={addToCrm}
          >
            <UserPlus className="size-4" />
            {crmDone ? "Lead aggiunto al CRM" : "Genera lead commerciale"}
          </Button>
        </div>
      </div>
    </div>
  );
}
