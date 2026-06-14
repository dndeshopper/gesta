import { Armchair, Diamond, Home, PencilRuler, type LucideIcon } from "lucide-react";

const GOLD = "#c5a059";

const STATS: ReadonlyArray<{
  icon: LucideIcon;
  value: string;
  label: string;
}> = [
  { icon: Home, value: "50+", label: "Progetti realizzati" },
  { icon: Armchair, value: "10+", label: "Anni di esperienza" },
  { icon: PencilRuler, value: "100%", label: "Progetti su misura" },
  { icon: Diamond, value: "Garanzia", label: "Qualità e dettagli" },
];

export function StatsSection() {
  return (
    <div
      className="relative z-20 mt-auto border-t bg-black/80 backdrop-blur-[10px]"
      style={{ borderColor: "rgba(197, 160, 89, 0.28)" }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col divide-y sm:grid sm:grid-cols-2 sm:divide-y-0 lg:flex lg:flex-row lg:divide-y-0">
        {STATS.map(({ icon: Icon, value, label }, index) => (
          <div key={label} className="flex min-h-[76px] flex-1 sm:min-h-[88px]">
            {index > 0 && (
              <div
                className="hidden w-px shrink-0 self-stretch lg:block"
                style={{ backgroundColor: "rgba(197, 160, 89, 0.32)" }}
                aria-hidden
              />
            )}
              <div className="flex flex-1 items-center gap-3 px-5 py-5 sm:gap-4 sm:px-7 sm:py-6 lg:px-8 lg:py-7">
                <Icon
                  className="size-[1.15rem] shrink-0 sm:size-[1.35rem]"
                strokeWidth={1.2}
                style={{ color: GOLD }}
                aria-hidden
              />
              <div className="min-w-0 text-left">
                  <p className="font-['Playfair_Display',Georgia,serif] text-xl font-medium leading-none text-white sm:text-2xl">
                  {value}
                </p>
                <p className="mt-1.5 font-['Outfit',system-ui,sans-serif] text-[8px] font-medium uppercase leading-snug tracking-[0.16em] text-white/52 sm:text-[9px] sm:tracking-[0.18em]">
                  {label}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
