"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useSiteAiChat } from "@/hooks/use-site-ai-chat";

type SiteAiChatContextValue = ReturnType<typeof useSiteAiChat>;

const SiteAiChatContext = createContext<SiteAiChatContextValue | null>(null);

export { SiteAiChatContext };

export function SiteAiChatProvider({
  siteSlug,
  children,
}: {
  siteSlug: string;
  children: ReactNode;
}) {
  const chat = useSiteAiChat(siteSlug);
  return (
    <SiteAiChatContext.Provider value={chat}>{children}</SiteAiChatContext.Provider>
  );
}

export function useSiteAiChatContext() {
  const ctx = useContext(SiteAiChatContext);
  if (!ctx) {
    throw new Error("useSiteAiChatContext must be used within SiteAiChatProvider");
  }
  return ctx;
}
