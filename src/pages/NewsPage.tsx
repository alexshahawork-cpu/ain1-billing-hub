import { useMemo, useState } from "react";
import { X, User, Calendar, Pin } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../constants/theme";
import type { NewsArticle, NewsData } from "../types";

interface NewsPageProps {
  data: NewsData;
}

function timeAgo(iso: string | null): string {
  if (!iso) return "";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(mins, 0)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function readingTime(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function ArticleReader({ article, categoryName, onClose }: { article: NewsArticle; categoryName: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.72)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full sm:w-[28rem] max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        {article.featuredImage && (
          <div className="relative w-full h-48" style={{ background: "#1D1A1F" }}>
            <img src={article.featuredImage} alt={article.title} className="w-full h-full object-cover" />
            <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(10,10,12,0.65)" }}>
              <X size={16} color="#F2EDE4" />
            </button>
          </div>
        )}
        <div className="p-5 space-y-3">
          {!article.featuredImage && (
            <div className="flex justify-end">
              <button onClick={onClose} aria-label="Close">
                <X size={18} color="#a8a29e" />
              </button>
            </div>
          )}
          <p className="text-[11px] uppercase tracking-wide" style={{ color: GOLD }}>
            {categoryName} {article.breaking && <span style={{ color: RED }}> · BREAKING</span>}
          </p>
          <h2 className="text-xl font-bold text-stone-100 leading-snug">{article.title}</h2>
          {article.subtitle && <p className="text-sm text-stone-400">{article.subtitle}</p>}
          <div className="flex items-center gap-3 text-[11px] text-stone-500">
            {article.author && (
              <span className="flex items-center gap-1">
                <User size={11} aria-hidden="true" /> {article.author}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar size={11} aria-hidden="true" /> {timeAgo(article.publishedAt)}
            </span>
            <span>{readingTime(article.body)} min read</span>
          </div>
          <p className="text-sm text-stone-300 leading-relaxed whitespace-pre-line">{article.body}</p>
          {article.gallery.length > 0 && (
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {article.gallery.map((g, i) => (
                <img key={i} src={g} alt={`${article.title} gallery ${i + 1}`} className="w-full h-16 object-cover rounded-lg" />
              ))}
            </div>
          )}
          {article.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {article.tags.map((tag, i) => (
                <span key={i} className="text-[10px] px-2 py-1 rounded-full" style={{ background: "#1D1A1F", color: "#a8a29e" }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NewsPage({ data }: NewsPageProps) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [reading, setReading] = useState<NewsArticle | null>(null);

  const published = useMemo(() => data.articles.filter((a) => a.published), [data.articles]);
  const breaking = useMemo(() => published.filter((a) => a.breaking), [published]);
  const visible = useMemo(() => {
    const filtered = activeCat ? published.filter((a) => a.categoryId === activeCat) : published;
    return [...filtered].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [published, activeCat]);

  const catName = (id: string) => data.categories.find((c) => c.id === id)?.name || "";

  return (
    <div className="px-4 pt-4 pb-24 space-y-3">
      {breaking.length > 0 && (
        <div className="rounded-xl px-3 py-2 overflow-hidden" style={{ background: RED }}>
          <p className="text-xs font-semibold text-white truncate">🔴 BREAKING: {breaking[0].title}</p>
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Filter by news category">
        <button
          onClick={() => setActiveCat(null)}
          aria-pressed={activeCat === null}
          className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap"
          style={{ background: activeCat === null ? RED : "#17151A", color: activeCat === null ? "#fff" : "#a8a29e", border: `1px solid ${activeCat === null ? RED : BORDER}` }}
        >
          All
        </button>
        {data.categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCat(c.id)}
            aria-pressed={activeCat === c.id}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap"
            style={{ background: activeCat === c.id ? RED : "#17151A", color: activeCat === c.id ? "#fff" : "#a8a29e", border: `1px solid ${activeCat === c.id ? RED : BORDER}` }}
          >
            {c.name}
          </button>
        ))}
      </div>

      {visible.length === 0 && <p className="text-xs text-stone-500 text-center py-10">Abhi koi news published nahi hai.</p>}

      {visible.map((a) => (
        <button
          key={a.id}
          onClick={() => setReading(a)}
          className="w-full text-left rounded-2xl overflow-hidden active:opacity-90"
          style={{ background: CARD, border: `1px solid ${BORDER}` }}
          aria-label={`Read article: ${a.title}`}
        >
          {a.featuredImage && (
            <div className="w-full h-32" style={{ background: "#1D1A1F" }}>
              <img src={a.featuredImage} alt={a.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="p-3.5 space-y-1">
            <p className="text-[10px] uppercase tracking-wide flex items-center gap-1" style={{ color: GOLD }}>
              {a.pinned && <Pin size={9} aria-hidden="true" />} {catName(a.categoryId)}
            </p>
            <h3 className="text-sm font-semibold text-stone-100 leading-snug">{a.title}</h3>
            {a.subtitle && <p className="text-xs text-stone-500">{a.subtitle}</p>}
            <p className="text-[10px] text-stone-600">
              {timeAgo(a.publishedAt)} · {readingTime(a.body)} min read
            </p>
          </div>
        </button>
      ))}

      {reading && <ArticleReader article={reading} categoryName={catName(reading.categoryId)} onClose={() => setReading(null)} />}
    </div>
  );
}
