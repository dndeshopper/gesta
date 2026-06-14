"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { AdminClientRow } from "@/lib/data/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/dashboard/panel";
import {
  adminDeleteClientFormAction,
  adminDisableClientFormAction,
  adminEnableClientFormAction,
  adminImpersonateFormAction,
} from "@/app/admin/actions";

export function ClientsTable({ clients }: { clients: AdminClientRow[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");

  function applyFilters() {
    const params = new URLSearchParams(sp.toString());
    if (q) params.set("q", q);
    else params.delete("q");
    router.push(`/admin/clienti?${params.toString()}`);
  }

  return (
    <div className="space-y-4">
      <Panel className="flex flex-wrap gap-3 p-4">
        <Input
          placeholder="Cerca cliente, email, codice..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-sm rounded-xl"
        />
        <Button type="button" onClick={applyFilters} className="rounded-xl">
          Cerca
        </Button>
      </Panel>

      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-b border-border/60 text-xs uppercase text-muted-foreground">
              <th className="p-3">Attività</th>
              <th className="p-3">Cliente</th>
              <th className="p-3">Email</th>
              <th className="p-3">Piano</th>
              <th className="p-3">Prova / pagamento</th>
              <th className="p-3">Stato</th>
              <th className="p-3">Moduli</th>
              <th className="p-3">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-b border-border/40">
                <td className="p-3 font-medium">{c.nomeAttivita}</td>
                <td className="p-3">
                  {c.nome} {c.cognome}
                </td>
                <td className="p-3 text-muted-foreground">{c.email}</td>
                <td className="p-3 capitalize">{c.pianoAttivo}</td>
                <td className="p-3 text-xs">
                  {c.statoPagamento === "trial" && c.trialEndsAt
                    ? `Prova fino al ${new Date(`${c.trialEndsAt}T12:00:00`).toLocaleDateString("it-IT")}`
                    : c.statoPagamento === "expired"
                      ? "Prova scaduta"
                      : c.statoPagamento === "active"
                        ? "Pagante"
                        : (c.statoPagamento ?? "—")}
                </td>
                <td className="p-3">
                  <span
                    className={
                      c.accountStatus === "active"
                        ? "text-primary"
                        : "text-destructive"
                    }
                  >
                    {c.accountStatus === "active" ? "Attivo" : "Disattivato"}
                  </span>
                </td>
                <td className="p-3 text-xs text-muted-foreground">
                  {c.enabledModuleSlugs.length
                    ? c.enabledModuleSlugs.join(", ")
                    : "—"}
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    <Link
                      href={`/admin/clienti/${c.id}`}
                      className="text-xs text-primary hover:underline"
                    >
                      Modifica
                    </Link>
                    <form action={adminImpersonateFormAction}>
                      <input type="hidden" name="clientId" value={c.id} />
                      <button
                        type="submit"
                        className="text-xs text-primary hover:underline"
                      >
                        Impersonifica
                      </button>
                    </form>
                    {c.accountStatus === "active" ? (
                      <form action={adminDisableClientFormAction}>
                        <input type="hidden" name="clientId" value={c.id} />
                        <button
                          type="submit"
                          className="text-xs text-muted-foreground hover:underline"
                        >
                          Disattiva
                        </button>
                      </form>
                    ) : (
                      <form action={adminEnableClientFormAction}>
                        <input type="hidden" name="clientId" value={c.id} />
                        <button
                          type="submit"
                          className="text-xs text-primary hover:underline"
                        >
                          Attiva
                        </button>
                      </form>
                    )}
                    <form action={adminDeleteClientFormAction}>
                      <input type="hidden" name="clientId" value={c.id} />
                      <button
                        type="submit"
                        className="text-xs text-destructive hover:underline"
                      >
                        Elimina
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {clients.length === 0 && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            Nessun cliente registrato.
          </p>
        )}
      </Panel>
    </div>
  );
}
