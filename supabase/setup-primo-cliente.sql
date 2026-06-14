-- GESTA — Setup completo prima del primo cliente
-- Copia tutto nel Supabase SQL Editor → Run (una sola volta)
-- Poi verifica: npm run db:check

-- ========== PARTE 4: funzionalità produzione ==========

-- CRM note
alter table public.leads add column if not exists note text;

-- Booking disponibilità
create table if not exists public.booking_availability (
  id              uuid primary key default gen_random_uuid(),
  utente_id       uuid not null references public.users (id) on delete cascade,
  giorno_settimana smallint not null check (giorno_settimana between 0 and 6),
  ora_inizio      time not null,
  ora_fine        time not null,
  slot_minuti     smallint not null default 60 check (slot_minuti between 15 and 240),
  created_at      timestamptz not null default now()
);

alter table public.appointments add column if not exists lead_id uuid references public.leads (id) on delete set null;
alter table public.appointments add column if not exists ai_conversation_id uuid references public.ai_conversations (id) on delete set null;
alter table public.appointments add column if not exists cliente_email text;
alter table public.appointments add column if not exists conferma_inviata_at timestamptz;

alter table public.appointments add column if not exists stato text not null default 'in_attesa';
alter table public.appointments drop constraint if exists appointments_stato_check;
alter table public.appointments add constraint appointments_stato_check check (stato in ('in_attesa', 'confermato', 'annullato'));

-- CMS sito
alter table public.aziende add column if not exists site_slug text unique;
alter table public.aziende add column if not exists knowledge_base text;
alter table public.aziende add column if not exists hero_titolo text;
alter table public.aziende add column if not exists hero_sottotitolo text;
alter table public.aziende add column if not exists hero_immagine_url text;
alter table public.aziende add column if not exists about_testo text;
alter table public.aziende add column if not exists servizi jsonb not null default '[]'::jsonb;
alter table public.aziende add column if not exists social_links jsonb not null default '{}'::jsonb;
alter table public.aziende add column if not exists site_template text not null default 'generic';
alter table public.aziende drop constraint if exists aziende_site_template_check;
alter table public.aziende add constraint aziende_site_template_check check (site_template in ('generic', 'interior-designer'));

-- AI conversazioni estese
alter table public.ai_conversations add column if not exists messaggi jsonb not null default '[]'::jsonb;
alter table public.ai_conversations add column if not exists lead_id uuid references public.leads (id) on delete set null;
alter table public.ai_conversations add column if not exists cliente_email text;
alter table public.ai_conversations add column if not exists updated_at timestamptz not null default now();

-- Backfill slug per clienti esistenti
update public.aziende
set site_slug = lower(
  regexp_replace(
    regexp_replace(
      translate(nome_attivita, 'àáâãäåèéêëìíîïòóôõöùúûüñç', 'aaaaaaeeeeiiiiooooouuuunc'),
      '[^a-zA-Z0-9]+', '-', 'g'
    ),
    '(^-+|-+$)', '', 'g'
  )
)
where site_slug is null and nome_attivita is not null;

update public.aziende
set website_url = coalesce(
  nullif(trim(both from replace(replace(website_url, 'http://localhost:3000', ''), 'https://localhost:3000', '')), ''),
  'http://localhost:3000/s/' || site_slug
)
where site_slug is not null;

-- Storage immagini
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

-- ========== PARTE 5: solo 4 moduli per cliente ==========

update public.user_modules um
set enabled = false
from public.modules m
where um.module_id = m.id
  and m.slug not in ('crm', 'booking', 'ai-assistant', 'website');

insert into public.user_modules (utente_id, module_id, enabled)
select u.id, m.id, true
from public.users u
cross join public.modules m
where u.is_admin = false
  and m.slug in ('crm', 'booking', 'ai-assistant', 'website')
  and m.active = true
on conflict (utente_id, module_id) do update set enabled = true;

-- ========== PARTE 6: trial, RLS, storage (vedi anche migrations/0006_trial_rls_storage.sql) ==========
-- Se usi npm run db:full-setup questa parte viene applicata automaticamente.
