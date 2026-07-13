import type { ShopData } from "../types";

const KEY = "ain1-dirty-sync-keys";
const MAX_BACKOFF_MS = 5 * 60 * 1000; // cap retries at 5 minutes apart

interface DirtyEntry {
  key: keyof ShopData;
  attempts: number;
  nextAttemptAt: number;
}

function isStorageAvailable(): boolean {
  try {
    const k = "__ain1_storage_test__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

function readAll(): DirtyEntry[] {
  if (!isStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(entries: DirtyEntry[]) {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    // Non-fatal — worst case, a failed save just isn't retried until the next successful edit to that section.
  }
}

/** Marks a slice as failed-to-sync, scheduling its next retry with exponential backoff (1s, 2s, 4s, ... capped at 5min). */
export function markDirty(key: keyof ShopData): void {
  const entries = readAll();
  const existing = entries.find((e) => e.key === key);
  if (existing) {
    existing.attempts += 1;
    existing.nextAttemptAt = Date.now() + Math.min(1000 * 2 ** existing.attempts, MAX_BACKOFF_MS);
  } else {
    entries.push({ key, attempts: 1, nextAttemptAt: Date.now() + 1000 });
  }
  writeAll(entries);
}

/** Clears a slice's dirty flag — call this once it successfully syncs. */
export function clearDirty(key: keyof ShopData): void {
  writeAll(readAll().filter((e) => e.key !== key));
}

/** Returns every slice whose backoff window has elapsed and is due for a retry attempt right now. */
export function getDueKeys(): (keyof ShopData)[] {
  const now = Date.now();
  return readAll()
    .filter((e) => e.nextAttemptAt <= now)
    .map((e) => e.key);
}

export function hasDirtyKeys(): boolean {
  return readAll().length > 0;
}
