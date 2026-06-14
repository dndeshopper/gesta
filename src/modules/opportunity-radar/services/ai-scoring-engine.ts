/** Badge colore in base allo score AI */
export function getScoreTier(score: number): {
  label: string;
  className: string;
} {
  if (score >= 90) {
    return {
      label: "Alta priorità",
      className: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30",
    };
  }
  if (score >= 70) {
    return {
      label: "Media priorità",
      className: "bg-amber-500/15 text-amber-400 ring-amber-500/30",
    };
  }
  return {
    label: "Bassa priorità",
    className: "bg-red-500/15 text-red-400 ring-red-500/30",
  };
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}
