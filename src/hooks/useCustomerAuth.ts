import { useEffect, useState } from "react";
import { onCustomerAuthChange } from "../services/customerAuthService";
import type { Session } from "@supabase/supabase-js";

export function useCustomerAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onCustomerAuthChange((s) => {
      setSession(s);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return {
    session,
    userId: session?.user.id ?? null,
    email: session?.user.email ?? null,
    loading,
  };
}
