import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import type { Session } from "@supabase/supabase-js";

export interface AuthResult {
  success: boolean;
  error?: string;
}

/** Human-friendly Hinglish messages for the handful of errors a customer will actually hit. */
function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("already exists")) return "Ye email pehle se registered hai — Log In try karo.";
  if (m.includes("invalid login") || m.includes("invalid credentials")) return "Email ya password galat hai.";
  if (m.includes("password") && m.includes("6")) return "Password kam se kam 6 characters ka hona chahiye.";
  if (m.includes("email") && m.includes("valid")) return "Sahi email address daalo.";
  if (m.includes("rate limit")) return "Bahut zyada attempts ho gaye, thodi der baad try karo.";
  return "Kuch gadbad hui, dobara try karo.";
}

export async function signUpCustomer(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: "Accounts sirf Supabase connect hone ke baad kaam karte hain." };
  const { error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) return { success: false, error: friendlyError(error.message) };
  return { success: true };
}

export async function signInCustomer(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: "Accounts sirf Supabase connect hone ke baad kaam karte hain." };
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { success: false, error: friendlyError(error.message) };
  return { success: true };
}

export async function signOutCustomer(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getCustomerSession(): Promise<Session | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

/** Fires `callback` immediately with the current session, then again on every sign-in/out. Returns an unsubscribe function. */
export function onCustomerAuthChange(callback: (session: Session | null) => void): () => void {
  if (!isSupabaseConfigured || !supabase) {
    callback(null);
    return () => {};
  }
  supabase.auth.getSession().then(({ data }) => callback(data.session));
  const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => sub.subscription.unsubscribe();
}
