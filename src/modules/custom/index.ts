import { Puzzle } from "lucide-react";

export const meta = {
  slug: "custom",
  name: "Modulo personalizzato",
  description: "Funzionalità su misura per singolo cliente.",
  icon: Puzzle,
  category: "custom",
} as const;

export { default as component } from "./component";
