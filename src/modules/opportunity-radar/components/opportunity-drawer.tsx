"use client";

import { useState, useTransition } from "react";
import {
  Bot,
  Linkedin,
  Mail,
  Phone,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { createLeadAction } from "@/app/dashboard/actions";
import { LeadContactPanel } from "@/components/crm/lead-contact-panel";
import { Button } from "@/components/ui/button";
import {
  formatEuro,
  getScoreTier,
} from "@/modules/opportunity-radar/services/ai-scoring-engine";
import type { Opportunity } from "@/modules/opportunity-radar/types";
import { cn } from "@/lib/utils";

export function OpportunityDrawer({
  opportunity,
  onClose,
  onStatusChange,
}: {
  opportunity: Opportunity | null;
  onClose: () => void;
  onStatusChange: (
    id: string,
    stato: Opportunity["stato"],
    learn?: "saved" | "ignored" | "added_to_crm" | "converted" | "contacted"
  ) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [crmDone, setCrmDone] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState<string | null>(null);
  const [generatedLinkedIn, setGeneratedLinkedIn] = useState<string | null>(null);

  if (!opportunity) return null;

  const tier = getScoreTier(opportunity.score);

  function generateEmail() {
    setGeneratedEmail(
      `Gentile team di ${opportunity!.nome},\n\n` +
        `sono un professionista specializzato in ${opportunity!.categoria} e ho notato il vostro progetto in corso. ` +
        `Crediamo di poter supportarvi con un approccio su misura, in linea con budget e tempistiche del vostro investimento.\n\n` +
        `Sarei lieto di organizzare una breve consulenza gratuita.\n\nCordiali saluti`
    );
  }

  function generateLinkedIn() {
    setGeneratedLinkedIn(
      `Ciao! Ho visto il progetto ${opportunity!.nome} — complimenti per l'iniziativa nel segmento ${opportunity!.categoria}. ` +
        `Lavoro su progetti simili con ottimi risultati. Ti va uno scambio di 15 minuti questa settimana?`
    );
  }

  function addToCrm() {
    if (!opportunity) return;
    const opp = opportunity;
    startTransition(async () => {
      const fd = new FormData();
      fd.set("nome", opp.nome);
      fd.set("email", opp.email ?? "");
      fd.set("telefono", opp.telefono ?? "");
      fd.set("fonte", "radar-opportunita-ai");
      fd.set(
        "note",
        `Radar AI — Score ${opp.score}, compatibilità ${opp.compatibilita}%, budget ${formatEuro(opp.budgetStimato)}`
      );
      fd.set("stato", "nuovo");
      const res = await createLeadAction(null, fd);
      if (!res?.error) {
        setCrmDone(true);
        onStatusChange(opp.id, "salvata", "added_to_crm");
      }
    });
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border/60 bg-card shadow-2xl",
          "animate-in slide-in-from-right duration-300"
        )}
      >
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
          <h2 className="text-lg font-semibold">Dettaglio opportunità</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground hover:bg-secondary"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <div>
            <h3 className="text-xl font-bold">{opportunity.nome}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{opportunity.categoria}</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-secondary/40 p-3 text-center">
              <p className="text-xs text-muted-foreground">Score</p>
              <span
                className={cn(
                  "mt-1 inline-flex rounded-full px-2 py-0.5 text-sm font-bold ring-1",
                  tier.className
                )}
              >
                {opportunity.score}
              </span>
            </div>
            <div className="rounded-xl bg-secondary/40 p-3 text-center">
              <p className="text-xs text-muted-foreground">Budget</p>
              <p className="mt-1 text-sm font-bold">
                {formatEuro(opportunity.budgetStimato)}
              </p>
            </div>
            <div className="rounded-xl bg-secondary/40 p-3 text-center">
              <p className="text-xs text-muted-foreground">Compatibilità</p>
              <p className="mt-1 text-sm font-bold text-primary">
                {opportunity.compatibilita}%
              </p>
            </div>
          </div>

          {(opportunity.email || opportunity.telefono) && (
            <div className="space-y-2 text-sm">
              {opportunity.email && (
                <p className="flex items-center gap-2">
                  <Mail className="size-4 text-primary" />
                  {opportunity.email}
                </p>
              )}
              {opportunity.telefono && (
                <p className="flex items-center gap-2">
                  <Phone className="size-4 text-primary" />
                  {opportunity.telefono}
                </p>
              )}
            </div>
          )}

          <section>
            <h4 className="flex items-center gap-2 text-sm font-semibold">
              <Bot className="size-4 text-primary" />
              Analisi AI
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {opportunity.aiAnalysis.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-primary">•</span>
                  {line}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h4 className="flex items-center gap-2 text-sm font-semibold">
              <Zap className="size-4 text-amber-400" />
              Perché adesso?
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {opportunity.whyNow.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-amber-400">⚡</span>
                  {line}
                </li>
              ))}
            </ul>
          </section>

          {generatedEmail && (
            <div className="rounded-xl border border-border/60 bg-secondary/30 p-3 text-xs whitespace-pre-wrap">
              {generatedEmail}
            </div>
          )}
          {generatedLinkedIn && (
            <div className="rounded-xl border border-border/60 bg-secondary/30 p-3 text-xs whitespace-pre-wrap">
              {generatedLinkedIn}
            </div>
          )}

          {opportunity.telefono && (
            <LeadContactPanel
              lead={{
                nome: opportunity.nome,
                telefono: opportunity.telefono,
                fonte: "radar-opportunita-ai",
                note: `Radar AI — Score ${opportunity.score}`,
              }}
            />
          )}
        </div>

        <div className="space-y-2 border-t border-border/60 p-4">
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl text-xs"
              onClick={() => generateEmail()}
            >
              <Mail className="size-3.5" />
              Email AI
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-xl text-xs"
              onClick={() => generateLinkedIn()}
            >
              <Linkedin className="size-3.5" />
              LinkedIn AI
            </Button>
          </div>
          <Button
            type="button"
            className="gesta-glow w-full rounded-xl"
            disabled={pending || crmDone}
            onClick={addToCrm}
          >
            <UserPlus className="size-4" />
            {crmDone ? "Aggiunto al CRM" : "Aggiungi al CRM"}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-xl text-xs"
              onClick={() =>
                onStatusChange(opportunity.id, "contattata", "contacted")
              }
            >
              Segna contattato
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="rounded-xl text-xs"
              onClick={() => onStatusChange(opportunity.id, "ignorata", "ignored")}
            >
              Ignora
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
