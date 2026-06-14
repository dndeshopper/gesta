"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { GestaLogo } from "@/components/logo";
import { ADMIN_NAV } from "@/lib/admin/nav";
import { resolveIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

export function AdminSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[16.5rem] flex-col border-r border-border/60 bg-card/90 p-4 backdrop-blur-xl transition-transform lg:static lg:z-auto lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between">
          <Link href="/admin" onClick={onClose}>
            <GestaLogo className="h-8 w-auto" />
          </Link>
          <button
            type="button"
            className="lg:hidden"
            onClick={onClose}
            aria-label="Chiudi"
          >
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-2 px-1 text-[0.65rem] font-semibold uppercase tracking-wider text-primary">
          Pannello amministratore
        </p>
        <nav className="mt-6 flex flex-1 flex-col gap-0.5 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = resolveIcon(item.icon);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                )}
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
