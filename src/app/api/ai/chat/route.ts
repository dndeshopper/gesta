import { NextResponse } from "next/server";
import { buildAssistantSystemPrompt } from "@/lib/ai/build-system-prompt";
import { generateAssistantReply } from "@/lib/ai/openai";
import { getSiteContentBySlug } from "@/lib/data/site-content";
import { appendAiChatTurn } from "@/lib/data/records";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      siteSlug?: string;
      conversationId?: string;
      message?: string;
      clienteNome?: string;
      clienteEmail?: string;
    };

    const siteSlug = body.siteSlug?.trim();
    const message = body.message?.trim();

    if (!siteSlug || !message) {
      return NextResponse.json(
        { error: "siteSlug e message sono obbligatori" },
        { status: 400 }
      );
    }

    const site = await getSiteContentBySlug(siteSlug);
    if (!site) {
      return NextResponse.json({ error: "Sito non trovato" }, { status: 404 });
    }

    const { isModuleEnabledForUser } = await import("@/lib/data/modules");
    if (!(await isModuleEnabledForUser(site.utenteId, "ai-assistant"))) {
      return NextResponse.json(
        { error: "Assistente AI non disponibile per questo sito" },
        { status: 403 }
      );
    }

    const systemPrompt = buildAssistantSystemPrompt(site);

    const history =
      body.conversationId && site.utenteId
        ? (
            await import("@/lib/data/records").then((m) =>
              m.getAiConversation(site.utenteId, body.conversationId!)
            )
          )?.messaggi ?? []
        : [];

    const reply = await generateAssistantReply(systemPrompt, history, message);

    const { conversation, leadId } = await appendAiChatTurn(site.utenteId, {
      conversationId: body.conversationId,
      userMessage: message,
      assistantMessage: reply,
      clienteNome: body.clienteNome,
      clienteEmail: body.clienteEmail,
    });

    return NextResponse.json({
      conversationId: conversation.id,
      reply,
      leadId,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Errore AI";
    console.error("[GESTA AI]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
