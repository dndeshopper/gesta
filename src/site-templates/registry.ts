import type { ComponentType } from "react";
import { GenericTemplate } from "@/site-templates/generic/template";
import { InteriorDesignerTemplate } from "@/site-templates/interior-designer/template";
import { MarcoPosataTemplate } from "@/site-templates/marco-posata/template";
import {
  normalizeSiteTemplateId,
  type SiteTemplateId,
  type SiteTemplateMeta,
  type SiteTemplateProps,
} from "@/site-templates/types";

export const SITE_TEMPLATE_CATALOG: SiteTemplateMeta[] = [
  {
    id: "generic",
    label: "Generico",
    description: "Layout pulito e versatile per qualsiasi professionista.",
    folder: "src/site-templates/generic/",
  },
  {
    id: "interior-designer",
    label: "Interior Designer",
    description: "Stile luxury scuro con tipografia serif e accenti oro.",
    folder: "src/site-templates/interior-designer/",
  },
  {
    id: "marco-posata",
    label: "Marco Posata — White Diamond",
    description:
      "Homepage luxury originale: AI, metodo, booking, portfolio, animazioni premium.",
    folder: "src/site-templates/marco-posata/",
  },
];

const COMPONENTS: Record<
  SiteTemplateId,
  ComponentType<SiteTemplateProps>
> = {
  generic: GenericTemplate,
  "interior-designer": InteriorDesignerTemplate,
  "marco-posata": MarcoPosataTemplate,
};

export function resolveSiteTemplate(
  templateId: string | null | undefined
): ComponentType<SiteTemplateProps> {
  const id = normalizeSiteTemplateId(templateId);
  return COMPONENTS[id];
}

export function getSiteTemplateMeta(
  templateId: string | null | undefined
): SiteTemplateMeta {
  const id = normalizeSiteTemplateId(templateId);
  return (
    SITE_TEMPLATE_CATALOG.find((t) => t.id === id) ?? SITE_TEMPLATE_CATALOG[0]
  );
}
