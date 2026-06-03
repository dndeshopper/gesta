import { Bot } from "lucide-react";

export const meta = {
  slug: "ai-assistant",
  name: "AI Assistant",
  description: "Assistente AI con knowledge base cliente.",
  icon: Bot,
  category: "ai",
} as const;

export { default as component } from "./component";
