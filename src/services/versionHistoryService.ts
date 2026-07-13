import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import type { ShopData } from "../types";

const MIN_SNAPSHOT_INTERVAL_MS = 5 * 60 * 1000; // don't snapshot more than once per 5 minutes
const MAX_VERSIONS_KEPT = 30;
const LAST_SNAPSHOT_KEY = "ain1-last-snapshot-at";

export interface DataVersion {
  id: string;
  snapshot: ShopData;
  note: string;
  createdAt: string;
}

function canSnapshotNow(): boolean {
  try {
    const last = Number(window.localStorage.getItem(LAST_SNAPSHOT_KEY) || "0");
    return Date.now() - last > MIN_SNAPSHOT_INTERVAL_MS;
  } catch {
    return true;
  }
}

function markSnapshotTaken() {
  try {
    window.localStorage.setItem(LAST_SNAPSHOT_KEY, String(Date.now()));
  } catch {
    // Non-fatal.
  }
}

/**
 * Takes a throttled snapshot of the full editable dataset for version
 * history. Called after every successful owner save (see useShopData.ts),
 * but actually writes at most once per MIN_SNAPSHOT_INTERVAL_MS so normal
 * editing doesn't create hundreds of near-duplicate rows. Also prunes
 * old versions beyond MAX_VERSIONS_KEPT.
 */
export function maybeTakeSnapshot(data: ShopData, note = ""): void {
  if (!isSupabaseConfigured || !supabase || !canSnapshotNow()) return;
  markSnapshotTaken();
  supabase
    .from("data_versions")
    .insert({ snapshot: data, note })
    .then(({ error }) => {
      if (error) {
        console.error("[AIN1 ChickenX] Failed to save version snapshot.", error.message);
        return;
      }
      pruneOldVersions();
    });
}

async function pruneOldVersions(): Promise<void> {
  if (!supabase) return;
  const { data, error } = await supabase.from("data_versions").select("id").order("created_at", { ascending: false });
  if (error || !data || data.length <= MAX_VERSIONS_KEPT) return;
  const idsToDelete = data.slice(MAX_VERSIONS_KEPT).map((r) => r.id);
  if (idsToDelete.length === 0) return;
  await supabase.from("data_versions").delete().in("id", idsToDelete);
}

export async function fetchVersionHistory(): Promise<DataVersion[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from("data_versions").select("*").order("created_at", { ascending: false }).limit(MAX_VERSIONS_KEPT);
  if (error) {
    console.error("[AIN1 ChickenX] Failed to load version history.", error.message);
    return [];
  }
  return (data || []).map((r) => ({ id: r.id, snapshot: r.snapshot, note: r.note || "", createdAt: r.created_at }));
}
