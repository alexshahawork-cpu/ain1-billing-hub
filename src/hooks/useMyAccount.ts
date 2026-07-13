import { useCallback, useEffect, useRef, useState } from "react";
import { fetchUserProfile, saveUserProfile } from "../services/userProfileService";
import type { UserProfile } from "../types";

export interface MyAccountDetails {
  upiId: string;
  preferredPayment: "UPI" | "Cash" | "Card";
  savedAddress: string;
}

const KEY = "ain1-my-account";
const DEFAULT_DETAILS: MyAccountDetails = { upiId: "", preferredPayment: "UPI", savedAddress: "" };

function load(): MyAccountDetails {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_DETAILS;
    return { ...DEFAULT_DETAILS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_DETAILS;
  }
}

function persist(details: MyAccountDetails) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(details));
  } catch {
    // Non-fatal.
  }
}

/**
 * Customer-facing "My Account" details. Always kept on-device (works
 * immediately, offline, with zero setup). When the customer is signed in
 * (see useCustomerAuth) AND Supabase is configured, the same details are
 * also synced to their account — so logging in on a different phone shows
 * the same saved payment reference/address, which is what "har device mein
 * save ho" needs a real account for. This app never processes payments or
 * sends this data anywhere beyond the customer's own synced profile row.
 */
export function useMyAccount(userId: string | null) {
  const [details, setDetailsState] = useState<MyAccountDetails>(load);
  const [syncing, setSyncing] = useState(false);
  // Keeps the full server profile (incl. displayName/phone, which this hook
  // doesn't manage) so saving payment details never blanks other fields.
  const fullProfileRef = useRef<UserProfile | null>(null);

  useEffect(() => {
    if (!userId) return;
    setSyncing(true);
    fetchUserProfile(userId).then((profile) => {
      if (profile) {
        fullProfileRef.current = profile;
        const synced = { upiId: profile.upiId, preferredPayment: profile.preferredPayment, savedAddress: profile.savedAddress };
        setDetailsState(synced);
        persist(synced);
      }
      setSyncing(false);
    });
  }, [userId]);

  const setDetails = useCallback(
    (next: MyAccountDetails) => {
      setDetailsState(next);
      persist(next);
      if (userId) {
        const merged: UserProfile = {
          userId,
          displayName: fullProfileRef.current?.displayName || "",
          phone: fullProfileRef.current?.phone || "",
          ...next,
        };
        fullProfileRef.current = merged;
        saveUserProfile(merged);
      }
    },
    [userId]
  );

  return { details, setDetails, syncing };
}
