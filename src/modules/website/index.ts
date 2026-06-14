import { Globe } from "lucide-react";

export const meta = {
  slug: "website",
  name: "Il mio sito",
  description: "Anteprima e gestione del tuo sito web GESTA.",
  icon: Globe,
  category: "content",
} as const;

export { default as component } from "./component";
