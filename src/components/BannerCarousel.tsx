import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, PartyPopper, Tag, Megaphone } from "lucide-react";
import { BORDER, GOLD, RED } from "../constants/theme";
import type { Banner, BannerType } from "../types";

interface BannerCarouselProps {
  banners: Banner[];
}

const TYPE_STYLE: Record<BannerType, { icon: typeof Megaphone; accent: string }> = {
  full_width: { icon: Megaphone, accent: GOLD },
  offer: { icon: Tag, accent: "#4ade80" },
  festival: { icon: PartyPopper, accent: GOLD },
  emergency: { icon: AlertTriangle, accent: RED },
  popup: { icon: Megaphone, accent: GOLD },
};

function isLive(b: Banner): boolean {
  if (!b.active) return false;
  const now = Date.now();
  if (b.startsAt && new Date(b.startsAt).getTime() > now) return false;
  if (b.endsAt && new Date(b.endsAt).getTime() < now) return false;
  return true;
}

export default function BannerCarousel({ banners }: BannerCarouselProps) {
  const live = useMemo(() => banners.filter(isLive).sort((a, b) => b.priority - a.priority), [banners]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (live.length <= 1) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % live.length), 5000);
    return () => clearInterval(id);
  }, [live.length]);

  if (live.length === 0) return null;
  const current = live[idx % live.length];
  const style = TYPE_STYLE[current.bannerType];
  const Icon = style.icon;

  return (
    <div
      className="relative rounded-2xl overflow-hidden animate-[ain1BannerFade_0.4s_ease]"
      key={current.id}
      style={{ border: `1px solid ${style.accent}55` }}
    >
      {current.imageUrl ? (
        <div className="relative w-full h-28">
          <img src={current.imageUrl} alt={current.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(10,10,12,0.15), rgba(10,10,12,0.85))" }} />
          <div className="absolute inset-0 p-3.5 flex flex-col justify-end">
            <p className="text-sm font-bold text-white flex items-center gap-1.5">
              <Icon size={13} color={style.accent} aria-hidden="true" /> {current.title}
            </p>
            {current.subtitle && <p className="text-[11px] text-stone-200">{current.subtitle}</p>}
          </div>
        </div>
      ) : (
        <div className="p-3.5" style={{ background: `linear-gradient(135deg, ${style.accent}14, #0F0D10)` }}>
          <p className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
            <Icon size={14} color={style.accent} aria-hidden="true" /> {current.title}
          </p>
          {current.subtitle && <p className="text-xs text-stone-400 mt-0.5">{current.subtitle}</p>}
        </div>
      )}

      {live.length > 1 && (
        <div className="absolute bottom-1.5 right-2 flex gap-1">
          {live.map((b, i) => (
            <button
              key={b.id}
              onClick={() => setIdx(i)}
              aria-label={`Show banner ${i + 1}`}
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: i === idx % live.length ? style.accent : "rgba(255,255,255,0.4)" }}
            />
          ))}
        </div>
      )}
      <style>{`
        @keyframes ain1BannerFade {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
