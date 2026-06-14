import "server-only";
import OpenAI from "openai";

export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
  at?: string;
};

function getClient(): OpenAI {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new Error(
      "OPENAI_API_KEY non configurata. Aggiungila in .env.local per attivare l'AI Assistant."
    );
  }
  return new OpenAI({ apiKey: key });
}

export async function generateAssistantReply(
  systemPrompt: string,
  history: ChatMessage[],
  userMessage: string
): Promise<string> {
  const client = getClient();
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
    ...history
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    { role: "user", content: userMessage },
  ];

  const completion = await client.chat.completions.create({
    model,
    messages,
    temperature: 0.6,
    max_tokens: 800,
  });

  const reply = completion.choices[0]?.message?.content?.trim();
  if (!reply) throw new Error("Risposta AI vuota");
  return reply;
}

export function extractContactFromText(text: string): {
  email: string | null;
  telefono: string | null;
  nome: string | null;
} {
  const emailMatch = text.match(/[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(
    /(?:\+39\s?)?(?:3\d{2}[\s.-]?\d{6,7}|0\d{1,4}[\s.-]?\d{5,8})/
  );
  const nomeMatch = text.match(
    /(?:mi chiamo|sono|il mio nome è)\s+([A-ZÀ-Ú][a-zà-ú]+(?:\s+[A-ZÀ-Ú][a-zà-ú]+)?)/i
  );

  return {
    email: emailMatch?.[0] ?? null,
    telefono: phoneMatch?.[0]?.replace(/\s/g, "") ?? null,
    nome: nomeMatch?.[1]?.trim() ?? null,
  };
}
