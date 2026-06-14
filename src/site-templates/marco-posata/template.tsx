"use client";

import type { SiteTemplateProps } from "@/site-templates/types";
import { HomePage } from "@/site-templates/marco-posata/homepage";

/** Template Marco Posata — homepage luxury originale */
export function MarcoPosataTemplate(props: SiteTemplateProps) {
  return (
    <HomePage
      site={props.site}
      availabilityHint={props.availabilityHint}
      showCrm={props.showCrm ?? true}
      showBooking={props.showBooking ?? true}
      showAiChat={props.showAiChat ?? true}
      showWebsite={props.showWebsite ?? true}
    />
  );
}
