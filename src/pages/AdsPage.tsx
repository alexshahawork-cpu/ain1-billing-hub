import { useState } from "react";
import { Megaphone, MapPin, Phone, Video, Images } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../constants/theme";
import DetailModal from "../components/DetailModal";
import type { Advertisement, ShopData } from "../types";

interface AdsPageProps {
  data: ShopData;
}

export default function AdsPage({ data }: AdsPageProps) {
  const [active, setActive] = useState<Advertisement | null>(null);

  return (
    <div className="px-4 pt-4 pb-24 space-y-3">
      <p className="text-xs text-stone-400 flex items-center gap-1.5">
        <Megaphone size={14} color={RED} aria-hidden="true" /> Local hotels & restaurants — sponsored.
      </p>
      {data.ads.length === 0 && <p className="text-xs text-stone-500 text-center py-8">Abhi koi listing nahi hai.</p>}
      {data.ads.map((a) => {
        const thumb = a.imgUrl || a.photos[0] || "";
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => setActive(a)}
            className="w-full text-left rounded-2xl p-4 space-y-2 active:opacity-90"
            style={{ background: CARD, border: `1px solid ${BORDER}` }}
            aria-label={`View details for ${a.name}`}
          >
            <div className="relative w-full h-28 rounded-xl flex items-center justify-center overflow-hidden" style={{ background: "#1D1A1F" }}>
              {thumb ? (
                <img src={thumb} alt={a.name} loading="lazy" className="w-full h-full object-cover" />
              ) : (
                <Video size={22} color={GOLD} aria-hidden="true" />
              )}
              {a.photos.length > 1 && (
                <span
                  className="absolute bottom-2 right-2 flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                  style={{ background: "rgba(10,10,12,0.7)", color: "#F2EDE4" }}
                >
                  <Images size={10} aria-hidden="true" /> {a.photos.length}
                </span>
              )}
            </div>
            <h3 className="font-semibold text-sm text-stone-100">{a.name}</h3>
            <p className="text-xs text-stone-500 flex items-center gap-1">
              <MapPin size={11} aria-hidden="true" />
              {a.area}
            </p>
            <p className="text-xs text-stone-400">{a.desc}</p>
            {a.phone && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: GOLD }}>
                <Phone size={12} aria-hidden="true" /> {a.phone}
              </span>
            )}
          </button>
        );
      })}

      {active && (
        <DetailModal
          title={active.name}
          subtitle={active.area}
          photos={active.photos.length > 0 ? active.photos : active.imgUrl ? [active.imgUrl] : []}
          description={active.desc}
          infoText={active.infoText}
          phone={active.phone}
          badge="Sponsored"
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
