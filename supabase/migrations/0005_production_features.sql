-- GESTA: CRM note, Booking avanzato, CMS sito cliente, AI chat, RLS

-- ---------------------------------------------------------------------------
-- CRM: note sui lead
-- ---------------------------------------------------------------------------
alter table public.leads
  add column if not exists note text;

-- ---------------------------------------------------------------------------
-- Booking: disponibilità, stato, collegamenti CRM/AI
-- ---------------------------------------------------------------------------
create table if not exists public.booking_availability (
  id              uuid primary key default gen_random_uuid(),
  utente_id       uuid not null references public.users (id) on delete cascade,
  giorno_settimana smallint not null check (giorno_settimana between 0 and 6),
  ora_inizio      time not null,
  ora_fine        time not null,
  slot_minuti     smallint not null default 60 check (slot_minuti between 15 and 240),
  created_at      timestamptz not null default now()
);

create index if not exists idx_booking_availability_utente
  on public.booking_availability (utente_id);

alter table public.appointments
  add column if not exists lead_id uuid references public.leads (id) on delete set null;

alter table public.appointments
  add column if not exists ai_conversation_id uuid references public.ai_conversations (id) on delete set null;

alter table public.appointments
  add column if not exists cliente_email text;

alter table public.appointments
  add column if not exists stato text not null default 'in_attesa';

alter table public.appointments
  drop constraint if exists appointments_stato_check;

alter table public.appointments
  add constraint appointments_stato_check
  check (stato in ('in_attesa', 'confermato', 'annullato'));

alter table public.appointments
  add column if not exists conferma_inviata_at timestamptz;

-- ---------------------------------------------------------------------------
-- CMS sito cliente + knowledge base AI
-- ---------------------------------------------------------------------------
alter table public.aziende
  add column if not exists site_slug text unique;

alter table public.aziende
  add column if not exists knowledge_base text;

alter table public.aziende
  add column if not exists hero_titolo text;

alter table public.aziende
  add column if not exists hero_sottotitolo text;

alter table public.aziende
  add column if not exists hero_immagine_url text;

alter table public.aziende
  add column if not exists about_testo text;

alter table public.aziende
  add column if not exists servizi jsonb not null default '[]'::jsonb;

alter table public.aziende
  add column if not exists social_links jsonb not null default '{}'::jsonb;

create index if not exists idx_aziende_site_slug on public.aziende (site_slug);

-- ---------------------------------------------------------------------------
-- AI: conversazioni multi-messaggio + lead
-- ---------------------------------------------------------------------------
alter table public.ai_conversations
  add column if not exists messaggi jsonb not null default '[]'::jsonb;

alter table public.ai_conversations
  add column if not exists lead_id uuid references public.leads (id) on delete set null;

alter table public.ai_conversations
  add column if not exists cliente_email text;

alter table public.ai_conversations
  add column if not exists updated_at timestamptz not null default now();

-- ---------------------------------------------------------------------------
-- Storage immagini sito (bucket pubblico)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-images',
  'site-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- RLS: blocca accesso diretto anon/authenticated (app usa service role)
-- ---------------------------------------------------------------------------
alter table public.leads enable row level security;
alter table public.appointments enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.booking_availability enable row level security;
alter table public.reviews enable row level security;
alter table public.quotes enable row level security;
alter table public.marketing_campaigns enable row level security;
alter table public.support_tickets enable row level security;
alter table public.aziende enable row level security;
alter table public.users enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'leads', 'appointments', 'ai_conversations', 'booking_availability',
    'reviews', 'quotes', 'marketing_campaigns', 'support_tickets', 'aziende', 'users'
  ]
  loop
    execute format(
      'drop policy if exists deny_direct_access on public.%I', t
    );
    execute format(
      'create policy deny_direct_access on public.%I for all using (false)', t
    );
  end loop;
end $$;
