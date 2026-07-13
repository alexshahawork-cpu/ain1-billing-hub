import { DEFAULT_NEWS_DATA } from "../constants/defaultNewsData";
import type { NewsArticle, NewsCategory, NewsData } from "../types";

const KEY = "ain1-news";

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

function normalizeCategory(c: Partial<NewsCategory>): NewsCategory {
  return { id: c.id || "nc" + Date.now() + Math.random().toString(36).slice(2, 6), name: c.name || "", sortOrder: typeof c.sortOrder === "number" ? c.sortOrder : 0 };
}

function normalizeArticle(a: Partial<NewsArticle>): NewsArticle {
  return {
    id: a.id || "news" + Date.now() + Math.random().toString(36).slice(2, 6),
    categoryId: a.categoryId || "",
    title: a.title || "",
    subtitle: a.subtitle || "",
    author: a.author || "",
    featuredImage: a.featuredImage || "",
    gallery: Array.isArray(a.gallery) ? a.gallery : [],
    body: a.body || "",
    tags: Array.isArray(a.tags) ? a.tags : [],
    breaking: !!a.breaking,
    featured: !!a.featured,
    pinned: !!a.pinned,
    published: a.published !== false,
    publishedAt: a.publishedAt || null,
  };
}

export function normalizeNewsData(raw: Partial<NewsData> | null | undefined): NewsData {
  const r = raw || {};
  return {
    categories: Array.isArray(r.categories) && r.categories.length > 0 ? r.categories.map(normalizeCategory) : DEFAULT_NEWS_DATA.categories,
    articles: Array.isArray(r.articles) ? r.articles.map(normalizeArticle) : DEFAULT_NEWS_DATA.articles,
  };
}

export function loadNewsData(): NewsData {
  if (!isStorageAvailable()) return DEFAULT_NEWS_DATA;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_NEWS_DATA;
    return normalizeNewsData(JSON.parse(raw));
  } catch (err) {
    console.error("Failed to load news data from storage, using defaults.", err);
    return DEFAULT_NEWS_DATA;
  }
}

export function persistNewsData(data: NewsData): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error("Failed to save news data to storage.", err);
    return false;
  }
}
