import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

/**
 * Logs a reward-point transaction to Supabase for the owner's records.
 * Pass a real `userId` when the customer is signed in — this ties the
 * transaction to their account so their balance follows them across
 * every device. Without a signed-in customer, `userId` is left null
 * (anonymous audit trail only; that spin's points aren't attached to any
 * account and won't appear in a synced balance).
 */
export function logRewardTransaction(points: number, type: "earn" | "redeem", source: string, note = "", userId: string | null = null): void {
  if (!isSupabaseConfigured || !supabase) return;
  supabase
    .from("reward_transactions")
    .insert({ points, type, source, note, user_id: userId })
    .then(({ error }) => {
      if (error) console.error("[AIN1 ChickenX] Failed to log reward transaction.", error.message);
    });
}

/**
 * The customer's real, tamper-proof point balance: the sum of every
 * reward_transactions row for their account, computed server-side by
 * Postgres — never a single mutable "balance" number a client could
 * edit directly. Returns null if not signed in / not configured (caller
 * should fall back to the local per-device counter in that case).
 */
export async function fetchRewardBalance(userId: string): Promise<number | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.from("reward_transactions").select("points").eq("user_id", userId);
  if (error) {
    console.error("[AIN1 ChickenX] Failed to load reward balance.", error.message);
    return null;
  }
  return (data || []).reduce((sum, row: { points: number }) => sum + row.points, 0);
}
