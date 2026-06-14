"use client";

import { MarcoLuxuryChat } from "@/components/site/marco-luxury-chat";
import { useSiteAiChatContext } from "@/components/site/ai-chat-context";

export function SiteAiChatPanelLuxury() {
  const { messages, input, setInput, send, sendMessage, loading, error } =
    useSiteAiChatContext();

  return (
    <MarcoLuxuryChat
      messages={messages}
      input={input}
      setInput={setInput}
      send={send}
      sendMessage={sendMessage}
      loading={loading}
      error={error}
      bodyClassName="max-h-[360px] sm:max-h-[420px]"
      footerNote="Conversazione salvata · puoi continuare anche dalla chat in basso a destra"
    />
  );
}
