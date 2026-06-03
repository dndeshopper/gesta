import { CalendarDays } from "lucide-react";

export const meta = {
  slug: "booking",
  name: "Booking",
  description: "Calendario e prenotazioni appuntamenti.",
  icon: CalendarDays,
  category: "operations",
} as const;

export { default as component } from "./component";
