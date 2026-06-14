"use client";

import { useContext, useState } from "react";
import { Bot, MessageSquare, Send, X } from "lucide-react";
import { SiteAiChatContext } from "@/components/site/ai-chat-context";
import { MarcoLuxuryChat } from "@/components/site/marco-luxury-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSiteAiChat } from "@/hooks/use-site-ai-chat";
import { cn } from "@/lib/utils";

type WidgetVariant = "default" | "luxury";

function AiChatWidgetPanel({
  chat,
  onClose,
  variant = "default",
}: {
  chat: ReturnType<typeof useSiteAiChat>;
  onClose: () => void;
  variant?: WidgetVariant;
}) {
  const luxury = variant === "luxury";
  const { messages, input, setInput, send, sendMessage, loading, error } = chat;

  if (luxury) {
    return (
      <div className="mb-3 h-[min(520px,80vh)] w-[340px] shadow-2xl sm:w-[380px]">
        <MarcoLuxuryChat
          messages={messages}
          input={input}
          setInput={setInput}
          send={send}
          sendMessage={sendMessage}
          loading={loading}
          error={error}
          onClose={onClose}
          className="h-full"
        />
      </div>
    );
  }

  return (
    <div className="mb-3 flex h-[420px] w-[340px] flex-col overflow-hidden rounded-2xl border border-border/60 bg-background shadow-2xl sm:w-[380px]">
      <div className="flex items-center justify-between border-b border-border/60 bg-primary/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="size-5 text-primary" />
          <span className="text-sm font-semibold">Assistente AI</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Chiudi chat"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-center text-xs text-muted-foreground">
            Chiedi informazioni sui servizi, prezzi o disponibilità.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              "max-w-[85%] rounded-xl px-3 py-2 text-sm",
              m.role === "user"
                ? "ml-auto bg-primary text-primary-foreground"
                : "bg-secondary text-foreground"
            )}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <p className="text-xs text-muted-foreground">Sto scrivendo...</p>
        )}
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      <form
        className="flex gap-2 border-t border-border/60 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Scrivi un messaggio..."
          className="rounded-xl"
          disabled={loading}
        />
        <Button
          type="submit"
          size="icon"
          className="shrink-0 rounded-xl"
          disabled={loading || !input.trim()}
        >
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}

function AiChatWidgetWithSlug({
  siteSlug,
  variant = "default",
}: {
  siteSlug: string;
  variant?: WidgetVariant;
}) {
  const [open, setOpen] = useState(false);
  const chat = useSiteAiChat(siteSlug);
  return <AiChatWidgetShell open={open} setOpen={setOpen} chat={chat} variant={variant} />;
}

function AiChatWidgetShell({
  open,
  setOpen,
  chat,
  variant = "default",
}: {
  open: boolean;
  setOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  chat: ReturnType<typeof useSiteAiChat>;
  variant?: WidgetVariant;
}) {
  const luxury = variant === "luxury";

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {open && (
        <AiChatWidgetPanel chat={chat} onClose={() => setOpen(false)} variant={variant} />
      )}
      {luxury ? (
        <button
          type="button"
          className="mp-chat-fab mp-chat-vibrate inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-full px-6 shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-[#c9a86a]/50"
          onClick={() => setOpen((v) => !v)}
        >
          <MessageSquare className="size-5 shrink-0" strokeWidth={1.5} />
          {open ? "Chiudi" : "Chatta con noi"}
        </button>
      ) : (
        <Button
          type="button"
          size="lg"
          className="gesta-glow rounded-full shadow-lg"
          onClick={() => setOpen((v) => !v)}
        >
          <MessageSquare className="size-5" />
          {open ? "Chiudi" : "Chatta con noi"}
        </Button>
      )}
    </div>
  );
}

function AiChatWidgetConnected({ variant = "default" }: { variant?: WidgetVariant }) {
  const [open, setOpen] = useState(false);
  const chat = useContext(SiteAiChatContext);
  if (!chat) return null;
  return <AiChatWidgetShell open={open} setOpen={setOpen} chat={chat} variant={variant} />;
}

export function AiChatWidget({
  siteSlug,
  variant = "default",
}: {
  siteSlug: string;
  variant?: WidgetVariant;
}) {
  const ctx = useContext(SiteAiChatContext);
  if (ctx) return <AiChatWidgetConnected variant={variant} />;
  return <AiChatWidgetWithSlug siteSlug={siteSlug} variant={variant} />;
}
