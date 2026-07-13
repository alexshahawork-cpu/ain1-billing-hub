import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

export interface OwnerAuthResult {
  success: boolean;
  error?: string;
}

/**
 * Signs in with Supabase Auth (email + password) and confirms the signed-in
 * user is listed in `app_owners` (see supabase/schema.sql). A valid
 * Supabase account that is NOT in app_owners is treated as "not an owner"
 * — this is what keeps random registered users out of the Owner Panel.
 */
export async function signInOwner(email: string, password: string): Promise<OwnerAuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: "Supabase is not configured on this deployment." };
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return { success: false, error: error?.message || "Sign-in failed." };
  }
  const { data: ownerRow, error: ownerError } = await supabase.from("app_owners").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (ownerError || !ownerRow) {
    await supabase.auth.signOut();
    return { success: false, error: "This account is not registered as an owner for this shop." };
  }
  return { success: true };
}

export async function signOutOwner(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

/** Returns the current signed-in user's id, or null if not signed in / not configured. */
export async function getCurrentUserId(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

/** Checks whether the current (already persisted) Supabase session belongs to a registered owner. */
export async function getOwnerSession(): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return false;
  const { data: ownerRow } = await supabase.from("app_owners").select("user_id").eq("user_id", userId).maybeSingle();
  return Boolean(ownerRow);
}
