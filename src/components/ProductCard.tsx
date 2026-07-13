import { useState } from "react";
import { Tag } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../constants/theme";
import { CutIcon, TrendBadge } from "./ui";
import DetailModal from "./DetailModal";
import type { LangStrings, Product } from "../types";

interface ProductCardProps {
  p: Product;
  t: LangStrings;
}

export default function ProductCard({ p, t }: ProductCardProps) {
  const [open, setOpen] = useState(false);
  const hasDiscount = p.discountPercent > 0;
  const thumb = p.imgUrl || p.photos[0] || "";
  const galleryPhotos = p.photos.length > 0 ? p.photos : p.imgUrl ? [p.imgUrl] : [];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full text-left rounded-2xl p-3.5 flex gap-3 active:opacity-85"
        style={{ background: CARD, border: `1px solid ${BORDER}` }}
        aria-label={`View details for ${p.name}`}
      >
        <div className="relative w-12 h-12 rounded-xl flex items-center justify-center shrink-0 overflow-hidden" style={{ background: "#1D1A1F" }}>
          {thumb ? (
            <img src={thumb} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
          ) : (
            <CutIcon category={p.category} />
          )}
          {p.photos.length > 1 && (
            <span
              className="absolute bottom-0 right-0 text-[8px] px-1 rounded-tl-md font-bold"
              style={{ background: "rgba(10,10,12,0.75)", color: "#F2EDE4" }}
            >
              +{p.photos.length - 1}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="font-semibold text-sm text-stone-100">{p.name}</h3>
            {hasDiscount && (
              <span
                className="flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wide"
                style={{ background: RED, color: "#fff" }}
              >
                <Tag size={9} aria-hidden="true" /> {p.discountPercent}% off
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {p.variants.map((v, i) => {
              const finalPrice = hasDiscount ? Math.round(v.price * (1 - p.discountPercent / 100)) : v.price;
              return (
                <div key={i} className="px-2 py-1 rounded-lg text-[11px]" style={{ background: "#1D1A1F" }}>
                  {hasDiscount && <span className="line-through text-stone-600 mr-1">₹{v.price}</span>}
                  <span className="font-bold" style={{ color: hasDiscount ? RED : GOLD }}>
                    ₹{finalPrice}
                  </span>{" "}
                  <span className="text-stone-500">/{v.label}</span>
                  <span className="text-stone-600">
                    {" "}
                    · {v.qty} {t.inStock}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-1.5">
            <TrendBadge trend={p.trend} t={t} />
          </div>
        </div>
      </button>

      {open && (
        <DetailModal
          title={p.name}
          subtitle={p.type === "wholesale" ? "Wholesale" : "Retail"}
          photos={galleryPhotos}
          infoText={p.infoText}
          badge={hasDiscount ? p.discountLabel || `${p.discountPercent}% OFF` : undefined}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
