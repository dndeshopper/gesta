import { MessageCircle } from "lucide-react";

export const meta = {
  slug: "whatsapp",
  name: "WhatsApp",
  description: "Conversazioni e automazioni WhatsApp.",
  icon: MessageCircle,
  category: "communication",
} as const;

export { default as component } from "./component";
