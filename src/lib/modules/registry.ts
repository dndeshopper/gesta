import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export type ModuleComponentProps = {
  slug: string;
  clientName: string;
};

const ModuleLoading = () => null;

/**
 * Lazy-loaded module components. Each module lives in its own folder under
 * `src/modules/<slug>` and is only fetched when the route is visited.
 */
const loaders: Record<string, ComponentType<ModuleComponentProps>> = {
  crm: dynamic(() => import("@/modules/crm/component"), {
    loading: ModuleLoading,
  }),
  booking: dynamic(() => import("@/modules/booking/component"), {
    loading: ModuleLoading,
  }),
  "ai-assistant": dynamic(() => import("@/modules/ai-assistant/component"), {
    loading: ModuleLoading,
  }),
  reviews: dynamic(() => import("@/modules/reviews/component"), {
    loading: ModuleLoading,
  }),
  whatsapp: dynamic(() => import("@/modules/whatsapp/component"), {
    loading: ModuleLoading,
  }),
};

const CustomModule = dynamic(() => import("@/modules/custom/component"), {
  loading: ModuleLoading,
});

export function resolveModuleComponent(
  slug: string
): ComponentType<ModuleComponentProps> | null {
  if (loaders[slug]) return loaders[slug];
  if (slug.startsWith("custom")) return CustomModule;
  return null;
}
