import { useMemo, useState } from "react";
import { Search, MapPin, Phone, MessageCircle, Globe, Navigation, Share2, Clock, CheckCircle2, Star, X, Images } from "lucide-react";
import { CARD, BORDER, GOLD, RED, INPUT_BG } from "../constants/theme";
import type { Business, BusinessDirectoryData } from "../types";

interface BusinessDirectoryPageProps {
  data: BusinessDirectoryData;
}

function BusinessDetail({ business, categoryName, onClose }: { business: Business; categoryName: string; onClose: () => void }) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const gallery = business.gallery.length > 0 ? business.gallery : business.coverUrl ? [business.coverUrl] : [];

  const share = () => {
    const text = `${business.name} — ${categoryName}${business.phone ? ` — ${business.phone}` : ""}`;
    if (navigator.share) {
      navigator.share({ title: business.name, text }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.72)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={business.name}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full sm:w-[26rem] max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <div className="relative w-full h-44" style={{ background: "#1D1A1F" }}>
          {gallery.length > 0 ? (
            <img src={gallery[photoIdx]} alt={`${business.name} photo ${photoIdx + 1}`} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Images size={22} color="#5c5650" aria-hidden="true" />
            </div>
          )}
          {gallery.length > 1 && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {gallery.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPhotoIdx(i)}
                  aria-label={`Show photo ${i + 1}`}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: i === photoIdx ? GOLD : "rgba(255,255,255,0.4)" }}
                />
              ))}
            </div>
          )}
          <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(10,10,12,0.65)" }}>
            <X size={16} color="#F2EDE4" />
          </button>
          {business.logoUrl && (
            <div className="absolute -bottom-6 left-4 w-14 h-14 rounded-2xl overflow-hidden border-2" style={{ borderColor: CARD, background: "#1D1A1F" }}>
              <img src={business.logoUrl} alt={`${business.name} logo`} className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        <div className={`p-5 space-y-2.5 ${business.logoUrl ? "pt-9" : ""}`}>
          <div className="flex items-center gap-1.5 flex-wrap">
            <h2 className="text-lg font-bold text-stone-100">{business.name}</h2>
            {business.verified && <CheckCircle2 size={14} color="#4ade80" aria-label="Verified" />}
            {business.featured && <Star size={13} color={GOLD} aria-label="Featured" />}
          </div>
          <p className="text-xs text-stone-500">{categoryName}</p>
          {business.description && <p className="text-sm text-stone-300 leading-relaxed">{business.description}</p>}
          {(business.openingTime || business.closingTime) && (
            <p className="text-xs text-stone-400 flex items-center gap-1.5">
              <Clock size={12} aria-hidden="true" /> {business.openingTime} – {business.closingTime}
            </p>
          )}
          {business.facilities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {business.facilities.map((f, i) => (
                <span key={i} className="text-[10px] px-2 py-1 rounded-full" style={{ background: "#1D1A1F", color: "#a8a29e" }}>
                  {f}
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-2">
            {business.phone && (
              <a href={`tel:${business.phone}`} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold" style={{ background: "#17151A", border: `1px solid ${BORDER}`, color: GOLD }}>
                <Phone size={12} aria-hidden="true" /> Call
              </a>
            )}
            {business.whatsapp && (
              <a href={`https://wa.me/${business.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold" style={{ background: "#17151A", border: `1px solid ${BORDER}`, color: "#4ade80" }}>
                <MessageCircle size={12} aria-hidden="true" /> WhatsApp
              </a>
            )}
            {business.website && (
              <a href={business.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold" style={{ background: "#17151A", border: `1px solid ${BORDER}`, color: "#a8a29e" }}>
                <Globe size={12} aria-hidden="true" /> Website
              </a>
            )}
            {business.mapsUrl && (
              <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold" style={{ background: "#17151A", border: `1px solid ${BORDER}`, color: "#a8a29e" }}>
                <Navigation size={12} aria-hidden="true" /> Directions
              </a>
            )}
            <button onClick={share} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold" style={{ background: "#17151A", border: `1px solid ${BORDER}`, color: "#a8a29e" }}>
              <Share2 size={12} aria-hidden="true" /> Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BusinessDirectoryPage({ data }: BusinessDirectoryPageProps) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Business | null>(null);

  const visible = useMemo(() => {
    return data.businesses.filter((b) => {
      if (!b.active) return false;
      if (activeCat && b.categoryId !== activeCat) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const cat = data.categories.find((c) => c.id === b.categoryId);
        const haystack = [b.name, cat?.name || "", ...b.facilities].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [data.businesses, data.categories, activeCat, query]);

  const catName = (id: string) => data.categories.find((c) => c.id === id)?.name || "";

  return (
    <div className="px-4 pt-4 pb-24 space-y-3">
      <div className="rounded-2xl p-4" style={{ background: "linear-gradient(135deg,#1a1620,#0F0D10)", border: `1px solid ${BORDER}` }}>
        <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: GOLD }}>
          Business Directory
        </p>
        <p className="text-xs text-stone-500 mt-1">Local hotels, shops & services around you</p>
      </div>

      <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: INPUT_BG, border: `1px solid ${BORDER}` }}>
        <Search size={14} color="#8a8378" aria-hidden="true" />
        <label htmlFor="directory-search" className="sr-only">
          Search businesses
        </label>
        <input
          id="directory-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search business, category, facility..."
          className="flex-1 bg-transparent text-sm outline-none"
          style={{ color: "#F2EDE4" }}
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Filter by category">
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
            {c.icon} {c.name}
          </button>
        ))}
      </div>

      {visible.length === 0 && <p className="text-xs text-stone-500 text-center py-10">Koi business nahi mila. Owner Panel se add karo.</p>}

      <div className="grid grid-cols-2 gap-2.5">
        {visible.map((b) => (
          <button
            key={b.id}
            onClick={() => setActive(b)}
            className="text-left rounded-2xl overflow-hidden active:opacity-85"
            style={{ background: CARD, border: `1px solid ${BORDER}` }}
            aria-label={`View details for ${b.name}`}
          >
            <div className="w-full h-20 flex items-center justify-center" style={{ background: "#1D1A1F" }}>
              {b.coverUrl || b.logoUrl ? (
                <img src={b.coverUrl || b.logoUrl} alt={b.name} loading="lazy" className="w-full h-full object-cover" />
              ) : (
                <MapPin size={18} color={GOLD} aria-hidden="true" />
              )}
            </div>
            <div className="p-2.5">
              <p className="text-xs font-semibold text-stone-100 flex items-center gap-1 truncate">
                {b.name} {b.verified && <CheckCircle2 size={11} color="#4ade80" aria-label="Verified" />}
              </p>
              <p className="text-[10px] text-stone-500 truncate">{catName(b.categoryId)}</p>
            </div>
          </button>
        ))}
      </div>

      {active && <BusinessDetail business={active} categoryName={catName(active.categoryId)} onClose={() => setActive(null)} />}
    </div>
  );
}
