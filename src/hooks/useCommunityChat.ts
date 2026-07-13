import { useCallback, useEffect, useState } from "react";
import { communityChatAvailable, fetchRecentMessages, postMessage, subscribeToCommunityChat } from "../services/communityChatService";
import type { CommunityMessage } from "../types";

const NAME_KEY = "ain1-community-display-name";

function loadDisplayName(): string {
  try {
    return window.localStorage.getItem(NAME_KEY) || "";
  } catch {
    return "";
  }
}

function saveDisplayName(name: string) {
  try {
    window.localStorage.setItem(NAME_KEY, name);
  } catch {
    // Non-fatal.
  }
}

export function useCommunityChat() {
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [displayName, setDisplayNameState] = useState(loadDisplayName);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!communityChatAvailable) return;
    let cancelled = false;
    fetchRecentMessages().then((msgs) => {
      if (!cancelled) setMessages(msgs);
    });
    const unsubscribe = subscribeToCommunityChat((msg) => {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const setDisplayName = useCallback((name: string) => {
    setDisplayNameState(name);
    saveDisplayName(name);
  }, []);

  const send = useCallback(
    async (text: string) => {
      setError("");
      setSending(true);
      const result = await postMessage(displayName || "Guest", text);
      setSending(false);
      if (!result.success) setError(result.error || "Could not send.");
    },
    [displayName]
  );

  return { messages, displayName, setDisplayName, send, sending, error, available: communityChatAvailable };
}
