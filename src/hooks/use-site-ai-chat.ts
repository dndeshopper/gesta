"use client";

import { useCallback, useState } from "react";

export type SiteAiChatMessage = { role: "user" | "assistant"; content: string };

type ChatApiResponse = {
  error?: string;
  reply?: string;
  conversationId?: string;
  leadId?: string;
};

export function useSiteAiChat(siteSlug: string) {
  const [messages, setMessages] = useState<SiteAiChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      setInput("");
      setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteSlug,
            conversationId,
            message: trimmed,
          }),
        });

        const data = (await res.json()) as ChatApiResponse;
        if (!res.ok) throw new Error(data.error ?? "Errore AI");

        if (data.conversationId) setConversationId(data.conversationId);
        if (data.reply) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: data.reply! },
          ]);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Errore imprevisto");
      } finally {
        setLoading(false);
      }
    },
    [conversationId, loading, siteSlug]
  );

  const send = useCallback(async () => {
    await sendMessage(input);
  }, [input, sendMessage]);

  return {
    messages,
    input,
    setInput,
    send,
    sendMessage,
    loading,
    error,
    conversationId,
  };
}
