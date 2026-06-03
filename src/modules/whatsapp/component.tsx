"use client";

import { MessageCircle, Zap, CheckCheck } from "lucide-react";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import type { ModuleComponentProps } from "@/lib/modules/registry";

const chats = [
  { name: "Marco Rossi", last: "Perfetto, a domani!", unread: 0, time: "09:12" },
  { name: "Giulia Bianchi", last: "Avete posto sabato?", unread: 2, time: "08:47" },
  { name: "Luca Verdi", last: "Grazie mille 🙏", unread: 0, time: "ieri" },
  { name: "Sara Conti", last: "Vorrei spostare l'appuntamento", unread: 1, time: "ieri" },
];

const automations = [
  { name: "Benvenuto nuovo contatto", active: true },
  { name: "Promemoria appuntamento 24h", active: true },
  { name: "Richiesta recensione post-servizio", active: false },
];

export default function WhatsappModule({ clientName }: ModuleComponentProps) {
  return (
    <div>
      <ModuleHeader
        title="WhatsApp"
        description={`Conversazioni e automazioni di ${clientName}.`}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <MessageCircle className="size-4 text-[#25D366]" />
            Conversazioni
          </h3>
          <ul className="mt-4 space-y-1">
            {chats.map((c) => (
              <li
                key={c.name}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-secondary/60"
              >
                <div className="flex size-9 items-center justify-center rounded-full bg-[#25D366]/15 text-sm font-semibold text-[#25D366]">
                  {c.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between">
                    <p className="truncate text-sm font-medium">{c.name}</p>
                    <span className="text-xs text-muted-foreground">{c.time}</span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {c.last}
                  </p>
                </div>
                {c.unread > 0 && (
                  <span className="flex size-5 items-center justify-center rounded-full bg-[#25D366] text-[10px] font-bold text-white">
                    {c.unread}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Zap className="size-4 text-primary" />
            Automazioni
          </h3>
          <ul className="mt-4 space-y-3">
            {automations.map((a) => (
              <li
                key={a.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/50 p-3"
              >
                <span className="flex items-center gap-2 text-sm">
                  <CheckCheck
                    className={
                      a.active ? "size-4 text-emerald-400" : "size-4 text-muted-foreground/40"
                    }
                  />
                  {a.name}
                </span>
                <span
                  className={
                    a.active
                      ? "rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400"
                      : "rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                  }
                >
                  {a.active ? "Attiva" : "Off"}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
