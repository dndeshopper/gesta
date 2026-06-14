import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";
import { isDatabaseConfigured } from "@/lib/supabase/config";

export default function RegisterPage() {
  return (
    <AuthCard
      title="Crea il tuo account"
      subtitle="Registrati e ricevi il tuo codice cliente GESTA univoco."
    >
      {!isDatabaseConfigured() && (
        <p className="mb-4 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
          Account salvato in locale per lo sviluppo. In produzione userai
          Supabase.
        </p>
      )}
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Hai già un account?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Accedi
        </Link>
      </p>
      <p className="mt-2 text-center text-sm">
        <Link
          href="/area-clienti"
          className="text-muted-foreground hover:text-primary"
        >
          ← Area clienti
        </Link>
      </p>
    </AuthCard>
  );
}
