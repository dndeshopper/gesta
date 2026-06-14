-- GESTA: template grafico per sito cliente (layout React)

alter table public.aziende
  add column if not exists site_template text not null default 'generic';

alter table public.aziende
  drop constraint if exists aziende_site_template_check;

alter table public.aziende
  add constraint aziende_site_template_check
  check (site_template in ('generic', 'interior-designer'));

-- Clienti interior designer esistenti → template luxury
update public.aziende
set site_template = 'interior-designer'
where site_template = 'generic'
  and (
    lower(coalesce(categoria, '')) like '%interior%'
    or lower(coalesce(hero_sottotitolo, '')) like '%interni%'
  );
