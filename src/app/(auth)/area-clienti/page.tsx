import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { isDatabaseConfigured } from "@/lib/supabase/config";

export default function AreaClientiPage() {
  const dbMode = isDatabaseConfigured() ? "supabase" : "local";

  return (
    <AuthCard
      title="Area clienti GESTA"
      subtitle="Accedi alla dashboard o crea un nuovo account per la tua attività."
    >
      {dbMode === "local" && (
        <p className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200/90">
          Modalità sviluppo: gli account sono salvati in locale (cartella{" "}
          <code className="rounded bg-black/20 px-1">.gesta/</code>). Per
          produzione configura Supabase in <code>.env.local</code>.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Button asChild variant="outline" className="h-auto flex-col gap-2 rounded-xl py-6">
          <Link href="/login">
            <LogIn className="size-6 text-primary" />
            <span className="font-semibold">Accedi</span>
            <span className="text-xs font-normal text-muted-foreground">
              Hai già un account
            </span>
          </Link>
        </Button>
        <Button asChild className="h-auto flex-col gap-2 rounded-xl py-6 gesta-glow">
          <Link href="/registrati">
            <UserPlus className="size-6" />
            <span className="font-semibold">Crea account</span>
            <span className="text-xs font-normal opacity-90">
              Registrazione gratuita
            </span>
          </Link>
        </Button>
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Riceverai un codice cliente univoco (es. GESTA-8F4K2P) e accesso
        immediato alla dashboard.
      </p>
    </AuthCard>
  );
}
