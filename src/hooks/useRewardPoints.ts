import { useCallback, useEffect, useState } from "react";
import { loadRewardState, persistRewardState } from "../utils/rewardStorage";
import { logRewardTransaction, fetchRewardBalance } from "../services/rewardsService";
import type { RewardRules } from "../types";

export interface RedeemResult {
  success: boolean;
  error?: string;
  code?: string;
  discountRupees?: number;
}

/**
 * Point balance for the current customer. Without a signed-in account,
 * this is a per-device optimistic counter (works immediately, no setup).
 * With a signed-in account (userId set) AND Supabase configured, the
 * balance shown is the real server-computed sum of that account's
 * reward_transactions — the same number on every device, and not
 * something a client can tamper with directly (see rewardsService.ts).
 */
export function useRewardPoints(rules: RewardRules, userId: string | null) {
  const [state, setState] = useState(loadRewardState);
  const [syncedBalance, setSyncedBalance] = useState<number | null>(null);

  const refreshSyncedBalance = useCallback(() => {
    if (!userId) {
      setSyncedBalance(null);
      return;
    }
    fetchRewardBalance(userId).then(setSyncedBalance);
  }, [userId]);

  useEffect(() => {
    refreshSyncedBalance();
  }, [refreshSyncedBalance]);

  const earn = useCallback(
    (points: number, source: string) => {
      setState((prev) => {
        const next = {
          balance: prev.balance + points,
          history: [{ id: "rw" + Date.now(), points, type: "earn" as const, source, note: "", ts: Date.now() }, ...prev.history].slice(0, 50),
        };
        persistRewardState(next);
        return next;
      });
      logRewardTransaction(points, "earn", source, "", userId);
      if (userId) setTimeout(refreshSyncedBalance, 600); // small delay so the insert has landed before re-reading the sum
    },
    [userId, refreshSyncedBalance]
  );

  const currentBalance = syncedBalance ?? state.balance;

  const redeem = useCallback(
    (points: number): RedeemResult => {
      if (!rules.active) return { success: false, error: "Reward redemption is currently paused." };
      if (points < rules.minRedeemPoints) return { success: false, error: `Minimum ${rules.minRedeemPoints} points required to redeem.` };
      if (points > rules.maxRedeemPoints) return { success: false, error: `Maximum ${rules.maxRedeemPoints} points per redemption.` };
      if (points > currentBalance) return { success: false, error: "Not enough points." };

      const discountRupees = Math.floor(points / rules.redeemPointsPerRupee);
      const code = "RWD" + Math.random().toString(36).slice(2, 8).toUpperCase();

      setState((prev) => {
        const next = {
          balance: prev.balance - points,
          history: [{ id: "rw" + Date.now(), points: -points, type: "redeem" as const, source: code, note: `₹${discountRupees} discount`, ts: Date.now() }, ...prev.history].slice(0, 50),
        };
        persistRewardState(next);
        return next;
      });
      logRewardTransaction(-points, "redeem", code, `₹${discountRupees} discount`, userId);
      if (userId) setTimeout(refreshSyncedBalance, 600);
      return { success: true, code, discountRupees };
    },
    [rules, currentBalance, userId, refreshSyncedBalance]
  );

  return { balance: currentBalance, history: state.history, earn, redeem, isSynced: syncedBalance !== null };
}
