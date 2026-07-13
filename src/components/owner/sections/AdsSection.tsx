import { useState } from "react";
import { Megaphone, Trash2 } from "lucide-react";
import { CARD, BORDER, RED, INPUT_BG } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import PhotoManager from "../PhotoManager";
import type { Advertisement, ShopData } from "../../../types";

interface AdsSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

const EMPTY: Omit<Advertisement, "id"> & { id: string | null } = { id: null, name: "", area: "", desc: "", phone: "", imgUrl: "", photos: [], infoText: "" };

export default function AdsSection({ data, update }: AdsSectionProps) {
  const [af, setAf] = useState(EMPTY);

  const saveAd = () => {
    if (!af.name) return;
    const newA: Advertisement = { ...af, id: af.id || "a" + Date.now() };
    update({ ads: af.id ? data.ads.map((a) => (a.id === af.id ? newA : a)) : [...data.ads, newA] });
    setAf(EMPTY);
  };

  const editAd = (a: Advertisement) => setAf({ ...a, photos: a.photos || [] });

  const removeAd = (id: string) => update({ ads: data.ads.filter((x) => x.id !== id) });

  return (
    <>
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">{af.id ? "Edit advertisement" : "Add advertisement"}</p>
        <Field placeholder="Business name" value={af.name} onChange={(e) => setAf({ ...af, name: e.target.value })} />
        <Field placeholder="Area" value={af.area} onChange={(e) => setAf({ ...af, area: e.target.value })} />
        <Field placeholder="Description" value={af.desc} onChange={(e) => setAf({ ...af, desc: e.target.value })} />
        <Field placeholder="Phone" value={af.phone} onChange={(e) => setAf({ ...af, phone: e.target.value })} />
        <PhotoManager label="Photo gallery (first photo becomes the thumbnail; tap to see all + info)" photos={af.photos} onChange={(photos) => setAf({ ...af, photos })} />
        <label htmlFor="ad-info" className="text-[11px] text-stone-500 block">
          Full details (shown in the popup — menu highlights, offers, timings...)
        </label>
        <textarea
          id="ad-info"
          value={af.infoText}
          onChange={(e) => setAf({ ...af, infoText: e.target.value })}
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <Btn full kind="red" icon={Megaphone} onClick={saveAd}>
          {af.id ? "Update" : "Add"} ad
        </Btn>
      </div>
      {data.ads.map((a) => (
        <div key={a.id} className="rounded-xl p-3 flex justify-between items-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div>
            <p className="text-sm font-semibold text-stone-100">{a.name}</p>
            <p className="text-xs text-stone-500">{a.area}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => editAd(a)} className="text-[11px] text-stone-400 underline">
              Edit
            </button>
            <button onClick={() => removeAd(a.id)} aria-label={`Delete ${a.name}`}>
              <Trash2 size={14} color={RED} />
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
