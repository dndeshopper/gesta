"use client";

import {
  Armchair,
  ChevronRight,
  Diamond,
  Home,
  Lamp,
  Send,
  X,
} from "lucide-react";
import type { SiteAiChatMessage } from "@/hooks/use-site-ai-chat";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS = [
  {
    icon: Home,
    label: "Progetto residenziale",
    message: "Vorrei informazioni su un progetto residenziale.",
  },
  {
    icon: Armchair,
    label: "Arredamento su misura",
    message: "Mi interessa un arredamento su misura per i miei spazi.",
  },
  {
    icon: Lamp,
    label: "Illuminazione",
    message: "Vorrei una consulenza sull'illuminazione d'interni.",
  },
] as const;

const WELCOME_MESSAGE =
  "Benvenuto in White Diamond.\n\nRaccontami il progetto che hai in mente e ti guiderò alla scoperta delle migliori soluzioni per valorizzare i tuoi ambienti.";

type MarcoLuxuryChatProps = {
  messages: SiteAiChatMessage[];
  input: string;
  setInput: (value: string) => void;
  send: () => void | Promise<void>;
  sendMessage: (text: string) => void | Promise<void>;
  loading: boolean;
  error: string | null;
  onClose?: () => void;
  footerNote?: string;
  className?: string;
  bodyClassName?: string;
};

function ChatAvatar({
  className,
  showOnline = false,
}: {
  className?: string;
  showOnline?: boolean;
}) {
  return (
    <div className="relative shrink-0">
      <div className={cn("mp-chat-avatar rounded-full", className ?? "size-8")}>
        <Diamond className="size-3.5" strokeWidth={1.25} />
      </div>
      {showOnline && (
        <span className="mp-chat-online-dot" aria-label="Assistente online" />
      )}
    </div>
  );
}

export function MarcoLuxuryChat({
  messages,
  input,
  setInput,
  send,
  sendMessage,
  loading,
  error,
  onClose,
  footerNote,
  className,
  bodyClassName,
}: MarcoLuxuryChatProps) {
  const isEmpty = messages.length === 0;

  return (
    <div className={cn("mp-chat-shell flex flex-col overflow-hidden", className)}>
      <div className="mp-chat-header flex items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3">
          <ChatAvatar showOnline />
          <div>
            <p className="text-xs font-medium text-[var(--mp-text)]">
              Assistente White Diamond
            </p>
            <p className="text-[10px] text-[var(--mp-gold)]">
              {loading ? "Sta scrivendo…" : "Assistente H24/7"}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--mp-muted)] transition hover:text-[var(--mp-gold)]"
            aria-label="Chiudi chat"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div
        className={cn(
          "flex-1 space-y-4 overflow-y-auto px-5 py-5",
          bodyClassName
        )}
      >
        {isEmpty ? (
          <>
            <div>
              <h3 className="mp-display text-2xl leading-tight text-[var(--mp-text)]">
                Ciao, come ti{" "}
                <span className="text-[var(--mp-gold)]">posso aiutare?</span>
              </h3>
              <p className="mt-2 text-xs font-light leading-relaxed text-[var(--mp-muted)]">
                Sono qui per aiutarti a trasformare i tuoi spazi in luoghi
                straordinari.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {QUICK_ACTIONS.map(({ icon: Icon, label, message }) => (
                <button
                  key={label}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(message)}
                  className="mp-chat-quick-card group relative flex flex-col items-start gap-3 p-3 text-left disabled:opacity-50"
                >
                  <div className="mp-chat-avatar size-9 rounded-full">
                    <Icon className="size-4" strokeWidth={1.25} />
                  </div>
                  <span className="text-[10px] font-medium leading-snug text-[var(--mp-text)]">
                    {label}
                  </span>
                  <span className="absolute bottom-2 right-2 flex size-5 items-center justify-center rounded-full border border-[var(--mp-gold)]/30 text-[var(--mp-gold)]">
                    <ChevronRight className="size-3" />
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-start gap-2.5">
              <ChatAvatar />
              <div className="mp-chat-bubble-assistant max-w-[88%] whitespace-pre-line px-4 py-3 text-xs leading-relaxed">
                {WELCOME_MESSAGE}
              </div>
            </div>
          </>
        ) : (
          messages.map((m, i) => (
            <div
              key={`${m.role}-${i}`}
              className={cn(
                "flex gap-2.5",
                m.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {m.role === "assistant" && <ChatAvatar />}
              <div
                className={cn(
                  "max-w-[85%] px-4 py-3 text-xs leading-relaxed",
                  m.role === "user"
                    ? "mp-chat-bubble-user"
                    : "mp-chat-bubble-assistant"
                )}
              >
                {m.content}
              </div>
            </div>
          ))
        )}

        {loading && (
          <p className="text-center text-[10px] tracking-wider text-[var(--mp-muted)]">
            Analisi in corso…
          </p>
        )}

        {error && (
          <p className="mp-chat-error rounded px-3 py-2 text-center text-[10px]">
            {error}
          </p>
        )}
      </div>

      <form
        className="border-t border-[rgba(201,168,106,0.15)] bg-[var(--mp-surface)] px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <div className="mp-chat-input-wrap flex items-center gap-2 rounded-full px-3 py-1.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Scrivi qui il tuo messaggio…"
            disabled={loading}
            className="min-w-0 flex-1 bg-transparent text-xs text-[var(--mp-text)] outline-none placeholder:text-[var(--mp-muted)] disabled:opacity-50"
            aria-label="Messaggio per l'assistente AI"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="mp-chat-icon-btn size-8 shrink-0 rounded-full"
            aria-label="Invia messaggio"
          >
            <Send className="size-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </form>

      {footerNote && (
        <p className="border-t border-[rgba(201,168,106,0.1)] bg-[var(--mp-bg)] px-5 py-3 text-center text-[10px] tracking-wider text-[var(--mp-muted)]">
          {footerNote}
        </p>
      )}
    </div>
  );
}
