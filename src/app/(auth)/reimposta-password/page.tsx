import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default async function ReimpostaPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const sp = await searchParams;
  const token = sp.token ?? "";

  if (!token) {
    return (
      <AuthCard title="Link non valido" subtitle="Richiedi un nuovo reset password.">
        <p className="text-sm text-muted-foreground">
          Il link è incompleto o scaduto.
        </p>
        <p className="mt-6 text-center text-sm">
          <Link href="/recupera-password" className="text-primary hover:underline">
            Recupera password
          </Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Nuova password"
      subtitle="Scegli una password di almeno 8 caratteri."
    >
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
