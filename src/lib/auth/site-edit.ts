import "server-only";

import { getImpersonateUserId, getSession } from "@/lib/auth/session";
import { getUserById } from "@/lib/data/users";

/** Solo admin (impersonificazione o pannello admin) può modificare sito e grafiche. */
export async function canEditClientSite(): Promise<boolean> {
  const session = await getSession();
  if (!session || session.role !== "admin") return false;
  const admin = await getUserById(session.userId);
  return Boolean(admin?.isAdmin);
}

export async function isAdminImpersonatingClient(): Promise<boolean> {
  const session = await getSession();
  if (session?.role !== "admin") return false;
  return Boolean(await getImpersonateUserId());
}

/**
 * Risolve l'utente cliente da modificare.
 * - Admin con clientId esplicito (pannello admin)
 * - Admin in impersonificazione (dashboard cliente)
 */
export async function resolveSiteEditUtenteId(
  explicitClientId?: string
): Promise<string> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    throw new Error(
      "Il sito è gestito dal team GESTA. Contattaci per richiedere modifiche."
    );
  }

  const admin = await getUserById(session.userId);
  if (!admin?.isAdmin) {
    throw new Error("Accesso non autorizzato");
  }

  if (explicitClientId?.trim()) {
    return explicitClientId.trim();
  }

  const impersonateId = await getImpersonateUserId();
  if (impersonateId) return impersonateId;

  throw new Error(
    "Modifica sito disponibile solo dall'area Admin o in impersonificazione."
  );
}
