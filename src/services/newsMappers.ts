import type { NewsArticle, NewsCategory } from "../types";

export function dbToNewsCategory(r: any): NewsCategory {
  return { id: r.id, name: r.name, sortOrder: Number(r.sort_order) || 0 };
}

export function newsCategoryToDb(c: NewsCategory, sortOrder = 0) {
  return { id: c.id, name: c.name, sort_order: sortOrder };
}

export function dbToNewsArticle(r: any): NewsArticle {
  return {
    id: r.id,
    categoryId: r.category_id || "",
    title: r.title,
    subtitle: r.subtitle || "",
    author: r.author || "",
    featuredImage: r.featured_image || "",
    gallery: Array.isArray(r.gallery) ? r.gallery : [],
    body: r.body || "",
    tags: Array.isArray(r.tags) ? r.tags : [],
    breaking: !!r.breaking,
    featured: !!r.featured,
    pinned: !!r.pinned,
    published: !!r.published,
    publishedAt: r.published_at || null,
  };
}

export function newsArticleToDb(a: NewsArticle) {
  return {
    id: a.id,
    category_id: a.categoryId || null,
    title: a.title,
    subtitle: a.subtitle,
    author: a.author,
    featured_image: a.featuredImage,
    gallery: a.gallery,
    body: a.body,
    tags: a.tags,
    breaking: a.breaking,
    featured: a.featured,
    pinned: a.pinned,
    published: a.published,
    published_at: a.publishedAt,
  };
}
