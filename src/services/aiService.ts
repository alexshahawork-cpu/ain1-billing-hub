/**
 * AI client service.
 *
 * SECURITY: calls a same-origin serverless function (`/api/ai`, implemented
 * in `api/ai.ts`) which holds each provider's API key as a server-side
 * environment variable and proxies the request. No secret ever reaches
 * the browser. See README.md for setup.
 *
 * Supports streaming (Anthropic only, per api/ai.ts) via `onChunk`, and a
 * simple one-shot `aiCall` kept for backward compatibility.
 */
import type { AiProvider, ChatMessage } from "../types";

const AI_ENDPOINT = "/api/ai";
const REQUEST_TIMEOUT_MS = 30000;
const MAX_PROMPT_LENGTH = 4000;

export interface AiChatOptions {
  prompt: string;
  history?: ChatMessage[];
  systemPrompt?: string;
  provider?: AiProvider;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * Sends a chat request. If the server streams back plain text (Anthropic
 * only), `onChunk` fires with the accumulated text after every chunk so the
 * UI can render progressively. For non-streaming providers/responses,
 * `onChunk` fires once with the full text. Always resolves with the final
 * full text (or a friendly Hinglish error string — never throws).
 */
export async function aiChat(opts: AiChatOptions, onChunk?: (textSoFar: string) => void): Promise<string> {
  const prompt = opts.prompt.trim().slice(0, MAX_PROMPT_LENGTH);
  if (!prompt) return "Kuch likho pehle.";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const wantsStream = !opts.provider || opts.provider === "anthropic";

  try {
    const res = await fetch(AI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        history: opts.history?.slice(-12).map((m) => ({ role: m.role, content: m.content })),
        systemPrompt: opts.systemPrompt,
        provider: opts.provider,
        model: opts.model,
        temperature: opts.temperature,
        maxTokens: opts.maxTokens,
        stream: wantsStream,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      console.error("AI request failed with status", res.status);
      return "Abhi AI seva उपलब्ध nahi hai, thodi der baad try karo.";
    }

    const contentType = res.headers.get("content-type") || "";

    if (contentType.includes("text/plain") && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        onChunk?.(full);
      }
      return full.trim() || "Kuch nahi mila, dobara try karo.";
    }

    const json = await res.json();
    const text: string = json?.text ?? "";
    const finalText = text.trim() || "Kuch nahi mila, dobara try karo.";
    onChunk?.(finalText);
    return finalText;
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      console.error("AI request timed out.");
      return "Request mein zyada time lag raha hai, dobara try karo.";
    }
    console.error("AI request error.", err);
    return "Kuch gadbad hui, dobara try karo.";
  } finally {
    clearTimeout(timeout);
  }
}

/** Simple one-shot call, kept for any code that just wants a single prompt -> text. */
export async function aiCall(prompt: string): Promise<string> {
  return aiChat({ prompt });
}
