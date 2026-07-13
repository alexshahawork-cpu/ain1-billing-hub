import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import type { ActivityLogEntry } from "../types";

/**
 * Fire-and-forget audit trail entry. Never blocks the UI and never throws —
 * a failed log write should never break the owner's actual save. Only
 * meaningful with Supabase configured (there's no local-only audit trail;
 * a single device editing its own local data doesn't need one).
 */
export function logActivity(action: string, entity: string, entityId = "", detail: Record<string, unknown> = {}): void {
  if (!isSupabaseConfigured || !supabase) return;
  const enrichedDetail = {
    ...detail,
    device: typeof navigator !== "undefined" ? deviceSummary() : "unknown",
  };
  supabase
    .from("activity_log")
    .insert({ action, entity, entity_id: entityId, detail: enrichedDetail })
    .then(({ error }) => {
      if (error) console.error("[AIN1 ChickenX] Failed to write activity log entry.", error.message);
    });
}

/** A short, non-invasive device/browser summary (no fingerprinting) for the audit trail —
 * just enough to answer "was this change made from my phone or my laptop?" */
function deviceSummary(): string {
  const ua = navigator.userAgent;
  const platform = /android/i.test(ua) ? "Android" : /iphone|ipad/i.test(ua) ? "iOS" : /windows/i.test(ua) ? "Windows" : /mac/i.test(ua) ? "Mac" : "Unknown";
  const browser = /edg/i.test(ua) ? "Edge" : /chrome/i.test(ua) ? "Chrome" : /firefox/i.test(ua) ? "Firefox" : /safari/i.test(ua) ? "Safari" : "Unknown";
  return `${platform} · ${browser}`;
}

function dbToEntry(r: any): ActivityLogEntry {
  return { id: r.id, action: r.action, entity: r.entity || "", entityId: r.entity_id || "", detail: r.detail || {}, createdAt: r.created_at };
}

export async function fetchRecentActivity(limit = 100): Promise<ActivityLogEntry[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(limit);
  if (error) {
    console.error("[AIN1 ChickenX] Failed to load activity log.", error.message);
    return [];
  }
  return (data || []).map(dbToEntry);
}
