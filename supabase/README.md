# Configurazione Supabase per GESTA

## 1. Crea il progetto Supabase

1. Vai su [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. **New project** → scegli nome (es. `gesta-prod`), password database, regione (es. `eu-central-1`)
3. Attendi che il progetto sia pronto (~2 minuti)

## 2. Copia le chiavi API

Nel progetto: **Project Settings** → **API**

| Variabile `.env.local` | Dove trovarla |
|------------------------|---------------|
| `NEXT_PUBLIC_SUPABASE_URL` | **Project URL** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **anon public** |
| `SUPABASE_SERVICE_ROLE_KEY` | **service_role** (segreta, solo server) |

## 3. Configura `.env.local`

Nella root del progetto GESTA, apri `.env.local` e inserisci:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

NEXT_PUBLIC_SUPABASE_URL=https://TUO-PROJECT-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

SESSION_SECRET=una-stringa-casuale-di-almeno-32-caratteri
```

Genera `SESSION_SECRET` con PowerShell:

```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 40 | ForEach-Object { [char]$_ })
```

## 4. Esegui lo schema SQL

1. Supabase Dashboard → **SQL Editor** → **New query**
2. Apri il file `supabase/setup-completo.sql` da questo repo
3. Incolla tutto il contenuto → **Run**

In alternativa, esegui in ordine:
- `supabase/migrations/0001_init.sql`
- `supabase/migrations/0002_production_auth.sql`

## 5. Migration produzione (obbligatorio prima del primo cliente)

**Opzione A — automatica (consigliata)** con `DATABASE_URL` in `.env.local`:

```bash
npm run db:full-setup
```

Applica in ordine: moduli, utenti, RBAC, CRM/Booking/CMS/AI, solo 4 moduli, trial + RLS + storage.

**Opzione B — manuale** nel SQL Editor, in ordine:

1. `supabase/setup-completo.sql` (se database vuoto)
2. `supabase/setup-primo-cliente.sql` — CMS, Booking, AI, 4 moduli
3. `supabase/migrations/0006_trial_rls_storage.sql` — trial, sicurezza, bucket immagini

**Opzione C — singole migration** (se hai già le tabelle base):

```bash
npm run db:migrate
npm run db:migrate:rls
```

## 6. Verifica readiness

```bash
npm run db:check
```

Deve risultare **✅ Supabase pronto per il primo cliente** (tabelle, 4 moduli, colonne parte4).

## 7. Riavvia il sito

```bash
npm run dev
```

Vai su [http://localhost:3000/area-clienti](http://localhost:3000/area-clienti) e **Crea account**. I dati andranno su Supabase (non più in `.gesta/` locale).

### Primo admin

Dopo la registrazione, in SQL Editor:

```sql
update public.users
set is_admin = true
where email = 'tua-email@esempio.it';
```

## Risoluzione problemi

| Errore | Soluzione |
|--------|-----------|
| `relation "users" does not exist` | Esegui `setup-completo.sql` |
| `Moduli nel catalogo: 0` | Riesegui la parte seed di `0001_init.sql` |
| Registrazione usa ancora `.gesta/` | Manca una delle 3 chiavi Supabase in `.env.local` |
| `Invalid API key` | Controlla di aver copiato URL e chiavi senza spazi |

## Sicurezza

- **Non** committare `.env.local` (è in `.gitignore`)
- **Non** esporre `SUPABASE_SERVICE_ROLE_KEY` nel frontend
- In produzione usa variabili d'ambiente del hosting (Vercel, ecc.)
