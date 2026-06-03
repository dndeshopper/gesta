"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { cn } from "@/lib/utils";
import type { ModuleComponentProps } from "@/lib/modules/registry";

const views = ["Oggi", "Settimana", "Mese"] as const;
type View = (typeof views)[number];

const data: Record<View, { time: string; title: string; who: string }[]> = {
  Oggi: [
    { time: "09:00", title: "Taglio + barba", who: "Marco Rossi" },
    { time: "10:30", title: "Consulenza", who: "Giulia Bianchi" },
    { time: "14:00", title: "Trattamento", who: "Sara Conti" },
    { time: "16:30", title: "Taglio", who: "Luca Verdi" },
  ],
  Settimana: [
    { time: "Lun 09:00", title: "Taglio + barba", who: "Marco Rossi" },
    { time: "Mar 11:00", title: "Colore", who: "Elena Mora" },
    { time: "Gio 15:00", title: "Consulenza", who: "Paolo Neri" },
    { time: "Ven 17:00", title: "Trattamento", who: "Anna Galli" },
  ],
  Mese: [
    { time: "3 Giu", title: "12 appuntamenti", who: "Settimana 1" },
    { time: "10 Giu", title: "18 appuntamenti", who: "Settimana 2" },
    { time: "17 Giu", title: "15 appuntamenti", who: "Settimana 3" },
    { time: "24 Giu", title: "21 appuntamenti", who: "Settimana 4" },
  ],
};

export default function BookingModule({ clientName }: ModuleComponentProps) {
  const [view, setView] = useState<View>("Oggi");

  return (
    <div>
      <ModuleHeader
        title="Booking"
        description={`Calendario appuntamenti di ${clientName}.`}
      />

      <div className="mb-6 inline-flex rounded-xl border border-border/60 bg-card/60 p-1">
        {views.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className={cn(
              "rounded-lg px-4 py-1.5 text-sm font-medium transition-colors",
              view === v
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {data[view].map((slot, i) => (
          <motion.div
            key={`${view}-${slot.time}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Panel hover className="flex items-center gap-4 p-4">
              <div className="flex min-w-[5rem] items-center gap-2 text-sm font-semibold text-primary">
                <Clock className="size-4" />
                {slot.time}
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="text-sm font-medium">{slot.title}</p>
                <p className="text-xs text-muted-foreground">{slot.who}</p>
              </div>
            </Panel>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
