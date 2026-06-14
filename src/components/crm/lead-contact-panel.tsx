"use client";

import { useMemo, useState } from "react";
import { Copy, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildRadarContactMessage,
  formatPhoneDisplay,
  isRadarLead,
  whatsappContactUrl,
} from "@/lib/crm/radar-contact-message";

type LeadContactInput = {
  nome: string;
  telefono: string | null;
  note: string | null;
  fonte: string | null;
};

export function LeadContactPanel({ lead }: { lead: LeadContactInput }) {
  const [copied, setCopied] = useState(false);

  const message = useMemo(
    () => buildRadarContactMessage(lead),
    [lead]
  );

  if (!isRadarLead(lead.fonte) || !lead.telefono) return null;

  const waUrl = whatsappContactUrl(lead.telefono, message);
  const telUrl = `tel:${lead.telefono.replace(/\s/g, "")}`;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
      <p className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
        <Phone className="size-3.5" />
        Contatto Radar — {formatPhoneDisplay(lead.telefono)}
      </p>
      <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">
        {message}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          className="h-8 rounded-lg text-xs"
          asChild
        >
          <a href={waUrl} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="size-3.5" />
            WhatsApp
          </a>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 rounded-lg text-xs"
          asChild
        >
          <a href={telUrl}>
            <Phone className="size-3.5" />
            Chiama
          </a>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-8 rounded-lg text-xs"
          onClick={copyMessage}
        >
          <Copy className="size-3.5" />
          {copied ? "Copiato" : "Copia messaggio"}
        </Button>
      </div>
    </div>
  );
}
