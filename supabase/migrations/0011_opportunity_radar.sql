-- Modulo premium Radar Opportunità AI (dopo CRM in sidebar)

insert into public.modules (slug, name, description, icon, category, active)
values (
  'opportunity-radar',
  'Radar Opportunità',
  'Motore AI che individua opportunità di business ad alta conversione.',
  'Target',
  'ai',
  true
)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  category = excluded.category,
  active = excluded.active;

-- Abilita per tutti i clienti esistenti
insert into public.user_modules (utente_id, module_id, enabled)
select u.id, m.id, true
from public.users u
cross join public.modules m
where u.is_admin = false
  and m.slug = 'opportunity-radar'
on conflict (utente_id, module_id) do update set enabled = true;
