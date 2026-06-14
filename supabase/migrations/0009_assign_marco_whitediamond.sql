-- Assegna template Marco Posata al cliente White Diamond (Marco Posata)

update public.aziende
set
  site_template = 'marco-posata',
  nome_attivita = 'White Diamond Emotional Design',
  categoria = 'Emotional Design',
  hero_titolo = 'Spazi che raccontano chi sei. Progettati intorno a te.',
  hero_sottotitolo = 'Interior design su misura — dal concept alla realizzazione, con cura di ogni dettaglio.',
  about_testo = 'Sono Marco Posata, interior designer con oltre dieci anni di esperienza. Non progetto semplicemente ambienti: progetto il modo in cui li vivrai. Ogni spazio nasce dall''ascolto delle tue emozioni e del tuo stile di vita.',
  telefono = '+39 338 575 3210',
  email = coalesce(nullif(trim(email), ''), 'info@marcoposata.com'),
  servizi = '[
    {"id":"mp-svc-1","nome":"Interior Design","descrizione":"Progettazione completa di interni residenziali e commerciali, dal concept alla realizzazione.","prezzo":"Su preventivo"},
    {"id":"mp-svc-2","nome":"Restyling ambienti","descrizione":"Rinnovamento e valorizzazione degli spazi esistenti senza stravolgere l''anima della casa.","prezzo":"Su preventivo"},
    {"id":"mp-svc-3","nome":"Consulenza personalizzata","descrizione":"Primo incontro per definire esigenze, tempi e budget del progetto.","prezzo":"Consulenza gratuita"}
  ]'::jsonb,
  knowledge_base = 'Marco Posata — White Diamond Emotional Design. Interior design, restyling e consulenza personalizzata. Tel +39 338 575 3210, email info@marcoposata.com. Zona operativa Italia.',
  social_links = coalesce(social_links, '{}'::jsonb)
where site_slug = 'whitediamonddesign'
   or lower(nome_attivita) like '%whitediamond%'
   or lower(coalesce(email, '')) like '%whitediamonddesign%';
