"use client";

import { Bot, MessageSquare, Sparkles, BookOpen } from "lucide-react";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import type { ModuleComponentProps } from "@/lib/modules/registry";

const stats = [
  { label: "Conversazioni", value: "1.284", icon: MessageSquare },
  { label: "Risolte dall'AI", value: "92%", icon: Sparkles },
  { label: "Token usati", value: "318k", icon: Bot },
];

const history = [
  { user: "Quanto costa un taglio?", time: "2 min fa" },
  { user: "Avete posto sabato mattina?", time: "18 min fa" },
  { user: "Dove siete esattamente?", time: "1 ora fa" },
  { user: "Fate anche colore?", time: "3 ore fa" },
];

export default function AiAssistantModule({ clientName }: ModuleComponentProps) {
  return (
    <div>
      <ModuleHeader
        title="AI Assistant"
        description={`Assistente AI configurato per ${clientName}.`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Panel key={s.label} hover className="p-5">
              <Icon className="size-5 text-primary" />
              <p className="mt-3 text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </Panel>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <MessageSquare className="size-4 text-primary" />
            Cronologia conversazioni
          </h3>
          <ul className="mt-4 space-y-3">
            {history.map((h) => (
              <li
                key={h.user}
                className="flex items-center justify-between gap-3 border-b border-border/40 pb-3 last:border-0 last:pb-0"
              >
                <span className="truncate text-sm">{h.user}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {h.time}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-4">
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <BookOpen className="size-4 text-primary" />
              Knowledge base
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Documenti, FAQ e listino caricati per addestrare l&apos;assistente.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Listino prezzi", "Orari", "FAQ", "Servizi"].map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-secondary px-2.5 py-1 text-xs"
                >
                  {t}
                </span>
              ))}
            </div>
          </Panel>

          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="size-4 text-primary" />
              Istruzioni personalizzate
            </h3>
            <p className="mt-2 rounded-lg bg-background/50 p-3 text-sm text-muted-foreground">
              &ldquo;Rispondi sempre in modo cordiale, proponi la prenotazione
              online e indica gli orari di apertura.&rdquo;
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
