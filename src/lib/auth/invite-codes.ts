import "server-only";

export type InviteEntry = {
  email: string;
  nome: string;
  cognome: string;
  nomeAttivita: string;
  isAdmin?: boolean;
};

/** Codici invito integrati (es. 2511 = dashboard personale owner). */
const BUILTIN_CODES: Record<string, InviteEntry> = {
  "2511": {
    email: process.env.INVITE_OWNER_EMAIL ?? "gestaclienti@gmail.com",
    nome: "GESTA",
    cognome: "Admin",
    nomeAttivita: "Dashboard personale",
    isAdmin: true,
  },
};

function parseEnvCodes(): Record<string, Partial<InviteEntry>> {
  const raw = process.env.GESTA_INVITE_CODES?.trim();
  if (!raw) return {};

  const out: Record<string, Partial<InviteEntry>> = {};
  for (const part of raw.split(",")) {
    const piece = part.trim();
    if (!piece) continue;
    const sep = piece.indexOf(":");
    if (sep === -1) continue;
    const code = piece.slice(0, sep).trim().toUpperCase();
    const email = piece.slice(sep + 1).trim().toLowerCase();
    if (code && email) out[code] = { email };
  }
  return out;
}

export function normalizeInviteCode(input: string): string {
  return input.trim().toUpperCase();
}

export function resolveInviteEntry(code: string): InviteEntry | null {
  const key = normalizeInviteCode(code);
  if (!key) return null;

  const builtin = BUILTIN_CODES[key];
  const fromEnv = parseEnvCodes()[key];

  if (!builtin && !fromEnv?.email) return null;

  // Solo 2511 può essere admin; i codici da env sono sempre clienti
  const isAdmin = key === "2511";

  return {
    email: fromEnv?.email ?? builtin!.email,
    nome: fromEnv?.nome ?? builtin?.nome ?? "Cliente",
    cognome: fromEnv?.cognome ?? builtin?.cognome ?? "Invitato",
    nomeAttivita:
      fromEnv?.nomeAttivita ?? builtin?.nomeAttivita ?? "Attività invitata",
    isAdmin,
  };
}
