import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import type { UserProfile } from "../types";

function dbToProfile(userId: string, r: any): UserProfile {
  return {
    userId,
    displayName: r?.display_name || "",
    phone: r?.phone || "",
    upiId: r?.upi_id || "",
    preferredPayment: r?.preferred_payment || "UPI",
    savedAddress: r?.saved_address || "",
  };
}

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.from("user_profiles").select("*").eq("user_id", userId).maybeSingle();
  if (error) {
    console.error("[AIN1 ChickenX] Failed to load profile.", error.message);
    return null;
  }
  if (!data) return dbToProfile(userId, null); // Signed in but no profile row saved yet — that's fine.
  return dbToProfile(userId, data);
}

export async function saveUserProfile(profile: UserProfile): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  const { error } = await supabase.from("user_profiles").upsert({
    user_id: profile.userId,
    display_name: profile.displayName,
    phone: profile.phone,
    upi_id: profile.upiId,
    preferred_payment: profile.preferredPayment,
    saved_address: profile.savedAddress,
  });
  if (error) {
    console.error("[AIN1 ChickenX] Failed to save profile.", error.message);
    return false;
  }
  return true;
}
