-- GESTA: RBAC admin, stato account, config moduli, ticket supporto, catalogo esteso

alter table public.users
  add column if not exists account_status text not null default 'active'
    check (account_status in ('active', 'disabled'));

alter table public.user_modules
  add column if not exists config jsonb not null default '{}'::jsonb;

-- Vista compatibile (client_id = utente_id; module_name via join modules)
create or replace view public.client_modules as
select
  um.id,
  um.utente_id as client_id,
  m.slug as module_name,
  um.enabled,
  um.config,
  um.created_at
from public.user_modules um
join public.modules m on m.id = um.module_id;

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

create index if not exists idx_support_tickets_utente on public.support_tickets (utente_id);

-- Catalogo moduli piattaforma (slug univoci)
insert into public.modules (slug, name, description, icon, category, active)
values
  ('leads', 'Lead Management', 'Gestione lead e contatti in ingresso.', 'UserPlus', 'sales', true),
  ('quotes', 'Preventivi', 'Creazione e tracciamento preventivi.', 'FileText', 'sales', true),
  ('invoices', 'Fatture', 'Fatturazione e documenti.', 'Receipt', 'finance', true),
  ('automations', 'Automazioni', 'Workflow e automazioni marketing.', 'Workflow', 'operations', true),
  ('analytics', 'Analytics', 'Statistiche e report attività.', 'BarChart3', 'analytics', true),
  ('support-tickets', 'Ticket Supporto', 'Richieste di assistenza clienti.', 'LifeBuoy', 'support', true),
  ('marketing', 'Marketing', 'Campagne e comunicazioni.', 'Megaphone', 'marketing', true),
  ('calendar', 'Calendario', 'Calendario condiviso e slot.', 'Calendar', 'operations', true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  category = excluded.category,
  active = excluded.active;
