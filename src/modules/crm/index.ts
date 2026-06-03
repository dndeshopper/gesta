import { Users } from "lucide-react";

export const meta = {
  slug: "crm",
  name: "CRM",
  description: "Gestione lead e pipeline di vendita.",
  icon: Users,
  category: "sales",
} as const;

export { default as component } from "./component";
