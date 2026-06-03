"use client";

import { useTransition } from "react";
import { Building2, ChevronDown } from "lucide-react";
import { switchDemoClient } from "@/app/dashboard/actions";

export function ClientSwitcher({
  clients,
  currentId,
}: {
  clients: { id: string; name: string }[];
  currentId: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="relative inline-flex items-center">
      <Building2 className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" />
      <select
        aria-label="Cambia cliente (demo)"
        value={currentId}
        disabled={pending}
        onChange={(e) => {
          const id = e.target.value;
          startTransition(() => {
            void switchDemoClient(id);
          });
        }}
        className="h-9 cursor-pointer appearance-none rounded-xl border border-border/60 bg-secondary/40 pl-8 pr-8 text-sm outline-none transition-colors hover:border-primary/30 focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        {clients.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" />
    </div>
  );
}
