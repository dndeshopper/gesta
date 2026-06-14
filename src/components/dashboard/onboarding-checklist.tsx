import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { Panel } from "@/components/dashboard/panel";
import type { OnboardingItem } from "@/lib/data/onboarding";

export function OnboardingChecklist({
  items,
  completed,
  total,
}: {
  items: OnboardingItem[];
  completed: number;
  total: number;
}) {
  if (completed >= total) return null;

  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold">Configura la tua piattaforma</h2>
        <span className="text-xs text-muted-foreground">
          {completed}/{total} completati
        </span>
      </div>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 text-sm">
            {item.done ? (
              <CheckCircle2 className="size-4 shrink-0 text-primary" />
            ) : (
              <Circle className="size-4 shrink-0 text-muted-foreground" />
            )}
            {item.href && !item.done ? (
              <Link href={item.href} className="hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span
                className={item.done ? "text-muted-foreground line-through" : ""}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
