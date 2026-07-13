import { useEffect, useRef, useState } from "react";
import { Send, Users, WifiOff, Loader2 } from "lucide-react";
import { CARD, BORDER, GOLD, RED, INPUT_BG } from "../constants/theme";
import { useCommunityChat } from "../hooks/useCommunityChat";

function timeAgo(ts: number): string {
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export default function CommunityChatPage() {
  const chat = useCommunityChat();
  const [input, setInput] = useState("");
  const [nameInput, setNameInput] = useState(chat.displayName);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.messages]);

  if (!chat.available) {
    return (
      <div className="px-4 pt-16 pb-24 flex flex-col items-center text-center">
        <WifiOff size={26} color="#5c5650" className="mb-3" aria-hidden="true" />
        <h2 className="text-base font-bold text-stone-100">Community Chat needs a shared backend</h2>
        <p className="text-xs text-stone-500 mt-2 max-w-xs">
          Ye ek live, sabke liye shared chat room hai — isliye ye sirf Supabase connect hone ke baad hi kaam karega. README.md mein
          "Supabase setup" dekho.
        </p>
      </div>
    );
  }

  const send = () => {
    if (!input.trim()) return;
    chat.send(input);
    setInput("");
  };

  return (
    <div className="px-4 pt-4 pb-24 flex flex-col h-[calc(100vh-8rem)]">
      <div className="rounded-2xl p-3 mb-3 flex items-center gap-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <Users size={14} color={GOLD} aria-hidden="true" />
        <p className="text-xs text-stone-400">Community Chat — sabke liye ek open chat room.</p>
      </div>

      {!chat.displayName && (
        <div className="rounded-2xl p-3 mb-3 flex gap-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <label htmlFor="display-name" className="sr-only">
            Your display name
          </label>
          <input
            id="display-name"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Apna naam likho..."
            className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
            style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
          />
          <button
            onClick={() => chat.setDisplayName(nameInput.trim() || "Guest")}
            className="px-3 rounded-lg text-xs font-semibold"
            style={{ background: GOLD, color: "#1a1a1a" }}
          >
            Set
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-2 pb-2">
        {chat.messages.length === 0 && <p className="text-xs text-stone-600 text-center py-8">Abhi koi message nahi hai. Pehla message tum bhejo!</p>}
        {chat.messages.map((m) => (
          <div key={m.id} className="rounded-xl px-3 py-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-semibold" style={{ color: GOLD }}>
                {m.displayName}
              </span>
              <span className="text-[10px] text-stone-600">{timeAgo(m.ts)}</span>
            </div>
            <p className="text-sm text-stone-200 mt-0.5 break-words">{m.message}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {chat.error && (
        <p className="text-xs mb-1" style={{ color: RED }} role="alert">
          {chat.error}
        </p>
      )}

      <div className="flex gap-2 pt-1">
        <label htmlFor="chat-message" className="sr-only">
          Message
        </label>
        <input
          id="chat-message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Message likho..."
          maxLength={500}
          className="flex-1 px-3 py-2.5 rounded-lg text-sm outline-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <button onClick={send} disabled={chat.sending || !input.trim()} aria-label="Send message" className="px-4 rounded-lg disabled:opacity-50" style={{ background: GOLD }}>
          {chat.sending ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} color="#1a1a1a" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
