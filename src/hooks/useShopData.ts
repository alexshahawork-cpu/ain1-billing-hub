import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_DATA } from "../constants/defaultData";
import { persistData } from "../utils/storage";
import { fetchShopData, pushShopDataSlice, subscribeToShopData } from "../services/shopDataService";
import { startSyncQueueWorker } from "../services/syncQueue";
import { maybeTakeSnapshot } from "../services/versionHistoryService";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import type { ShopData } from "../types";

export function useShopData() {
  const [data, setDataState] = useState<ShopData>(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const dataRef = useRef(data);
  dataRef.current = data;

  // Initial load: Supabase when configured (falls back to local data
  // automatically inside fetchShopData), otherwise straight from
  // localStorage. Either way the app renders as soon as this resolves.
  useEffect(() => {
    let cancelled = false;
    fetchShopData().then((loaded) => {
      if (!cancelled) {
        setDataState(loaded);
        setLoading(false);
      }
    });
    startSyncQueueWorker();
    return () => {
      cancelled = true;
    };
  }, []);

  // Live sync: when Supabase is configured, other devices' owner edits
  // refresh this device automatically. No-op (and no subscription) when
  // running in local-only mode.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const unsubscribe = subscribeToShopData(() => {
      fetchShopData().then(setDataState);
    });
    return unsubscribe;
  }, []);

  const setData = useCallback((updater: ShopData | ((prev: ShopData) => ShopData)) => {
    setDataState((prev) => {
      const next = typeof updater === "function" ? (updater as (p: ShopData) => ShopData)(prev) : updater;
      // Always keep the on-device copy up to date, so the app keeps working
      // offline / before Supabase is configured / if a Supabase write fails.
      persistData(next);
      console.log("[AIN1] SAVED DATA:", next);
      maybeTakeSnapshot(next);
      // Push only the slices that actually changed (reference-diffed) to
      // Supabase, when configured — this is fire-and-forget so the UI never
      // waits on network latency for what feels like a local save.
      if (isSupabaseConfigured) {
        (Object.keys(next) as (keyof ShopData)[]).forEach((key) => {
          pushShopDataSlice(key, next).catch((err) => console.error("Sync failed", err));
        });
      }
      return next;
    });
  }, []);

  return { data, setData, setDataState, loading };
}
