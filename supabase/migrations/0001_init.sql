-- GESTA — Dynamic modules / multi-tenant schema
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
  ('whatsapp',     'WhatsApp',     'Conversazioni e automazioni WhatsApp.',       'MessageCircle',  'communication')
on conflict (slug) do nothing;

-- Demo clients
insert into public.clients (company_name, email, plan, is_admin) values
  ('Barbiere Forlì',  'clientea@gesta.app', 'business', true),
  ('Studio Dentista', 'clientb@gesta.app',  'growth',   false)
on conflict (email) do nothing;

-- Client A → CRM, Booking, AI Assistant
insert into public.client_modules (client_id, module_id, enabled)
select c.id, m.id, true
from public.clients c
join public.modules m on m.slug in ('crm', 'booking', 'ai-assistant')
where c.email = 'clientea@gesta.app'
on conflict (client_id, module_id) do nothing;

-- Client B → CRM, Booking, Reviews, WhatsApp
insert into public.client_modules (client_id, module_id, enabled)
select c.id, m.id, true
from public.clients c
join public.modules m on m.slug in ('crm', 'booking', 'reviews', 'whatsapp')
where c.email = 'clientb@gesta.app'
on conflict (client_id, module_id) do nothing;

-- Client B → custom module "Dentista"
insert into public.custom_modules (client_id, name, slug, description, component_path)
select c.id, 'Custom Dentista', 'custom-dentista', 'Modulo su misura per lo studio dentistico.', 'custom'
from public.clients c
where c.email = 'clientb@gesta.app'
on conflict (client_id, slug) do nothing;
