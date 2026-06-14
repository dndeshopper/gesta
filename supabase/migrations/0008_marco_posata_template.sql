-- Template grafico Marco Posata (White Diamond)

alter table public.aziende
  drop constraint if exists aziende_site_template_check;

alter table public.aziende
  add constraint aziende_site_template_check
  check (site_template in ('generic', 'interior-designer', 'marco-posata'));

-- Assegna a Marco Posata e precompila contenuti White Diamond
update public.aziende
set
  site_template = 'marco-posata',
  categoria = 'Emotional Design',
  hero_titolo = coalesce(nullif(trim(hero_titolo), ''), nome_attivita, 'White Diamond Emotional Design'),
  hero_sottotitolo = coalesce(
    nullif(trim(hero_sottotitolo), ''),
    'Spazi che raccontano chi sei. Progettati intorno a te.'
  ),
  about_testo = coalesce(
    nullif(trim(about_testo), ''),
    'Interior designer con oltre dieci anni di esperienza. Ogni progetto nasce dall''ascolto: traduco emozioni e stile di vita in ambienti unici, curati nel dettaglio.'
  ),
  telefono = coalesce(telefono, '+39 338 575 3210'),
  email = coalesce(email, 'info@marcoposata.com'),
  servizi = case
    when servizi is null or servizi = '[]'::jsonb then '[
      {"id":"mp-svc-1","nome":"Interior Design","descrizione":"Progettazione completa di interni residenziali e commerciali.","prezzo":"Su preventivo"},
      {"id":"mp-svc-2","nome":"Restyling ambienti","descrizione":"Rinnovamento e valorizzazione degli spazi esistenti.","prezzo":"Su preventivo"},
      {"id":"mp-svc-3","nome":"Consulenza personalizzata","descrizione":"Primo incontro per definire concept, tempi e budget.","prezzo":"Consulenza gratuita"}
    ]'::jsonb
    else servizi
  end,
  knowledge_base = coalesce(
    nullif(trim(knowledge_base), ''),
    'Marco Posata — White Diamond Emotional Design. Interior design su misura, restyling e consulenza. Contatti: +39 338 575 3210, info@marcoposata.com.'
  )
where lower(nome_attivita) like '%marco%posata%'
   or lower(nome_attivita) like '%white diamond%'
   or lower(coalesce(email, '')) like '%marcoposata%';
