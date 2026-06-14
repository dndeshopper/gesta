import Link from "next/link";
import { Clock, AlertTriangle } from "lucide-react";
import type { TrialStatus } from "@/lib/data/subscription-lifecycle";

export function TrialBanner({ trial }: { trial: TrialStatus }) {
  if (trial.isPaid && !trial.isTrial && !trial.isExpired) return null;

  if (trial.isExpired) {
    return (
      <div className="flex items-start gap-3 border-b border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div>
          <p className="font-medium text-destructive">Prova gratuita terminata</p>
          <p className="mt-1 text-muted-foreground">
            Il sito vetrina resta online. CRM, Booking e AI Assistant sono in
            pausa fino all&apos;attivazione dell&apos;abbonamento.
          </p>
          <Link
            href="/dashboard/abbonamento"
            className="mt-2 inline-block text-primary hover:underline"
          >
            Richiedi attivazione abbonamento →
          </Link>
        </div>
      </div>
    );
  }

  if (!trial.isTrial) return null;

  const days = trial.daysLeft ?? 0;
  const urgent = days <= 7;

  return (
    <div
      className={`flex items-start gap-3 border-b px-4 py-3 text-sm ${
        urgent
          ? "border-amber-500/40 bg-amber-500/10"
          : "border-primary/30 bg-primary/5"
      }`}
    >
      <Clock
        className={`mt-0.5 size-5 shrink-0 ${urgent ? "text-amber-500" : "text-primary"}`}
      />
      <div>
        <p className="font-medium">
          Prova gratuita — {days} {days === 1 ? "giorno" : "giorni"} rimanenti
        </p>
        <p className="mt-1 text-muted-foreground">
          Hai accesso completo a CRM, Booking, AI Assistant e Il mio sito fino al{" "}
          {trial.endsAt
            ? new Date(`${trial.endsAt}T12:00:00`).toLocaleDateString("it-IT")
            : "—"}
          .
        </p>
      </div>
    </div>
  );
}
