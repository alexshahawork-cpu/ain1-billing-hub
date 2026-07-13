import { useEffect, useRef, useState } from "react";
import { Send, Copy, Check, RotateCcw, Trash2, Loader2, Bot, User } from "lucide-react";
import { CARD, BORDER, GOLD, INPUT_BG } from "../constants/theme";
import { renderMarkdownLite } from "../utils/markdownLite";
import type { ChatMessage } from "../types";

interface ChatThreadProps {
  messages: ChatMessage[];
  loading: boolean;
  placeholder: string;
  onSend: (text: string) => void;
  onRegenerate: () => void;
  onClear: () => void;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      aria-label="Copy response"
      className="text-[10px] text-stone-500 flex items-center gap-1 mt-1"
    >
      {copied ? <Check size={10} aria-hidden="true" /> : <Copy size={10} aria-hidden="true" />} {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function ChatThread({ messages, loading, placeholder, onSend, onRegenerate, onClear }: ChatThreadProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const send = () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    onSend(trimmed);
    setInput("");
  };

  const lastIsAssistant = messages.length > 0 && messages[messages.length - 1].role === "assistant";

  return (
    <div className="space-y-3">
      {messages.length > 0 && (
        <div className="flex justify-end gap-3">
          {lastIsAssistant && !loading && (
            <button onClick={onRegenerate} className="text-[11px] text-stone-500 flex items-center gap-1">
              <RotateCcw size={11} aria-hidden="true" /> Regenerate
            </button>
          )}
          <button onClick={onClear} className="text-[11px] text-stone-500 flex items-center gap-1">
            <Trash2 size={11} aria-hidden="true" /> Clear chat
          </button>
        </div>
      )}

      <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
        {messages.map((m, i) => {
          const isStreamingPlaceholder = loading && i === messages.length - 1 && m.role === "assistant" && m.content === "";
          return (
            <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "assistant" && (
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: "#1D1A1F" }}>
                  <Bot size={12} color={GOLD} aria-hidden="true" />
                </div>
              )}
              <div
                className="rounded-2xl px-3.5 py-2.5 text-xs max-w-[80%]"
                style={{ background: m.role === "user" ? GOLD : CARD, color: m.role === "user" ? "#1a1a1a" : "#e7e2d9", border: m.role === "assistant" ? `1px solid ${BORDER}` : undefined }}
              >
                {isStreamingPlaceholder ? <Loader2 size={13} className="animate-spin" color={GOLD} aria-hidden="true" /> : m.role === "assistant" ? renderMarkdownLite(m.content) : m.content}
                {m.role === "assistant" && m.content && <CopyButton text={m.content} />}
              </div>
              {m.role === "user" && (
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: "#1D1A1F" }}>
                  <User size={12} color="#a8a29e" aria-hidden="true" />
                </div>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2">
        <label htmlFor="chat-input" className="sr-only">
          {placeholder}
        </label>
        <input
          id="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={placeholder}
          className="flex-1 px-3 py-2.5 rounded-lg text-sm outline-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <button onClick={send} disabled={loading || !input.trim()} aria-label="Send" className="px-4 rounded-lg disabled:opacity-50" style={{ background: GOLD }}>
          {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} color="#1a1a1a" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
