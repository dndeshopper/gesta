"use client";

import { useActionState, useState } from "react";
import { Bot, MessageSquare, Sparkles, Trash2 } from "lucide-react";
import { deleteAiConversationAction } from "@/app/dashboard/module-actions";
import { Panel, ModuleHeader } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ModuleComponentProps } from "@/lib/modules/registry";
import type { SiteContent } from "@/lib/data/site-content";

type ChatMessage = { role: "user" | "assistant"; content: string };

type Conversation = {
  id: string;
  messaggio: string | null;
  messaggi: ChatMessage[];
  cliente_nome: string | null;
  lead_id: string | null;
  risolta: boolean;
  created_at: string;
};

function toConv(row: Record<string, unknown>): Conversation {
  const messaggi = Array.isArray(row.messaggi)
    ? (row.messaggi as ChatMessage[])
    : [];
  return {
    id: String(row.id),
    messaggio: row.messaggio != null ? String(row.messaggio) : null,
    messaggi,
    cliente_nome: row.cliente_nome != null ? String(row.cliente_nome) : null,
    lead_id: row.lead_id != null ? String(row.lead_id) : null,
    risolta: Boolean(row.risolta),
    created_at: String(row.created_at),
  };
}

function ChatTester({ siteSlug }: { siteSlug: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leadCreated, setLeadCreated] = useState<string | null>(null);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteSlug, conversationId, message: text }),
      });
      const data = (await res.json()) as {
        error?: string;
        reply?: string;
        conversationId?: string;
        leadId?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Errore AI");
      if (data.conversationId) setConversationId(data.conversationId);
      if (data.leadId) setLeadCreated(data.leadId);
      if (data.reply) {
        setMessages((m) => [...m, { role: "assistant", content: data.reply! }]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Errore imprevisto");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Panel className="p-5">
      <h3 className="text-sm font-semibold">Test assistente (OpenAI)</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        Usa la knowledge base del tuo sito. Le conversazioni vengono salvate e possono creare lead nel CRM.
      </p>
      <div className="mt-4 max-h-64 space-y-2 overflow-y-auto rounded-xl border border-border/60 p-3">
        {messages.length === 0 && (
          <p className="text-xs text-muted-foreground">Invia un messaggio di test...</p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`rounded-lg px-3 py-2 text-sm ${
              m.role === "user" ? "ml-8 bg-primary/20" : "mr-8 bg-secondary"
            }`}
          >
            {m.content}
          </div>
        ))}
        {loading && <p className="text-xs text-muted-foreground">Risposta in corso...</p>}
      </div>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      {leadCreated && (
        <p className="mt-2 text-xs text-emerald-500">
          Lead creato nel CRM (id: {leadCreated.slice(0, 8)}…)
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Scrivi come un cliente..."
          className="rounded-xl"
          disabled={loading}
        />
        <Button type="button" onClick={send} disabled={loading} className="rounded-xl">
          Invia
        </Button>
      </div>
    </Panel>
  );
}

export default function AiAssistantModule({
  clientName,
  aiConversations: raw = [],
  siteContent,
}: ModuleComponentProps) {
  const site = siteContent as SiteContent | null | undefined;
  const conversations = raw.map((r) => toConv(r as Record<string, unknown>));
  const total = conversations.length;
  const resolved = conversations.filter((c) => c.risolta).length;
  const withLead = conversations.filter((c) => c.lead_id).length;
  const pct = total === 0 ? 0 : Math.round((resolved / total) * 100);

  return (
    <div>
      <ModuleHeader
        title="AI Assistant"
        description={`Assistente OpenAI per ${clientName}. Knowledge base dal modulo Il mio sito.`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Panel hover className="p-5">
          <MessageSquare className="size-5 text-primary" />
          <p className="mt-3 text-2xl font-bold">{total}</p>
          <p className="text-xs text-muted-foreground">Conversazioni</p>
        </Panel>
        <Panel hover className="p-5">
          <Sparkles className="size-5 text-primary" />
          <p className="mt-3 text-2xl font-bold">{pct}%</p>
          <p className="text-xs text-muted-foreground">Risolte</p>
        </Panel>
        <Panel hover className="p-5">
          <Bot className="size-5 text-primary" />
          <p className="mt-3 text-2xl font-bold">{withLead}</p>
          <p className="text-xs text-muted-foreground">Lead da AI</p>
        </Panel>
      </div>

      {site?.siteSlug ? (
        <div className="mb-6 space-y-4">
          <Panel className="p-4 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Widget attivo sul sito pubblico</p>
            <p className="mt-1 font-mono break-all">
              {site.websiteUrl}
            </p>
            <p className="mt-2">
              I visitatori possono chattare con l&apos;AI. Le conversazioni e i lead
              finiscono qui e nel CRM.
            </p>
          </Panel>
          <ChatTester siteSlug={site.siteSlug} />
        </div>
      ) : (
        <Panel className="mb-6 p-5 text-sm text-muted-foreground">
          Configura il modulo Il mio sito per attivare l&apos;AI con knowledge base.
        </Panel>
      )}

      {conversations.length === 0 ? (
        <Panel className="border-dashed p-8 text-center text-sm text-muted-foreground">
          Nessuna conversazione dal widget o dai test. Il widget è attivo sul sito pubblico.
        </Panel>
      ) : (
        <ul className="space-y-3">
          {conversations.map((c) => (
            <ConversationCard key={c.id} conversation={c} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ConversationCard({ conversation: c }: { conversation: Conversation }) {
  const [, deleteAction, deletePending] = useActionState(
    deleteAiConversationAction,
    null
  );
  const lastMessages = c.messaggi.slice(-4);

  return (
    <Panel hover className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {c.cliente_nome && (
            <p className="text-sm font-medium">{c.cliente_nome}</p>
          )}
          {lastMessages.length > 0 ? (
            <div className="mt-2 space-y-1">
              {lastMessages.map((m, i) => (
                <p key={i} className="truncate text-xs text-muted-foreground">
                  <span className="font-medium">{m.role === "user" ? "Cliente" : "AI"}:</span>{" "}
                  {m.content}
                </p>
              ))}
            </div>
          ) : (
            <p className="mt-1 truncate text-sm">{c.messaggio ?? "—"}</p>
          )}
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span>{new Date(c.created_at).toLocaleString("it-IT")}</span>
            {c.lead_id && (
              <span className="text-primary">Lead CRM collegato</span>
            )}
            {c.risolta && <span className="text-emerald-500">Risolta</span>}
          </div>
        </div>
        <form action={deleteAction}>
          <input type="hidden" name="conversationId" value={c.id} />
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            className="size-7 text-destructive"
            disabled={deletePending}
            onClick={(e) => {
              if (!confirm("Eliminare conversazione?")) e.preventDefault();
            }}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </form>
      </div>
    </Panel>
  );
}
