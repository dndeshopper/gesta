import { Panel } from "@/components/dashboard/panel";
import { SITE } from "@/lib/constants";

export default function AdminSettingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Impostazioni sistema</h1>
      <Panel className="mt-8 space-y-4 p-6 text-sm">
        <div>
          <p className="text-muted-foreground">Email piattaforma</p>
          <p className="font-medium">{SITE.email}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Codice invito amministratore</p>
          <p className="font-mono font-medium">2511</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Riservato al proprietario (INVITE_OWNER_EMAIL). I clienti usano
            registrazione o codici invito da GESTA_INVITE_CODES senza privilegi
            admin.
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Moduli per cliente</p>
          <p>
            Tabella <code className="text-primary">user_modules</code> (vista{" "}
            <code className="text-primary">client_modules</code>) — attivazione
            da Admin → Moduli o scheda cliente.
          </p>
        </div>
      </Panel>
    </div>
  );
}
