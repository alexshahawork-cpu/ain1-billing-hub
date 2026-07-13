import { useState } from "react";
import { Newspaper, Plus, Trash2 } from "lucide-react";
import { CARD, BORDER, GOLD, RED, INPUT_BG } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import PhotoManager from "../PhotoManager";
import type { NewsArticle, NewsCategory, NewsData } from "../../../types";

interface NewsSectionProps {
  data: NewsData;
  update: (patch: Partial<NewsData>) => void;
}

const EMPTY_ARTICLE: Omit<NewsArticle, "id"> & { id: string | null } = {
  id: null,
  categoryId: "",
  title: "",
  subtitle: "",
  author: "",
  featuredImage: "",
  gallery: [],
  body: "",
  tags: [],
  breaking: false,
  featured: false,
  pinned: false,
  published: true,
  publishedAt: null,
};

export default function NewsSection({ data, update }: NewsSectionProps) {
  const [newCatName, setNewCatName] = useState("");
  const [af, setAf] = useState(EMPTY_ARTICLE);
  const [tagsStr, setTagsStr] = useState("");

  const addCategory = () => {
    if (!newCatName.trim()) return;
    const cat: NewsCategory = { id: "nc" + Date.now(), name: newCatName.trim(), sortOrder: data.categories.length };
    update({ categories: [...data.categories, cat] });
    setNewCatName("");
  };

  const removeCategory = (id: string) => update({ categories: data.categories.filter((c) => c.id !== id) });

  const saveArticle = () => {
    if (!af.title) return;
    const tags = tagsStr.split(",").map((t) => t.trim()).filter(Boolean);
    const newArticle: NewsArticle = {
      ...af,
      id: af.id || "news" + Date.now(),
      tags,
      publishedAt: af.published ? af.publishedAt || new Date().toISOString() : null,
    };
    update({ articles: af.id ? data.articles.map((a) => (a.id === af.id ? newArticle : a)) : [newArticle, ...data.articles] });
    setAf(EMPTY_ARTICLE);
    setTagsStr("");
  };

  const editArticle = (a: NewsArticle) => {
    setAf(a);
    setTagsStr(a.tags.join(", "));
  };

  const removeArticle = (id: string) => update({ articles: data.articles.filter((a) => a.id !== id) });

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">News categories</p>
        <div className="flex flex-wrap gap-1.5">
          {data.categories.map((c) => (
            <span key={c.id} className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-full" style={{ background: "#1D1A1F", border: `1px solid ${BORDER}` }}>
              {c.name}
              <button onClick={() => removeCategory(c.id)} aria-label={`Remove ${c.name} category`}>
                <Trash2 size={10} color={RED} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <Field placeholder="New category name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
          </div>
          <button onClick={addCategory} aria-label="Add category" className="px-3 rounded-lg" style={{ background: "#17151A", border: `1px solid ${BORDER}` }}>
            <Plus size={16} color={GOLD} />
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">{af.id ? "Edit article" : "Write new article"}</p>
        <Field placeholder="Title" value={af.title} onChange={(e) => setAf({ ...af, title: e.target.value })} />
        <Field placeholder="Subtitle (optional)" value={af.subtitle} onChange={(e) => setAf({ ...af, subtitle: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <Field placeholder="Author" value={af.author} onChange={(e) => setAf({ ...af, author: e.target.value })} />
          <select
            value={af.categoryId}
            onChange={(e) => setAf({ ...af, categoryId: e.target.value })}
            className="px-3 py-2.5 rounded-lg text-sm"
            style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
          >
            <option value="">Category...</option>
            {data.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <PhotoManager label="Featured image" photos={af.featuredImage ? [af.featuredImage] : []} onChange={(p) => setAf({ ...af, featuredImage: p[0] || "" })} max={1} />
        <PhotoManager label="Gallery (optional)" photos={af.gallery} onChange={(p) => setAf({ ...af, gallery: p })} max={8} />
        <textarea
          value={af.body}
          onChange={(e) => setAf({ ...af, body: e.target.value })}
          placeholder="Article body"
          rows={6}
          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <Field label="Tags (comma separated)" placeholder="poultry, market, sindhudurg" value={tagsStr} onChange={(e) => setTagsStr(e.target.value)} />
        <div className="grid grid-cols-2 gap-1.5">
          {(["breaking", "featured", "pinned", "published"] as const).map((flag) => (
            <label key={flag} className="flex items-center gap-2 text-xs text-stone-400 capitalize">
              <input type="checkbox" checked={af[flag]} onChange={(e) => setAf({ ...af, [flag]: e.target.checked })} /> {flag}
            </label>
          ))}
        </div>
        <Btn full icon={Newspaper} onClick={saveArticle}>
          {af.id ? "Update" : "Publish"} article
        </Btn>
      </div>

      {data.articles.map((a) => (
        <div key={a.id} className="rounded-xl p-3 flex justify-between items-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div>
            <p className="text-sm font-semibold text-stone-100">
              {a.breaking && <span style={{ color: RED }}>BREAKING </span>}
              {a.title}
            </p>
            <p className="text-xs text-stone-500">{a.published ? "Published" : "Draft"}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => editArticle(a)} className="text-[11px] text-stone-400 underline">
              Edit
            </button>
            <button onClick={() => removeArticle(a.id)} aria-label={`Delete ${a.title}`}>
              <Trash2 size={14} color={RED} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
