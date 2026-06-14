import "server-only";

import { getBookingAvailability } from "@/lib/data/records";
import { getSiteContentByUser } from "@/lib/data/site-content";

export type OnboardingItem = {
  id: string;
  label: string;
  done: boolean;
  href?: string;
};

export async function getOnboardingChecklist(
  utenteId: string,
  options?: { includeSiteEditing?: boolean }
): Promise<{ items: OnboardingItem[]; completed: number; total: number }> {
  const includeSiteEditing = options?.includeSiteEditing ?? false;
  const [site, availability] = await Promise.all([
    getSiteContentByUser(utenteId).catch(() => null),
    getBookingAvailability(utenteId).catch(() => []),
  ]);

  const items: OnboardingItem[] = [
    {
      id: "site",
      label: "Visualizza il tuo sito pubblico",
      done: Boolean(site?.websiteUrl),
      href: "/dashboard/website",
    },
    ...(includeSiteEditing
      ? [
          {
            id: "phone",
            label: "Inserisci telefono di contatto (sito)",
            done: Boolean(site?.telefono?.trim()),
            href: "/dashboard/website",
          },
          {
            id: "services",
            label: "Configura almeno un servizio",
            done: Boolean(site?.servizi?.some((s) => s.nome.trim())),
            href: "/dashboard/website",
          },
        ]
      : []),
    {
      id: "kb",
      label: "Verifica knowledge base AI (gestita da GESTA)",
      done: Boolean(site?.knowledgeBase?.trim()),
      href: "/dashboard/ai-assistant",
    },
    {
      id: "booking",
      label: "Imposta disponibilità Booking",
      done: availability.length > 0,
      href: "/dashboard/booking",
    },
  ];

  const completed = items.filter((i) => i.done).length;
  return { items, completed, total: items.length };
}
