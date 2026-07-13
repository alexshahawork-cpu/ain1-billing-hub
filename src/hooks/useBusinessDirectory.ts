import { useCallback, useEffect, useState } from "react";
import { DEFAULT_BUSINESS_DATA } from "../constants/defaultBusinessData";
import { persistBusinessData } from "../utils/businessStorage";
import { fetchBusinessDirectory, pushBusinessCategories, pushBusinesses, subscribeToBusinessDirectory } from "../services/businessDirectoryService";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import type { BusinessDirectoryData } from "../types";

export function useBusinessDirectory() {
  const [data, setDataState] = useState<BusinessDirectoryData>(DEFAULT_BUSINESS_DATA);

  useEffect(() => {
    let cancelled = false;
    fetchBusinessDirectory().then((loaded) => {
      if (!cancelled) setDataState(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    return subscribeToBusinessDirectory(() => {
      fetchBusinessDirectory().then(setDataState);
    });
  }, []);

  const setData = useCallback((updater: BusinessDirectoryData | ((prev: BusinessDirectoryData) => BusinessDirectoryData)) => {
    setDataState((prev) => {
      const next = typeof updater === "function" ? (updater as (p: BusinessDirectoryData) => BusinessDirectoryData)(prev) : updater;
      persistBusinessData(next);
      if (isSupabaseConfigured) {
        if (prev.categories !== next.categories) pushBusinessCategories(next.categories);
        if (prev.businesses !== next.businesses) pushBusinesses(next.businesses);
      }
      return next;
    });
  }, []);

  return { data, setData };
}
