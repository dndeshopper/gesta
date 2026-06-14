-- GESTA: tabelle operative per moduli reviews, quotes, marketing, estensioni

alter table public.users
  add column if not exists account_status text not null default 'active'
    check (account_status in ('active', 'disabled'));

alter table public.user_modules
  add column if not exists config jsonb not null default '{}'::jsonb;

alter table public.automations
  add column if not exists descrizione text;

alter table public.ai_conversations
  add column if not exists cliente_nome text;

create table if not exists public.support_tickets (
  id          uuid primary key default gen_random_uuid(),
  utente_id   uuid not null references public.users (id) on delete cascade,
  titolo      text not null,
  messaggio   text,
  stato       text not null default 'aperto'
    check (stato in ('aperto', 'in_lavorazione', 'chiuso')),
  priorita    text not null default 'normale'
    check (priorita in ('bassa', 'normale', 'alta')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  utente_id   uuid not null references public.users (id) on delete cascade,
  autore      text not null,
  voto        integer not null check (voto >= 1 and voto <= 5),
  testo       text,
  fonte       text,
  created_at  timestamptz not null default now()
);

create table if not exists public.quotes (
  id            uuid primary key default gen_random_uuid(),
  utente_id     uuid not null references public.users (id) on delete cascade,
  titolo        text not null,
  cliente_nome  text,
  importo       numeric(10,2) not null default 0,
  stato         text not null default 'bozza'
    check (stato in ('bozza', 'inviato', 'accettato', 'rifiutato')),
  scadenza      date,
  note          text,
  created_at    timestamptz not null default now()
);

create table if not exists public.marketing_campaigns (
  id          uuid primary key default gen_random_uuid(),
  utente_id   uuid not null references public.users (id) on delete cascade,
  nome        text not null,
  canale      text not null default 'email',
  stato       text not null default 'bozza'
    check (stato in ('bozza', 'attiva', 'completata')),
  messaggio   text,
  created_at  timestamptz not null default now()
);

create index if not exists idx_reviews_utente on public.reviews (utente_id);
create index if not exists idx_quotes_utente on public.quotes (utente_id);
create index if not exists idx_marketing_utente on public.marketing_campaigns (utente_id);
create index if not exists idx_support_tickets_utente on public.support_tickets (utente_id);
