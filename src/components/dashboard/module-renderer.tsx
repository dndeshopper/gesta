"use client";

import { resolveModuleComponent } from "@/lib/modules/registry";

export function ModuleRenderer({
  slug,
  clientName,
}: {
  slug: string;
  clientName: string;
}) {
  const Component = resolveModuleComponent(slug);

  if (!Component) {
    return (
      <p className="text-sm text-muted-foreground">
        Nessun componente registrato per il modulo &ldquo;{slug}&rdquo;.
      </p>
    );
  }

  return <Component slug={slug} clientName={clientName} />;
}
