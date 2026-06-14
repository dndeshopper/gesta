-- GESTA: ogni cliente vede SOLO i 4 moduli core
-- crm, booking, ai-assistant, website

-- Disabilita tutti gli altri moduli per ogni utente non-admin
update public.user_modules um
set enabled = false
from public.modules m
where um.module_id = m.id
  and m.slug not in ('crm', 'booking', 'ai-assistant', 'website');

-- Assicura che i 4 moduli core siano abilitati per ogni cliente
insert into public.user_modules (utente_id, module_id, enabled)
select u.id, m.id, true
from public.users u
cross join public.modules m
where u.is_admin = false
  and m.slug in ('crm', 'booking', 'ai-assistant', 'website')
  and m.active = true
on conflict (utente_id, module_id) do update set enabled = true;
