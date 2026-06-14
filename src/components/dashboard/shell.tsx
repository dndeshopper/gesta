"use client";

import { useState, type ReactNode } from "react";
import { Bell, LogOut, Menu, Search } from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import { Input } from "@/components/ui/input";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import type { ClientModuleEntry, UserSession } from "@/lib/data/types";

type ShellProps = {
  user: UserSession;
  entries: ClientModuleEntry[];
  children: ReactNode;
  showAdminNav?: boolean;
  impersonating?: boolean;
  banner?: ReactNode;
};

export function DashboardShell({
  user,
  entries,
  children,
  showAdminNav = false,
  banner,
}: ShellProps) {
  const [open, setOpen] = useState(false);
  const displayName = user.azienda.nomeAttivita;
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen bg-background">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 gesta-grid opacity-20"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 h-[32rem] w-[32rem] -translate-x-1/3 -translate-y-1/4 rounded-full bg-primary/8 blur-[120px]"
      />

      <DashboardSidebar
        entries={entries}
        isAdmin={showAdminNav && user.isAdmin}
        clientName={displayName}
        plan={user.pianoAttivo}
        codiceCliente={user.codiceCliente}
        open={open}
        onClose={() => setOpen(false)}
      />

      <div className="relative flex min-h-screen min-w-0 flex-1 flex-col">
        {banner}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border/60 bg-card/70 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-secondary lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Apri menu"
          >
            <Menu className="size-5" />
          </button>

          <div className="hidden max-w-xs flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Cerca..."
                className="h-10 rounded-xl border-border/60 bg-secondary/40 pl-9"
              />
            </div>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              className="relative inline-flex size-10 items-center justify-center rounded-xl border border-border/60 text-muted-foreground transition-all hover:border-primary/30 hover:bg-secondary hover:text-foreground"
              aria-label="Notifiche"
            >
              <Bell className="size-[1.125rem]" />
            </button>

            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex size-10 items-center justify-center rounded-xl border border-border/60 text-muted-foreground transition-all hover:border-primary/30 hover:bg-secondary hover:text-foreground"
                aria-label="Esci"
              >
                <LogOut className="size-[1.125rem]" />
              </button>
            </form>

            <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-secondary/30 py-1.5 pl-1.5 pr-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-xs font-bold text-primary-foreground">
                {initials}
              </div>
              <div className="hidden min-w-0 sm:block">
                <p className="truncate text-sm font-medium leading-none">
                  {displayName}
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                  {user.codiceCliente}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
