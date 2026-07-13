import { useCallback, useEffect, useState } from "react";
import { aiChat } from "../services/aiService";
import type { AiSettings, ChatMessage } from "../types";

function loadHistory(key: string): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistHistory(key: string, messages: ChatMessage[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(messages.slice(-40)));
  } catch {
    // Non-fatal — chat just won't survive a refresh if storage is full/unavailable.
  }
}

/**
 * Drives one AI chat "thread" (Recipe assistant, Trade assistant, etc.),
 * each with its own localStorage key so switching tabs doesn't lose
 * context. Uses the owner's AI settings (provider/model/temperature/
 * system prompt) from Owner Panel -> AI, with streaming text for
 * Anthropic (the default and only streaming provider in this build).
 */
export function useAiChat(storageKey: string, aiSettings: AiSettings, systemPrompt: string) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadHistory(storageKey));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    persistHistory(storageKey, messages);
  }, [storageKey, messages]);

  const sendWithHistory = useCallback(
    async (text: string, historyBeforeThisTurn: ChatMessage[]) => {
      if (!aiSettings.enabled) {
        setMessages((prev) => [...prev, { role: "assistant", content: "AI feature abhi owner ne band kar rakhi hai.", ts: Date.now() }]);
        return;
      }
      setLoading(true);
      setMessages((prev) => [...prev, { role: "assistant", content: "", ts: Date.now() }]);

      await aiChat(
        {
          prompt: text,
          history: historyBeforeThisTurn,
          systemPrompt,
          provider: aiSettings.provider,
          model: aiSettings.model,
          temperature: aiSettings.temperature,
          maxTokens: aiSettings.maxTokens,
        },
        (partial) => {
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = { role: "assistant", content: partial, ts: next[next.length - 1].ts };
            return next;
          });
        }
      );
      setLoading(false);
    },
    [aiSettings, systemPrompt]
  );

  const send = useCallback(
    (text: string) => {
      const historyBeforeThisTurn = messages;
      setMessages((prev) => [...prev, { role: "user", content: text, ts: Date.now() }]);
      sendWithHistory(text, historyBeforeThisTurn);
    },
    [messages, sendWithHistory]
  );

  const regenerate = useCallback(() => {
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const withoutLastAssistant = prev[prev.length - 1].role === "assistant" ? prev.slice(0, -1) : prev;
      const lastUser = [...withoutLastAssistant].reverse().find((m) => m.role === "user");
      if (!lastUser) return prev;
      const historyBeforeThisTurn = withoutLastAssistant.slice(0, -1);
      sendWithHistory(lastUser.content, historyBeforeThisTurn);
      return withoutLastAssistant;
    });
  }, [sendWithHistory]);

  const clear = useCallback(() => setMessages([]), []);

  return { messages, loading, send, regenerate, clear };
}
