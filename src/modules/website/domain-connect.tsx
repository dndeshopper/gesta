"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Link2,
  Server,
} from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { connectDomainAction } from "@/app/dashboard/actions";
import type { DomainStatus } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const GESTA_CNAME = "sites.gesta.app";

type DomainConnectProps = {
  clientName: string;
  customDomain: string | null;
  domainStatus: DomainStatus;
  gestaSubdomain: string;
};

const statusConfig: Record<
  DomainStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  not_connected: {
    label: "Non collegato",
    className: "bg-secondary text-muted-foreground",
    icon: AlertCircle,
  },
  pending: {
    label: "In verifica DNS",
    className: "bg-amber-500/15 text-amber-400",
    icon: Clock,
  },
  connected: {
    label: "Dominio collegato",
    className: "bg-emerald-500/15 text-emerald-400",
    icon: CheckCircle2,
  },
};

export function DomainConnect({
  clientName,
  customDomain,
  domainStatus,
  gestaSubdomain,
}: DomainConnectProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const status = statusConfig[domainStatus];
  const StatusIcon = status.icon;

  function copyText(text: string, key: string) {
    void navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <Panel className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Link2 className="size-5 text-primary" />
            Collegamento dominio
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Collega il dominio personalizzato di {clientName} al sito ospitato
            su GESTA. Dopo la configurazione DNS il sito sarà raggiungibile sul
            tuo indirizzo.
          </p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
            status.className
          )}
        >
          <StatusIcon className="size-3.5" />
          {status.label}
        </span>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border/60 bg-background/40 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Dominio GESTA (subdominio)
          </p>
          <p className="mt-2 font-mono text-sm text-primary">{gestaSubdomain}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Attivo subito, senza configurazione DNS.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 rounded-lg"
            onClick={() => copyText(`https://${gestaSubdomain}`, "sub")}
          >
            <Copy className="size-3.5" />
            {copied === "sub" ? "Copiato!" : "Copia link"}
          </Button>
        </div>

        <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">
            Dominio personalizzato
          </p>
          {customDomain ? (
            <p className="mt-2 font-mono text-sm font-medium">{customDomain}</p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              Nessun dominio collegato
            </p>
          )}

          <form
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            action={(fd) => {
              setError(null);
              startTransition(async () => {
                try {
                  await connectDomainAction(fd);
                } catch (e) {
                  setError(
                    e instanceof Error ? e.message : "Errore durante il collegamento"
                  );
                }
              });
            }}
          >
            <Input
              name="domain"
              required
              placeholder="www.tuaattivita.it"
              defaultValue={customDomain ?? ""}
              className="rounded-xl font-mono text-sm"
              disabled={pending}
            />
            <Button
              type="submit"
              className="shrink-0 rounded-xl gesta-glow"
              disabled={pending}
            >
              {pending ? "Collegamento..." : "Collega dominio"}
            </Button>
          </form>
          {error && (
            <p className="mt-2 text-xs text-destructive">{error}</p>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-border/60 bg-secondary/20 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Server className="size-4 text-primary" />
          Istruzioni DNS
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Nel pannello del tuo registrar (Aruba, GoDaddy, ecc.) aggiungi questi
          record per il dominio che vuoi collegare:
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[320px] text-left text-sm">
            <thead>
              <tr className="border-b border-border/60 text-xs text-muted-foreground">
                <th className="pb-2 pr-4 font-medium">Tipo</th>
                <th className="pb-2 pr-4 font-medium">Nome</th>
                <th className="pb-2 font-medium">Valore</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              <tr className="border-b border-border/40">
                <td className="py-2.5 pr-4 text-primary">CNAME</td>
                <td className="py-2.5 pr-4">www</td>
                <td className="py-2.5">
                  <button
                    type="button"
                    onClick={() => copyText(GESTA_CNAME, "cname")}
                    className="inline-flex items-center gap-1 hover:text-primary"
                  >
                    {GESTA_CNAME}
                    <Copy className="size-3" />
                  </button>
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-primary">A</td>
                <td className="py-2.5 pr-4">@</td>
                <td className="py-2.5">76.76.21.21</td>
              </tr>
            </tbody>
          </table>
        </div>
        {domainStatus === "pending" && (
          <p className="mt-3 text-xs text-amber-400/90">
            Stiamo verificando i record DNS. L&apos;attivazione può richiedere
            fino a 24–48 ore.
          </p>
        )}
      </div>
    </Panel>
  );
}
