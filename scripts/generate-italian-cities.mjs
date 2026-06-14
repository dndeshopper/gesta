import { writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const REGION_TO_SUBITO = {
  Abruzzo: "abruzzo",
  Basilicata: "basilicata",
  Calabria: "calabria",
  Campania: "campania",
  "Emilia-Romagna": "emilia-romagna",
  "Friuli-Venezia Giulia": "friuli-venezia-giulia",
  Lazio: "lazio",
  Liguria: "liguria",
  Lombardia: "lombardia",
  Marche: "marche",
  Molise: "molise",
  Piemonte: "piemonte",
  Puglia: "puglia",
  Sardegna: "sardegna",
  Sicilia: "sicilia",
  Toscana: "toscana",
  "Trentino-Alto Adige": "trentino-alto-adige",
  Umbria: "umbria",
  "Valle d'Aosta": "valle-d-aosta",
  Veneto: "veneto",
};

function slugify(nome) {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/'/g, "")
    .replace(/\s+/g, "-");
}

function keyify(nome) {
  return slugify(nome).replace(/-/g, "_");
}

const res = await fetch(
  "https://raw.githubusercontent.com/matteocontrini/comuni-json/master/comuni.json"
);
const comuni = await res.json();

const byKey = {};
const labels = {};

for (const c of comuni) {
  const region = REGION_TO_SUBITO[c.regione.nome];
  if (!region) continue;
  const slug = slugify(c.nome);
  const key = keyify(c.nome);
  byKey[key] = region;
  labels[key] = c.nome;
  // also slug without special chars for URLs
  byKey[slug.replace(/-/g, "_")] = region;
}

const out = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../src/modules/opportunity-radar/data/italian-cities-region.ts"
);

const content = `/** Comuni italiani → slug regione Subito. Generato da ISTAT (${Object.keys(byKey).length} voci). */

export const ITALIAN_CITY_REGION: Record<string, string> = ${JSON.stringify(byKey, null, 0)};

export const ITALIAN_CITY_LABELS: Record<string, string> = ${JSON.stringify(labels, null, 0)};

export const SUBITO_REGIONS = ${JSON.stringify([...new Set(Object.values(REGION_TO_SUBITO))])} as const;
`;

writeFileSync(out, content);
console.log("Written", out, "entries", Object.keys(byKey).length);
