import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { InviteLoginForm } from "@/components/auth/invite-login-form";
import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string; error?: string }>;
}) {
  const sp = await searchParams;

  return (
    <AuthCard
      title="Accedi a GESTA"
      subtitle="Email e password, oppure codice invito per l'accesso diretto."
    >
      {sp.error === "sessione" && (
        <p className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          Sessione non valida. Accedi di nuovo con password o codice invito (es.
          2511).
        </p>
      )}
      {sp.reset === "ok" && (
        <p className="mb-4 rounded-lg bg-primary/10 p-3 text-sm text-primary">
          Password aggiornata. Puoi accedere con la nuova password.
        </p>
      )}
      <LoginForm />
      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/60" />
        </div>
        <span className="relative mx-auto block w-fit bg-card px-3 text-xs uppercase tracking-wide text-muted-foreground">
          oppure
        </span>
      </div>
      <InviteLoginForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Non hai un account?{" "}
        <Link href="/registrati" className="text-primary hover:underline">
          Registrati
        </Link>
      </p>
      <p className="mt-2 text-center text-sm">
        <Link
          href="/recupera-password"
          className="text-muted-foreground hover:text-primary"
        >
          Password dimenticata?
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
