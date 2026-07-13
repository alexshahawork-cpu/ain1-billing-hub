import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Reads Supabase connection info from Vite env vars. Both are safe to
 * expose in client-side code — this is the *public* anon key, which is
 * meaningless without the Row Level Security policies in
 * supabase/schema.sql. NEVER put the service_role key here or anywhere
 * in src/ — it belongs only in a server-side function, never the browser.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  client = createClient(SUPABASE_URL as string, SUPABASE_ANON_KEY as string, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
} else {
  // Not a crash — the app runs fully on local storage until the owner
  // adds Supabase credentials (see README -> "Supabase setup").
  console.warn(
    "[AIN1 ChickenX] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set — running in local-only mode. " +
      "Data is stored on this device only. See README.md 'Supabase setup' to connect a shared backend."
  );
}

/** The Supabase client, or null when not configured. Always check `isSupabaseConfigured` first. */
export const supabase = client;
