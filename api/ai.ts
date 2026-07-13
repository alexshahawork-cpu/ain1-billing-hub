/**
 * Serverless proxy for AI Recipe / Trade AI Assistant features.
 *
 * Deploy target: Vercel Serverless Functions (this file at /api/ai.ts is
 * auto-detected by Vercel). If you deploy elsewhere (Netlify, Cloudflare,
 * a Node server, etc.) port this handler to that platform's function
 * signature — the logic stays the same.
 *
 * MULTI-PROVIDER: the owner picks a provider (Anthropic / OpenAI / Gemini)
 * from Owner Panel -> AI settings; that choice (plus model/temperature/
 * system prompt) travels in the request body from the client, since this
 * app has no server-side session to read the owner's Supabase row from.
 * Documented trade-off: settings are visible client-side (not secret),
 * but each provider's API key stays a server-only environment variable —
 * that boundary is never crossed.
 *
 * Required environment variable for whichever provider is active:
 *   ANTHROPIC_API_KEY  (default provider, and the only one that streams)
 *   OPENAI_API_KEY     (optional — enables the "openai" provider)
 *   GEMINI_API_KEY     (optional — enables the "gemini" provider)
 */

export const config = { runtime: "edge" };

const MAX_PROMPT_LENGTH = 4000;
const MAX_HISTORY_MESSAGES = 12;
const DEFAULT_SYSTEM_NOTE =
  "You are a helpful assistant embedded in a small Indian chicken shop's app. Keep answers concise, practical, and in a friendly Hinglish tone when appropriate.";

type ChatRole = "user" | "assistant";
interface ChatMessage {
  role: ChatRole;
  content: string;
}

interface RequestBody {
  prompt?: string;
  history?: ChatMessage[];
  systemPrompt?: string;
  provider?: "anthropic" | "openai" | "gemini";
  model?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

function sanitizeHistory(history: unknown): ChatMessage[] {
  if (!Array.isArray(history)) return [];
  return history
    .filter((m): m is ChatMessage => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_PROMPT_LENGTH) }));
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse({ text: "", error: "Method not allowed" }, 405);
  }

  let body: RequestBody;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ text: "", error: "Invalid JSON body" }, 400);
  }

  const prompt = (body.prompt ?? "").toString().trim().slice(0, MAX_PROMPT_LENGTH);
  if (!prompt) {
    return jsonResponse({ text: "", error: "Prompt is required" }, 400);
  }

  const provider = body.provider === "openai" || body.provider === "gemini" ? body.provider : "anthropic";
  const systemPrompt = (body.systemPrompt || DEFAULT_SYSTEM_NOTE).toString().slice(0, MAX_PROMPT_LENGTH);
  const model = (body.model || "").toString().slice(0, 100);
  const temperature = typeof body.temperature === "number" ? Math.max(0, Math.min(1, body.temperature)) : 0.7;
  const maxTokens = typeof body.maxTokens === "number" ? Math.max(64, Math.min(4000, body.maxTokens)) : 1000;
  const history = sanitizeHistory(body.history);
  const wantsStream = !!body.stream && provider === "anthropic"; // only Anthropic streams in this build

  if (provider === "openai") return callOpenAi({ prompt, history, systemPrompt, model, temperature, maxTokens });
  if (provider === "gemini") return callGemini({ prompt, history, systemPrompt, model, temperature, maxTokens });
  return callAnthropic({ prompt, history, systemPrompt, model, temperature, maxTokens, stream: wantsStream });
}

