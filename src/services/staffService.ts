import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import type { StaffMember, StaffRole } from "../types";

function dbToStaff(r: any): StaffMember {
  return { userId: r.user_id, role: r.role, displayName: r.display_name || "", createdAt: r.created_at };
}

export async function fetchStaff(): Promise<StaffMember[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from("app_owners").select("*").order("created_at", { ascending: true });
  if (error) {
    console.error("[AIN1 ChickenX] Failed to load staff list.", error.message);
    return [];
  }
  return (data || []).map(dbToStaff);
}

/**
 * Grants Owner Panel access to a Supabase Auth user. The person must
 * already have a Supabase Auth account (created by you in Supabase
 * Dashboard -> Authentication -> Users, or by them signing up if you've
 * enabled that) — this only promotes an existing auth user id into
 * `app_owners`. There is no way to create the underlying auth account
 * itself from the browser without the service_role key, which must never
 * be exposed client-side.
 */
export async function addStaffMember(userId: string, role: StaffRole, displayName: string): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: "Supabase not configured." };
  const { error } = await supabase.from("app_owners").insert({ user_id: userId.trim(), role, display_name: displayName.trim() });
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function updateStaffRole(userId: string, role: StaffRole): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: "Supabase not configured." };
  const { error } = await supabase.from("app_owners").update({ role }).eq("user_id", userId);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function removeStaffMember(userId: string): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: "Supabase not configured." };
  const { error } = await supabase.from("app_owners").delete().eq("user_id", userId);
  if (error) return { success: false, error: error.message };
  return { success: true };
}
