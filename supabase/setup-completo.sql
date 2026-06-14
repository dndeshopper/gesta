-- GESTA â€” Dynamic modules / multi-tenant schema
-- Run with the Supabase SQL editor or `supabase db push`.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.clients (
  id            uuid primary key default gen_random_uuid(),
  company_name  text not null,
  email         text not null unique,
  plan          text not null default 'starter',
  is_admin      boolean not null default false,
  auth_user_id  uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now()
);

create table if not exists public.modules (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  name         text not null,
  description  text,
  icon         text,
  category     text not null default 'general',
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

create table if not exists public.client_modules (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients (id) on delete cascade,
  module_id   uuid not null references public.modules (id) on delete cascade,
  enabled     boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (client_id, module_id)
);

create table if not exists public.custom_modules (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references public.clients (id) on delete cascade,
  name            text not null,
  slug            text not null,
  description     text,
  component_path  text not null default 'custom',
  created_at      timestamptz not null default now(),
  unique (client_id, slug)
);

create index if not exists idx_client_modules_client on public.client_modules (client_id);
create index if not exists idx_custom_modules_client on public.custom_modules (client_id);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

-- Returns the client row id for the currently authenticated user.
create or replace function public.current_client_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.clients where auth_user_id = auth.uid() limit 1;
$$;

-- Whether the current user is an admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.clients where auth_user_id = auth.uid() limit 1), false);
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.clients        enable row level security;
alter table public.modules        enable row level security;
alter table public.client_modules enable row level security;
alter table public.custom_modules enable row level security;

-- clients: a user sees only their own row; admins see all.
drop policy if exists clients_select on public.clients;
create policy clients_select on public.clients
  for select using (auth_user_id = auth.uid() or public.is_admin());

drop policy if exists clients_admin_write on public.clients;
create policy clients_admin_write on public.clients
  for all using (public.is_admin()) with check (public.is_admin());

-- modules: any authenticated user can read the catalog; only admins write.
drop policy if exists modules_select on public.modules;
create policy modules_select on public.modules
  for select using (auth.role() = 'authenticated');

drop policy if exists modules_admin_write on public.modules;
create policy modules_admin_write on public.modules
  for all using (public.is_admin()) with check (public.is_admin());

-- client_modules: a client reads only its own assignments; admins manage all.
drop policy if exists client_modules_select on public.client_modules;
create policy client_modules_select on public.client_modules
  for select using (client_id = public.current_client_id() or public.is_admin());

drop policy if exists client_modules_admin_write on public.client_modules;
create policy client_modules_admin_write on public.client_modules
  for all using (public.is_admin()) with check (public.is_admin());

-- custom_modules: a client reads only its own; admins manage all.
drop policy if exists custom_modules_select on public.custom_modules;
create policy custom_modules_select on public.custom_modules
  for select using (client_id = public.current_client_id() or public.is_admin());

drop policy if exists custom_modules_admin_write on public.custom_modules;
create policy custom_modules_admin_write on public.custom_modules
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Seed data (matches the in-code module registry slugs)
-- ---------------------------------------------------------------------------

insert into public.modules (slug, name, description, icon, category) values
  ('crm',          'CRM',          'Gestione lead e pipeline di vendita.',        'Users',          'sales'),
  ('booking',      'Booking',      'Calendario e prenotazioni appuntamenti.',     'CalendarDays',   'operations'),
  ('ai-assistant', 'AI Assistant', 'Assistente AI con knowledge base cliente.',   'Bot',            'ai'),
  ('reviews',      'Reviews',      'Raccolta e gestione recensioni.',             'Star',           'marketing'),
  ('whatsapp',     'WhatsApp',     'Conversazioni e automazioni WhatsApp.',       'MessageCircle',  'communication'),
  ('website',      'Il mio sito',  'Anteprima e gestione del tuo sito web GESTA.', 'Globe',          'content')
on conflict (slug) do nothing;
-- GESTA Production: utenti reali, aziende, metriche, abbonamenti
-- Esegui dopo 0001_init.sql oppure su database pulito.

-- ---------------------------------------------------------------------------
-- Utenti (autenticazione custom, bcrypt)
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id                  uuid primary key default gen_random_uuid(),
  nome                text not null,
  cognome             text not null,
  email               text not null unique,
  password_hash       text not null,
  codice_cliente      text not null unique,
  piano_attivo        text not null default 'starter',
  is_admin            boolean not null default false,
  reset_token         text,
  reset_token_expires timestamptz,
  created_at          timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (email);
create index if not exists idx_users_codice on public.users (codice_cliente);

-- ---------------------------------------------------------------------------
-- Aziende (una per utente alla registrazione)
-- ---------------------------------------------------------------------------
create table if not exists public.aziende (
  id              uuid primary key default gen_random_uuid(),
  utente_id       uuid not null unique references public.users (id) on delete cascade,
  nome_attivita   text not null,
  categoria       text,
  telefono        text,
  email           text,
  indirizzo       text,
  custom_domain   text,
  domain_status   text not null default 'not_connected',
  website_url     text,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Moduli assegnati per utente (sostituisce client_modules)
-- ---------------------------------------------------------------------------
create table if not exists public.user_modules (
  id          uuid primary key default gen_random_uuid(),
  utente_id   uuid not null references public.users (id) on delete cascade,
  module_id   uuid not null references public.modules (id) on delete cascade,
  enabled     boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (utente_id, module_id)
);

-- ---------------------------------------------------------------------------
-- Dati operativi reali (vuoti finchÃ© non inseriti)
-- ---------------------------------------------------------------------------
create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  utente_id   uuid not null references public.users (id) on delete cascade,
  nome        text not null,
  email       text,
  telefono    text,
  fonte       text,
  stato       text not null default 'nuovo',
  created_at  timestamptz not null default now()
);

create table if not exists public.appointments (
  id          uuid primary key default gen_random_uuid(),
  utente_id   uuid not null references public.users (id) on delete cascade,
  titolo      text not null,
  cliente_nome text,
  starts_at   timestamptz not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id          uuid primary key default gen_random_uuid(),
  utente_id   uuid not null references public.users (id) on delete cascade,
  messaggio   text,
  risolta     boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.automations (
  id          uuid primary key default gen_random_uuid(),
  utente_id   uuid not null references public.users (id) on delete cascade,
  nome        text not null,
  attiva      boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Abbonamento e fatture
-- ---------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id                uuid primary key default gen_random_uuid(),
  utente_id         uuid not null unique references public.users (id) on delete cascade,
  piano             text not null default 'starter',
  prezzo_mensile    numeric(10,2) not null default 99.00,
  stato_pagamento   text not null default 'active',
  prossimo_rinnovo  date,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.invoices (
  id            uuid primary key default gen_random_uuid(),
  utente_id     uuid not null references public.users (id) on delete cascade,
  numero        text not null,
  importo       numeric(10,2) not null,
  stato         text not null default 'paid',
  data_fattura  date not null default current_date,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Moduli custom per utente
-- ---------------------------------------------------------------------------
create table if not exists public.user_custom_modules (
  id              uuid primary key default gen_random_uuid(),
  utente_id       uuid not null references public.users (id) on delete cascade,
  name            text not null,
  slug            text not null,
  description     text,
  component_path  text not null default 'custom',
  created_at      timestamptz not null default now(),
  unique (utente_id, slug)
);

-- Abilita moduli starter per nuovi utenti (gestito dall'app alla registrazione)
