"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import type { ModuleComponentProps } from "@/lib/modules/registry";

type Lead = { name: string; detail: string; value: string };

const columns: { title: string; accent: string; leads: Lead[] }[] = [
  {
    title: "Nuovi Lead",
    accent: "bg-sky-500/15 text-sky-400",
    leads: [
      { name: "Giulia Bianchi", detail: "Form sito web", value: "—" },
      { name: "Marco Rossi", detail: "WhatsApp", value: "—" },
      { name: "Sara Conti", detail: "Instagram", value: "—" },
    ],
  },
  {
    title: "Contattati",
    accent: "bg-amber-500/15 text-amber-400",
    leads: [
      { name: "Luca Verdi", detail: "Chiamata fatta", value: "€ 120" },
      { name: "Elena Mora", detail: "Email inviata", value: "€ 80" },
    ],
  },
  {
    title: "In Trattativa",
    accent: "bg-violet-500/15 text-violet-400",
    leads: [{ name: "Paolo Neri", detail: "Preventivo inviato", value: "€ 450" }],
  },
  {
    title: "Clienti",
    accent: "bg-emerald-500/15 text-emerald-400",
    leads: [
      { name: "Anna Galli", detail: "Abbonamento attivo", value: "€ 99/mese" },
      { name: "Davide Sala", detail: "Cliente fidelizzato", value: "€ 99/mese" },
    ],
  },
];

export default function CrmModule({ clientName }: ModuleComponentProps) {
  return (
    <div>
      <ModuleHeader
        title="CRM"
        description={`Pipeline di vendita di ${clientName}.`}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((col, ci) => (
          <div key={col.title} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${col.accent}`}
              >
                {col.title}
              </span>
              <span className="text-xs text-muted-foreground">
                {col.leads.length}
              </span>
            </div>

            {col.leads.map((lead, li) => (
              <motion.div
                key={lead.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (ci * 3 + li) * 0.03 }}
              >
                <Panel hover className="cursor-grab p-4 active:cursor-grabbing">
                  <p className="text-sm font-medium">{lead.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lead.detail}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-primary">
                    {lead.value}
                  </p>
                </Panel>
              </motion.div>
            ))}

            <button
              type="button"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border/70 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <Plus className="size-3.5" />
              Aggiungi
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
