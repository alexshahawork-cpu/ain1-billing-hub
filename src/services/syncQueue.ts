import { isSupabaseConfigured } from "../lib/supabaseClient";
import { loadData } from "../utils/storage";
import { getDueKeys, hasDirtyKeys } from "../utils/dirtySyncStorage";
import { pushShopDataSlice } from "./shopDataService";

let started = false;

/**
 * Starts the retry loop for slices that failed to sync (see
 * markDirty/clearDirty in dirtySyncStorage.ts and pushShopDataSlice in
 * shopDataService.ts). Safe to call multiple times — only sets up its
 * listeners once per page load. This is what makes "auto retry, no data
 * loss" actually true: the owner's edit is never lost (it's already in
 * localStorage the instant they made it), and this worker keeps quietly
 * trying to land it in Supabase until it succeeds, with no action needed
 * from the owner.
 */
export function startSyncQueueWorker(): void {
  if (started || !isSupabaseConfigured) return;
  started = true;

  const attemptRetries = () => {
    if (!hasDirtyKeys()) return;
    const due = getDueKeys();
    if (due.length === 0) return;
    const current = loadData();
    due.forEach((key) => {
      pushShopDataSlice(key, current).catch((err) => console.error(`[AIN1 ChickenX] Retry failed for "${key}".`, err));
    });
  };

  window.addEventListener("online", attemptRetries);
  // Also sweep periodically in case the browser never fires a clean
  // "online" event (some mobile networks/flaky wifi don't).
  setInterval(attemptRetries, 15000);
  // And try once shortly after startup, in case there were dirty keys left
  // over from a previous session that never got to retry.
  setTimeout(attemptRetries, 3000);
}
