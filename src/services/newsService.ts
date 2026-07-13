import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { loadNewsData, persistNewsData, normalizeNewsData } from "../utils/newsStorage";
import { dbToNewsCategory, newsCategoryToDb, dbToNewsArticle, newsArticleToDb } from "./newsMappers";
import { logActivity } from "./activityLogService";
import type { NewsArticle, NewsCategory, NewsData } from "../types";

export async function fetchNewsData(): Promise<NewsData> {
  const local = loadNewsData();
  if (!isSupabaseConfigured || !supabase) return local;

  try {
    const [{ data: catRows, error: catErr }, { data: articleRows, error: articleErr }] = await Promise.all([
      supabase.from("news_categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("news_articles").select("*").order("created_at", { ascending: false }),
    ]);
    if (catErr) console.error("[AIN1 ChickenX] Failed to load news categories.", catErr.message);
    if (articleErr) console.error("[AIN1 ChickenX] Failed to load news articles.", articleErr.message);

    return normalizeNewsData({
      categories: catRows && catRows.length > 0 ? catRows.map(dbToNewsCategory) : local.categories,
      articles: articleRows ? articleRows.map(dbToNewsArticle) : local.articles,
    });
  } catch (err) {
    console.error("[AIN1 ChickenX] Supabase news load failed, using local data.", err);
    return local;
  }
}

async function syncArray<T extends { id: string }>(table: string, rows: T[], toDb: (item: T, i: number) => any) {
  if (!supabase) return;
  if (rows.length > 0) {
    const { error } = await supabase.from(table).upsert(rows.map((r, i) => toDb(r, i)), { onConflict: "id" });
    if (error) {
      console.error(`[AIN1 ChickenX] Failed to save "${table}" to Supabase.`, error.message);
      return;
    }
  }
  const keepIds = rows.map((r) => r.id);
  const query =
    keepIds.length > 0
      ? supabase.from(table).delete().not("id", "in", `(${keepIds.map((id) => `"${id}"`).join(",")})`)
      : supabase.from(table).delete().neq("id", "__none__");
  const { error } = await query;
  if (error) console.error(`[AIN1 ChickenX] Failed to prune removed rows from "${table}".`, error.message);
}

export async function pushNewsCategories(categories: NewsCategory[]): Promise<void> {
  if (!isSupabaseConfigured) return;
  await syncArray("news_categories", categories, newsCategoryToDb);
  logActivity("news_categories.update", "news_categories");
}

export async function pushNewsArticles(articles: NewsArticle[]): Promise<void> {
  if (!isSupabaseConfigured) return;
  await syncArray("news_articles", articles, (a) => newsArticleToDb(a));
  logActivity("news_articles.update", "news_articles");
}

export function subscribeToNews(onChange: () => void): () => void {
  if (!isSupabaseConfigured || !supabase) return () => {};
  const channel = supabase.channel("news-changes");
  channel.on("postgres_changes", { event: "*", schema: "public", table: "news_categories" }, onChange);
  channel.on("postgres_changes", { event: "*", schema: "public", table: "news_articles" }, onChange);
  channel.subscribe();
  return () => supabase.removeChannel(channel);
}

export { persistNewsData };
