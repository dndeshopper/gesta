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
-- Dati operativi reali (vuoti finché non inseriti)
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
