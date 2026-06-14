-- GESTA: trial abbonamenti, RLS dati sensibili, storage sito

-- ---------------------------------------------------------------------------
-- Abbonamenti: stati trial / active / expired / cancelled
-- ---------------------------------------------------------------------------
alter table public.subscriptions
  drop constraint if exists subscriptions_stato_pagamento_check;

alter table public.subscriptions
  add constraint subscriptions_stato_pagamento_check
  check (stato_pagamento in ('trial', 'active', 'expired', 'cancelled'));

-- ---------------------------------------------------------------------------
-- Storage immagini sito (bucket pubblico, upload solo service role)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-images',
  'site-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists site_images_public_read on storage.objects;
create policy site_images_public_read on storage.objects
  for select
  using (bucket_id = 'site-images');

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
alter table public.subscriptions enable row level security;
alter table public.user_modules enable row level security;
alter table public.invoices enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'leads', 'appointments', 'ai_conversations', 'booking_availability',
    'reviews', 'quotes', 'marketing_campaigns', 'support_tickets',
    'aziende', 'users', 'subscriptions', 'user_modules', 'invoices'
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
