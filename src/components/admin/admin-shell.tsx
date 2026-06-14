"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { LogOut, Menu } from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import type { UserSession } from "@/lib/data/types";

export function AdminShell({
  admin,
  children,
}: {
  admin: UserSession;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 gesta-grid opacity-15"
      />
      <AdminSidebar open={open} onClose={() => setOpen(false)} />
      <div className="relative flex min-w-0 flex-1 flex-col lg:pl-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/60 bg-card/80 px-4 backdrop-blur-xl">
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Menu"
          >
            <Menu className="size-4" />
          </button>
          <p className="text-sm font-medium text-muted-foreground">
            Admin GESTA
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/dashboard"
              className="hidden text-xs text-primary hover:underline sm:inline"
            >
              Dashboard cliente
            </Link>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {admin.email}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary"
                aria-label="Esci"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
