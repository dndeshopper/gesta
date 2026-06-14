-- PARTE 1: esegui per prima in Supabase SQL Editor → Run
create extension if not exists "pgcrypto";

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

insert into public.modules (slug, name, description, icon, category) values
  ('crm',          'CRM',          'Gestione lead e pipeline di vendita.',        'Users',          'sales'),
  ('booking',      'Booking',      'Calendario e prenotazioni appuntamenti.',     'CalendarDays',   'operations'),
  ('ai-assistant', 'AI Assistant', 'Assistente AI con knowledge base cliente.',   'Bot',            'ai'),
  ('reviews',      'Reviews',      'Raccolta e gestione recensioni.',             'Star',           'marketing'),
  ('whatsapp',     'WhatsApp',     'Conversazioni e automazioni WhatsApp.',       'MessageCircle',  'communication'),
  ('website',      'Il mio sito',  'Anteprima e gestione del tuo sito web GESTA.', 'Globe',          'content')
on conflict (slug) do nothing;
