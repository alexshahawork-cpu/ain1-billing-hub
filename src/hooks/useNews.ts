import { useCallback, useEffect, useState } from "react";
import { DEFAULT_NEWS_DATA } from "../constants/defaultNewsData";
import { persistNewsData } from "../utils/newsStorage";
import { fetchNewsData, pushNewsArticles, pushNewsCategories, subscribeToNews } from "../services/newsService";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import type { NewsData } from "../types";

export function useNews() {
  const [data, setDataState] = useState<NewsData>(DEFAULT_NEWS_DATA);

  useEffect(() => {
    let cancelled = false;
    fetchNewsData().then((loaded) => {
      if (!cancelled) setDataState(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    return subscribeToNews(() => {
      fetchNewsData().then(setDataState);
    });
  }, []);

  const setData = useCallback((updater: NewsData | ((prev: NewsData) => NewsData)) => {
    setDataState((prev) => {
      const next = typeof updater === "function" ? (updater as (p: NewsData) => NewsData)(prev) : updater;
      persistNewsData(next);
      if (isSupabaseConfigured) {
        if (prev.categories !== next.categories) pushNewsCategories(next.categories);
        if (prev.articles !== next.articles) pushNewsArticles(next.articles);
      }
      return next;
    });
  }, []);

  return { data, setData };
}