// --------------------------------------------------------------------------
// Anthropic — supports streaming (the "premium chat" experience)
// --------------------------------------------------------------------------
async function callAnthropic(args: {
  prompt: string; history: ChatMessage[]; systemPrompt: string; model: string; temperature: number; maxTokens: number; stream: boolean;
}): Promise<Response> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY is not configured on the server.");
    return jsonResponse({ text: "AI feature abhi configure nahi hui hai. Owner ko bolo ANTHROPIC_API_KEY set karein." }, 200);
  }

  const messages = [...args.history, { role: "user" as const, content: args.prompt }];

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: args.model || "claude-sonnet-4-6",
        max_tokens: args.maxTokens,
        temperature: args.temperature,
        system: args.systemPrompt,
        messages,
        stream: args.stream,
      }),
    });

    if (!args.stream) {
      const data = await upstream.json();
      if (!upstream.ok) {
        console.error("Anthropic API error:", data?.error?.message);
        return jsonResponse({ text: "AI se abhi response nahi mila, thodi der baad try karo." }, 200);
      }
      const text = (data.content ?? []).map((b: { text?: string }) => b.text ?? "").filter(Boolean).join("\n");
      return jsonResponse({ text: text || "Kuch nahi mila, dobara try karo." }, 200);
    }

    if (!upstream.ok || !upstream.body) {
      const errData = await upstream.json().catch(() => ({}));
      console.error("Anthropic streaming API error:", errData?.error?.message);
      return jsonResponse({ text: "AI se abhi response nahi mila, thodi der baad try karo." }, 200);
    }

    // Re-emit only the plain text deltas from Anthropic's SSE stream, so the
    // client can just read response.body as plain text — no SSE parsing needed
    // on the frontend.
    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buffer = "";

    const outStream = new ReadableStream({
      async pull(controller) {
        const { value, done } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr || jsonStr === "[DONE]") continue;
          try {
            const evt = JSON.parse(jsonStr);
            if (evt.type === "content_block_delta" && evt.delta?.text) {
              controller.enqueue(encoder.encode(evt.delta.text));
            }
          } catch {
            // Ignore malformed SSE fragments (can happen mid-chunk); the next
            // pull() call will have more buffered data to complete the line.
          }
        }
      },
    });

    return new Response(outStream, { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  } catch (err) {
    console.error("Failed to reach Anthropic API.", err);
    return jsonResponse({ text: "Kuch gadbad hui, dobara try karo." }, 200);
  }
}

// --------------------------------------------------------------------------
// OpenAI — non-streaming in this build
// --------------------------------------------------------------------------
async function callOpenAi(args: {
  prompt: string; history: ChatMessage[]; systemPrompt: string; model: string; temperature: number; maxTokens: number;
}): Promise<Response> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("OPENAI_API_KEY is not configured on the server.");
    return jsonResponse({ text: "OpenAI abhi configure nahi hai. Owner ko bolo OPENAI_API_KEY set karein, ya AI settings mein Anthropic select karein." }, 200);
  }

  try {
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: args.model || "gpt-4o-mini",
        temperature: args.temperature,
        max_tokens: args.maxTokens,
        messages: [{ role: "system", content: args.systemPrompt }, ...args.history, { role: "user", content: args.prompt }],
      }),
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API error:", data?.error?.message);
      return jsonResponse({ text: "AI se abhi response nahi mila, thodi der baad try karo." }, 200);
    }
    const text = data?.choices?.[0]?.message?.content ?? "";
    return jsonResponse({ text: text || "Kuch nahi mila, dobara try karo." }, 200);
  } catch (err) {
    console.error("Failed to reach OpenAI API.", err);
    return jsonResponse({ text: "Kuch gadbad hui, dobara try karo." }, 200);
  }
}

// --------------------------------------------------------------------------
// Gemini — non-streaming in this build
// --------------------------------------------------------------------------
async function callGemini(args: {
  prompt: string; history: ChatMessage[]; systemPrompt: string; model: string; temperature: number; maxTokens: number;
}): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not configured on the server.");
    return jsonResponse({ text: "Gemini abhi configure nahi hai. Owner ko bolo GEMINI_API_KEY set karein, ya AI settings mein Anthropic select karein." }, 200);
  }

  const modelName = args.model || "gemini-1.5-flash";
  const contents = [
    ...args.history.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    { role: "user", parts: [{ text: args.prompt }] },
  ];

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          systemInstruction: { parts: [{ text: args.systemPrompt }] },
          generationConfig: { temperature: args.temperature, maxOutputTokens: args.maxTokens },
        }),
      }
    );
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini API error:", data?.error?.message);
      return jsonResponse({ text: "AI se abhi response nahi mila, thodi der baad try karo." }, 200);
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
    return jsonResponse({ text: text || "Kuch nahi mila, dobara try karo." }, 200);
  } catch (err) {
    console.error("Failed to reach Gemini API.", err);
    return jsonResponse({ text: "Kuch gadbad hui, dobara try karo." }, 200);
  }
}

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
