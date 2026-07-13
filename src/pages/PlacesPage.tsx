import { useState } from "react";
import { MapPin, Phone, Landmark, Images } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../constants/theme";
import DetailModal from "../components/DetailModal";
import type { LangStrings, Place, ShopData } from "../types";

interface PlacesPageProps {
  t: LangStrings;
  data: ShopData;
}

export default function PlacesPage({ t, data }: PlacesPageProps) {
  const [active, setActive] = useState<Place | null>(null);

  return (
    <div className="px-4 pt-4 pb-24 space-y-3">
      <div className="rounded-2xl p-4" style={{ background: "linear-gradient(135deg,#14201c,#0F0D10)", border: "1px solid #1f2b26" }}>
        <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: "#7fd4b0" }}>
          {t.placesTitle}
        </p>
        <p className="text-xs text-stone-500 mt-1">{t.placesSub}</p>
      </div>
      {data.places.map((pl) => {
        const thumb = pl.imgUrl || pl.photos[0] || "";
        return (
          <button
            key={pl.id}
            type="button"
            onClick={() => setActive(pl)}
            className="w-full text-left rounded-2xl overflow-hidden active:opacity-90"
            style={{ background: CARD, border: `1px solid ${BORDER}` }}
            aria-label={`View details for ${pl.name}`}
          >
            <div className="relative w-full h-32 flex items-center justify-center" style={{ background: "#1D1A1F" }}>
              {thumb ? (
                <img src={thumb} alt={pl.name} loading="lazy" className="w-full h-full object-cover" />
              ) : (
                <Landmark size={24} color={GOLD} aria-hidden="true" />
              )}
              {pl.photos.length > 1 && (
                <span
                  className="absolute bottom-2 right-2 flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                  style={{ background: "rgba(10,10,12,0.7)", color: "#F2EDE4" }}
                >
                  <Images size={10} aria-hidden="true" /> {pl.photos.length}
                </span>
              )}
            </div>
            <div className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-stone-100">{pl.name}</h3>
                {pl.sponsored && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wide" style={{ background: RED, color: "#fff" }}>
                    Ad
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 flex items-center gap-1">
                <MapPin size={11} aria-hidden="true" />
                {pl.area}
              </p>
              <p className="text-xs text-stone-400">{pl.desc}</p>
              {pl.historicalNote && <p className="text-[11px] text-stone-500 italic">📜 {pl.historicalNote}</p>}
              {pl.phone && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: GOLD }}>
                  <Phone size={12} aria-hidden="true" /> {pl.phone}
                </span>
              )}
            </div>
          </button>
        );
      })}

      {active && (
        <DetailModal
          title={active.name}
          subtitle={active.area}
          photos={active.photos.length > 0 ? active.photos : active.imgUrl ? [active.imgUrl] : []}
          description={active.desc}
          infoText={[active.historicalNote, active.infoText].filter(Boolean).join("\n\n")}
          phone={active.phone}
          badge={active.sponsored ? "Sponsored" : undefined}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
