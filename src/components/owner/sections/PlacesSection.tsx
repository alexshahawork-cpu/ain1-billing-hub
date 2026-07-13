import { useState } from "react";
import { Landmark, Trash2 } from "lucide-react";
import { CARD, BORDER, RED, INPUT_BG } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import PhotoManager from "../PhotoManager";
import type { Place, ShopData } from "../../../types";

interface PlacesSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

const EMPTY: Omit<Place, "id"> & { id: string | null } = {
  id: null,
  name: "",
  area: "",
  desc: "",
  historicalNote: "",
  imgUrl: "",
  photos: [],
  infoText: "",
  sponsored: false,
  phone: "",
};

export default function PlacesSection({ data, update }: PlacesSectionProps) {
  const [plf, setPlf] = useState(EMPTY);

  const savePlace = () => {
    if (!plf.name) return;
    const newPl: Place = { ...plf, id: plf.id || "pl" + Date.now() };
    update({ places: plf.id ? data.places.map((p) => (p.id === plf.id ? newPl : p)) : [...data.places, newPl] });
    setPlf(EMPTY);
  };

  const editPlace = (p: Place) => setPlf({ ...p, photos: p.photos || [] });

  const removePlace = (id: string) => update({ places: data.places.filter((x) => x.id !== id) });

  return (
    <>
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">{plf.id ? "Edit place" : "Add Sindhudurg place"}</p>
        <Field placeholder="Place name" value={plf.name} onChange={(e) => setPlf({ ...plf, name: e.target.value })} />
        <Field placeholder="Area" value={plf.area} onChange={(e) => setPlf({ ...plf, area: e.target.value })} />
        <Field placeholder="Short description" value={plf.desc} onChange={(e) => setPlf({ ...plf, desc: e.target.value })} />
        <Field placeholder="Historical note" value={plf.historicalNote} onChange={(e) => setPlf({ ...plf, historicalNote: e.target.value })} />
        <PhotoManager label="Photo gallery (first photo becomes the thumbnail; tap to see all + info)" photos={plf.photos} onChange={(photos) => setPlf({ ...plf, photos })} />
        <label htmlFor="place-info" className="text-[11px] text-stone-500 block">
          Full details (shown in the popup — how to reach, best time to visit, tips...)
        </label>
        <textarea
          id="place-info"
          value={plf.infoText}
          onChange={(e) => setPlf({ ...plf, infoText: e.target.value })}
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <Field placeholder="Contact phone (if sponsored)" value={plf.phone} onChange={(e) => setPlf({ ...plf, phone: e.target.value })} />
        <label className="flex items-center gap-2 text-xs text-stone-400">
          <input type="checkbox" checked={plf.sponsored} onChange={(e) => setPlf({ ...plf, sponsored: e.target.checked })} /> Sponsored listing (paid ad)
        </label>
        <Btn full icon={Landmark} onClick={savePlace}>
          {plf.id ? "Update" : "Add"} place
        </Btn>
      </div>
      {data.places.map((pl) => (
        <div key={pl.id} className="rounded-xl p-3 flex justify-between items-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div>
            <p className="text-sm font-semibold text-stone-100">{pl.name}</p>
            <p className="text-xs text-stone-500">{pl.area}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => editPlace(pl)} className="text-[11px] text-stone-400 underline">
              Edit
            </button>
            <button onClick={() => removePlace(pl.id)} aria-label={`Delete ${pl.name}`}>
              <Trash2 size={14} color={RED} />
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
