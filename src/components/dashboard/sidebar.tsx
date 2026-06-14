"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, LayoutDashboard, Shield, X } from "lucide-react";
import { GestaLogo } from "@/components/logo";
import { resolveIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { ClientModuleEntry } from "@/lib/data/types";

type SidebarProps = {
  entries: ClientModuleEntry[];
  isAdmin: boolean;
  clientName: string;
  plan: string;
  codiceCliente: string;
  open: boolean;
  onClose: () => void;
};

export function DashboardSidebar({
  entries,
  isAdmin,
  clientName,
  plan,
  codiceCliente,
  open,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === href || pathname.startsWith(`${href}/`);

  const standard = entries.filter((e) => !e.isCustom);
  const custom = entries.filter((e) => e.isCustom);

  const renderLink = (
    label: string,
    href: string,
    icon: React.ReactNode,
    badge?: string
  ) => {
    const active = isActive(href);
    return (
      <Link
        key={href}
        href={href}
        onClick={onClose}
        className={cn(
          "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
          active
            ? "bg-primary/15 text-primary shadow-[inset_0_0_0_1px_hsl(180_51%_40%/0.25)]"
            : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
        )}
      >
        {icon}
        <span className="truncate">{label}</span>
        {badge && (
          <span className="ml-auto shrink-0 rounded-md bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
            {badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background/80 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[17.5rem] flex-col border-r border-border/60 bg-card/70 p-4 backdrop-blur-xl transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between gap-3 px-1">
          <Link href="/dashboard" onClick={onClose} aria-label="GESTA">
            <GestaLogo className="h-9 w-auto" />
          </Link>
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground lg:hidden"
            onClick={onClose}
            aria-label="Chiudi menu"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto">
          {renderLink(
            "Dashboard",
            "/dashboard",
            <LayoutDashboard className="size-[1.125rem] shrink-0" />
          )}
          {renderLink(
            "Abbonamento",
            "/dashboard/abbonamento",
            <CreditCard className="size-[1.125rem] shrink-0" />
          )}

          {standard.length > 0 && (
            <p className="mt-4 px-3 text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Moduli
            </p>
          )}
          {standard.map((e) => {
            const Icon = resolveIcon(e.icon);
            return renderLink(
              e.name,
              `/dashboard/${e.slug}`,
              <Icon className="size-[1.125rem] shrink-0" />,
              e.slug === "opportunity-radar" ? "AI" : undefined
            );
          })}

          {custom.length > 0 && (
            <p className="mt-4 px-3 text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Personalizzati
            </p>
          )}
          {custom.map((e) => {
            const Icon = resolveIcon(e.icon);
            return renderLink(
              e.name,
              `/dashboard/${e.slug}`,
              <Icon className="size-[1.125rem] shrink-0" />
            );
          })}

          {isAdmin && (
            <>
              <p className="mt-4 px-3 text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground/70">
                Amministrazione
              </p>
              {renderLink(
                "Pannello Admin",
                "/admin",
                <Shield className="size-[1.125rem] shrink-0" />
              )}
            </>
          )}
        </nav>

        <div className="mt-auto rounded-xl border border-border/60 bg-secondary/30 p-4">
          <p className="truncate text-sm font-semibold">{clientName}</p>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            {codiceCliente}
          </p>
          <p className="mt-1 text-xs capitalize text-primary">Piano {plan}</p>
        </div>
      </aside>
    </>
  );
}
