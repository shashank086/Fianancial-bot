import { NextRequest } from "next/server";
import { openai, MODEL, SYSTEM_PROMPT } from "@/lib/llm";
import type { Message } from "@/types/chat";
import { findSources } from "@/lib/sources";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const { messages }: { messages: Message[] } = await req.json();

    const trimmed = messages
      .map((m) => ({ ...m, content: m.content.slice(0, 4000) }))
      .slice(-20);

    const completion = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0.3,
      max_tokens: 600,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...trimmed],
    });

    const answer =
      completion.choices[0]?.message?.content?.trim() ||
      "Sorry, I couldn't generate a reply.";

    const lastUserQ =
      [...trimmed].reverse().find((m) => m.role === "user")?.content || "";

    const sources = findSources(lastUserQ);

    return new Response(
      JSON.stringify({
        answer,
        sources,
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (e: any) {
    console.error(e);
    return new Response(
      JSON.stringify({ error: e?.message || "Server error" }),
      { status: 500 }
    );
  }
}
