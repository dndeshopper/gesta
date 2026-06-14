-- Hero provvisorio (sostituisci da Admin → Sito vetrina con la tua foto)
update public.aziende
set hero_immagine_url = 'https://images.unsplash.com/photo-1618221195710-e326f55f5060?w=1920&q=80'
where site_slug = 'whitediamonddesign'
  and (hero_immagine_url is null or trim(hero_immagine_url) = '');
