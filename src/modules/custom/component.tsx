"use client";

import { useActionState } from "react";
import { Puzzle } from "lucide-react";
import { updateCustomModuleAction } from "@/app/dashboard/module-actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ModuleComponentProps } from "@/lib/modules/registry";

export default function CustomModule({
  slug,
  clientName,
  customModule,
}: ModuleComponentProps) {
  const [state, formAction, pending] = useActionState(updateCustomModuleAction, null);
  const moduleName =
    customModule?.name != null ? String(customModule.name) : "";
  const moduleDescription =
    customModule?.description != null ? String(customModule.description) : "";
  const title = moduleName || slug.replace(/^custom-?/, "").replace(/-/g, " ");

  return (
    <div>
      <ModuleHeader
        title={title ? `Custom · ${title}` : "Modulo personalizzato"}
        description={`Funzionalità su misura per ${clientName}.`}
      />

      <Panel className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/15">
            <Puzzle className="size-6 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Slug modulo</p>
            <code className="rounded bg-secondary px-2 py-0.5 text-xs">{slug}</code>
          </div>
        </div>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="slug" value={slug} />
          <div className="space-y-2">
            <Label htmlFor="name">Nome visualizzato</Label>
            <Input
              id="name"
              name="name"
              defaultValue={moduleName}
              required
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descrizione / note</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={moduleDescription}
              className="min-h-[120px] rounded-xl"
              placeholder="Descrivi cosa deve fare questo modulo per il cliente..."
            />
          </div>
          <Button type="submit" className="rounded-xl" disabled={pending}>
            {pending ? "Salvataggio..." : "Salva configurazione"}
          </Button>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        </form>
      </Panel>
    </div>
  );
}
