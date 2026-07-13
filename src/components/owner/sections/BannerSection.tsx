import { useState } from "react";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import { CARD, BORDER, GOLD, RED, INPUT_BG } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import PhotoManager from "../PhotoManager";
import type { Banner, BannerType, ShopData } from "../../../types";

interface BannerSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

const BANNER_TYPES: { id: BannerType; label: string }[] = [
  { id: "full_width", label: "Full width (top of shop)" },
  { id: "offer", label: "Offer" },
  { id: "festival", label: "Festival" },
  { id: "emergency", label: "Emergency notice" },
  { id: "popup", label: "Popup" },
];

const EMPTY: Omit<Banner, "id"> & { id: string | null } = {
  id: null,
  title: "",
  subtitle: "",
  imageUrl: "",
  bannerType: "full_width",
  priority: 0,
  startsAt: null,
  endsAt: null,
  active: true,
};

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function BannerSection({ data, update }: BannerSectionProps) {
  const [bf, setBf] = useState(EMPTY);

  const saveBanner = () => {
    if (!bf.title) return;
    const newBanner: Banner = { ...bf, id: bf.id || "bn" + Date.now() };
    update({ banners: bf.id ? data.banners.map((b) => (b.id === bf.id ? newBanner : b)) : [newBanner, ...data.banners] });
    setBf(EMPTY);
  };

  const editBanner = (b: Banner) => setBf(b);
  const removeBanner = (id: string) => update({ banners: data.banners.filter((b) => b.id !== id) });

  const statusOf = (b: Banner): { label: string; color: string } => {
    if (!b.active) return { label: "Disabled", color: RED };
    const now = Date.now();
    if (b.startsAt && new Date(b.startsAt).getTime() > now) return { label: "Scheduled", color: "#facc15" };
    if (b.endsAt && new Date(b.endsAt).getTime() < now) return { label: "Expired", color: RED };
    return { label: "Live now", color: "#4ade80" };
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">{bf.id ? "Edit banner" : "Create banner"}</p>
        <Field placeholder="Title" value={bf.title} onChange={(e) => setBf({ ...bf, title: e.target.value })} />
        <Field placeholder="Subtitle (optional)" value={bf.subtitle} onChange={(e) => setBf({ ...bf, subtitle: e.target.value })} />
        <PhotoManager label="Banner image" photos={bf.imageUrl ? [bf.imageUrl] : []} onChange={(p) => setBf({ ...bf, imageUrl: p[0] || "" })} max={1} />
        <select
          value={bf.bannerType}
          onChange={(e) => setBf({ ...bf, bannerType: e.target.value as BannerType })}
          className="w-full px-3 py-2.5 rounded-lg text-sm"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        >
          {BANNER_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <Field label="Priority (higher shows first)" type="number" value={bf.priority} onChange={(e) => setBf({ ...bf, priority: Number(e.target.value) })} />
        <div className="grid grid-cols-2 gap-2">
          <Field
            label="Start date (optional)"
            type="date"
            value={toDateInputValue(bf.startsAt)}
            onChange={(e) => setBf({ ...bf, startsAt: e.target.value ? new Date(e.target.value).toISOString() : null })}
          />
          <Field
            label="End date (optional)"
            type="date"
            value={toDateInputValue(bf.endsAt)}
            onChange={(e) => setBf({ ...bf, endsAt: e.target.value ? new Date(e.target.value).toISOString() : null })}
          />
        </div>
        <label className="flex items-center gap-2 text-xs text-stone-400">
          <input type="checkbox" checked={bf.active} onChange={(e) => setBf({ ...bf, active: e.target.checked })} /> Active
        </label>
        <Btn full icon={Plus} onClick={saveBanner}>
          {bf.id ? "Update" : "Create"} banner
        </Btn>
      </div>

      {data.banners.length === 0 && <p className="text-[11px] text-stone-600 text-center py-2">Koi banner nahi bana abhi tak.</p>}
      {data.banners.map((b) => {
        const status = statusOf(b);
        return (
          <div key={b.id} className="rounded-xl p-3 flex items-center justify-between" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <div className="flex items-center gap-2.5">
              <Megaphone size={14} color={GOLD} aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-stone-100">{b.title}</p>
                <p className="text-[10px]" style={{ color: status.color }}>
                  {status.label} · priority {b.priority}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => editBanner(b)} className="text-[11px] text-stone-400 underline">
                Edit
              </button>
              <button onClick={() => removeBanner(b.id)} aria-label={`Delete ${b.title}`}>
                <Trash2 size={14} color={RED} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
