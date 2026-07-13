import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import type { CommunityMessage } from "../types";

function dbToMessage(r: any): CommunityMessage {
  return { id: r.id, displayName: r.display_name || "Guest", message: r.message, ts: new Date(r.created_at).getTime() };
}

/** A shared community chat is only meaningful with a shared backend — there is
 * no local-only fallback here (unlike the rest of the app). */
export const communityChatAvailable = isSupabaseConfigured;

export async function fetchRecentMessages(limit = 50): Promise<CommunityMessage[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from("community_messages").select("*").order("created_at", { ascending: false }).limit(limit);
  if (error) {
    console.error("[AIN1 ChickenX] Failed to load community chat messages.", error.message);
    return [];
  }
  return (data || []).map(dbToMessage).reverse();
}

export async function postMessage(displayName: string, message: string): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: "Community chat is not available in local mode." };
  const trimmed = message.trim().slice(0, 500);
  if (!trimmed) return { success: false, error: "Message is empty." };
  const { error } = await supabase.from("community_messages").insert({ display_name: displayName.trim().slice(0, 40) || "Guest", message: trimmed });
  if (error) {
    console.error("[AIN1 ChickenX] Failed to post community chat message.", error.message);
    return { success: false, error: "Message bhej nahi paya, dobara try karo." };
  }
  return { success: true };
}

export function subscribeToCommunityChat(onNewMessage: (msg: CommunityMessage) => void): () => void {
  if (!supabase) return () => {};
  const channel = supabase
    .channel("community-chat")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "community_messages" }, (payload) => {
      onNewMessage(dbToMessage(payload.new));
    })
    .subscribe();
  return () => supabase.removeChannel(channel);
}
