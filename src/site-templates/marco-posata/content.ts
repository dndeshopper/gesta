import type { SiteService } from "@/lib/data/site-content";

export const MARCO_HERO_BG = "/site-templates/marco-posata/hero-bg.png";
export const MARCO_ABOUT_BG = "/site-templates/marco-posata/about-bg.png";

export const DEFAULT_ABOUT =
  "Ogni progetto nasce dall'ascolto. Credo che la bellezza stia nell'equilibrio tra estetica, " +
  "funzionalità e soprattutto nelle persone che vivranno quegli spazi.";

export const DEFAULT_SERVICES: SiteService[] = [
  { id: "1", nome: "Interior Design", descrizione: "Progettazione completa su misura.", prezzo: "" },
  { id: "2", nome: "Restyling Ambienti", descrizione: "Rinnovamento senza stravolgere l'anima dello spazio.", prezzo: "" },
  { id: "3", nome: "Consulenza Personalizzata", descrizione: "Primo incontro per definire concept e budget.", prezzo: "" },
];

export type TailorServiceIcon = "palette" | "film" | "orbit" | "ruler" | "layers";

export type TailorService = {
  id: string;
  icon: TailorServiceIcon;
  nome: string;
  descrizione: string;
};

/** Sezione homepage «Servizi su misura» — deliverable visuali */
export const TAILOR_SERVICES: TailorService[] = [
  {
    id: "render-8k",
    icon: "palette",
    nome: "Render 8K Illimitati",
    descrizione:
      "Immagini ad altissima risoluzione 8K per ogni angolazione della stanza. Revisioni illimitate fino alla tua completa soddisfazione.",
  },
  {
    id: "video-walkthrough",
    icon: "film",
    nome: "Video Walkthrough 2K",
    descrizione:
      "Video immersivi a 30fps in risoluzione 2K che permettono ai tuoi clienti di «camminare» virtualmente negli spazi progettati.",
  },
  {
    id: "render-360",
    icon: "orbit",
    nome: "Render 360° Interattivi",
    descrizione:
      "Viste panoramiche a 360 gradi di ogni ambiente per un'esperienza completamente immersiva del progetto.",
  },
  {
    id: "planimetrie-2d",
    icon: "ruler",
    nome: "Planimetrie 2D",
    descrizione:
      "Planimetrie tecniche dettagliate con misure precise, layout dei mobili e indicazioni funzionali.",
  },
  {
    id: "planimetrie-3d",
    icon: "layers",
    nome: "Planimetrie 3D",
    descrizione:
      "Rappresentazioni tridimensionali delle planimetrie per una comprensione immediata degli spazi e dei volumi.",
  },
];

export const PORTFOLIO = [
  {
    title: "Villa Contemporanea",
    tag: "Residenziale · Esterni",
    image: "/site-templates/marco-posata/portfolio/09-villa-moderna.png",
    span: "lg:col-span-2 lg:row-span-2",
  },
  {
    title: "Living Emotion",
    tag: "Open space · Living",
    image: "/site-templates/marco-posata/portfolio/02-living-open-space.png",
    span: "",
  },
  {
    title: "Sala & Pranzo",
    tag: "Zona giorno · Design",
    image: "/site-templates/marco-posata/portfolio/08-sala-pranzo.png",
    span: "",
  },
  {
    title: "Outdoor Living",
    tag: "Piscina · Pergola",
    image: "/site-templates/marco-posata/portfolio/01-piscina-esterna.png",
    span: "lg:col-span-2",
  },
  {
    title: "Bagno Botanico",
    tag: "Wellness · Private spa",
    image: "/site-templates/marco-posata/portfolio/03-bagno-botanico.png",
    span: "",
  },
  {
    title: "Bagno Vanity",
    tag: "Bagno · Luxury",
    image: "/site-templates/marco-posata/portfolio/04-bagno-vanity.png",
    span: "",
  },
  {
    title: "Bagno Emotional",
    tag: "Bagno · Su misura",
    image: "/site-templates/marco-posata/portfolio/07-bagno-emotional.png",
    span: "",
  },
  {
    title: "Bagno Wellness",
    tag: "Bagno · Rivestimenti",
    image: "/site-templates/marco-posata/portfolio/06-bagno-wellness.png",
    span: "",
  },
  {
    title: "Scale & Volumi",
    tag: "Architettura · Interni",
    image: "/site-templates/marco-posata/portfolio/05-scale-industrial.png",
    span: "lg:col-span-2",
  },
] as const;

export const TESTIMONIALS = [
  {
    quote:
      "Avevamo un trilocale da sistemare e non sapevamo da dove partire. Marco ci ha ascoltati subito, ci ha fatto vedere i render prima di scegliere materiali e oggi il soggiorno è finalmente uno spazio dove stiamo bene tutti insieme.",
    name: "Elena e Paolo B.",
    designation: "Ristrutturazione · Milano",
  },
  {
    quote:
      "Per il bagno volevo qualcosa di diverso dal solito, ma avevo paura di esagerare. Mi ha guidata passo passo con campioni e planimetrie: il risultato è curato e funzionale, non solo bello da vedere nelle foto.",
    name: "Giulia C.",
    designation: "Bagno su misura · Bologna",
  },
  {
    quote:
      "Lavoro in smart working e avevo bisogno di un angolo studio che non sembrasse improvvisato. Tempi rispettati, preventivo chiaro e pochi giri inutili: in due mesi abbiamo chiuso tutto senza stress.",
    name: "Andrea M.",
    designation: "Restyling zona giorno · Torino",
  },
];

export const FOOTER_NAV = [
  { href: "#hero", label: "Home" },
  { href: "#chi-sono", label: "Chi sono" },
  { href: "#consulenza-ai", label: "Consulenza AI" },
  { href: "#prenota", label: "Booking" },
  { href: "#servizi", label: "Servizi" },
  { href: "#portfolio", label: "Progetti" },
  { href: "#contatti", label: "Contatti" },
] as const;
