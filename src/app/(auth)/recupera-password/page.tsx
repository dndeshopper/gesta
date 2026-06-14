import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function RecuperaPasswordPage() {
  return (
    <AuthCard
      title="Recupera password"
      subtitle="Inserisci l'email del tuo account. Riceverai le istruzioni per reimpostare la password."
    >
      <ForgotPasswordForm />
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="text-primary hover:underline">
          Torna al login
        </Link>
      </p>
    </AuthCard>
  );
}
