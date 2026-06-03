import { Star } from "lucide-react";

export const meta = {
  slug: "reviews",
  name: "Reviews",
  description: "Raccolta e gestione recensioni.",
  icon: Star,
  category: "marketing",
} as const;

export { default as component } from "./component";
