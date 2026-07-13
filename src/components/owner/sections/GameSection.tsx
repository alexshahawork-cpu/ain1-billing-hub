import { useState } from "react";
import { Gamepad2, Trash2 } from "lucide-react";
import { CARD, BORDER, GOLD, INPUT_BG, RED } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import type { GamePrize, PrizeType, ShopData } from "../../../types";

interface GameSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

interface GameForm {
  id: string | null;
  label: string;
  weight: number;
  rare: boolean;
  type: PrizeType;
  value: number;
  appliesTo: string;
  icon: string;
  color: string;
}

const EMPTY: GameForm = { id: null, label: "", weight: 10, rare: false, type: "discount", value: 10, appliesTo: "", icon: "", color: "" };

export default function GameSection({ data, update }: GameSectionProps) {
  const [gf, setGf] = useState<GameForm>(EMPTY);

  const saveGame = () => {
    if (!gf.label) return;
    const newG: GamePrize = { ...gf, id: gf.id || "g" + Date.now(), weight: Number(gf.weight), value: Number(gf.value) };
    update({ gamePrizes: gf.id ? data.gamePrizes.map((p) => (p.id === gf.id ? newG : p)) : [...data.gamePrizes, newG] });
    setGf(EMPTY);
  };

  const editPrize = (p: GamePrize) => setGf({ ...p, icon: p.icon || "", color: p.color || "" });

  const removePrize = (id: string) => update({ gamePrizes: data.gamePrizes.filter((x) => x.id !== id) });

  return (
    <>
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">{gf.id ? "Edit spin-wheel prize" : "Add spin-wheel prize"}</p>
        <Field placeholder="Label shown to customer e.g. 20% off Leg Piece" value={gf.label} onChange={(e) => setGf({ ...gf, label: e.target.value })} />
        <div className="flex gap-2">
          <select
            value={gf.type}
            onChange={(e) => setGf({ ...gf, type: e.target.value as PrizeType })}
            className="flex-1 px-3 py-2.5 rounded-lg text-sm"
            style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
          >
            <option value="discount">% discount on category</option>
            <option value="flat">Flat ₹ off</option>
            <option value="freeKg">Free kg chicken</option>
            <option value="none">No win</option>
          </select>
          <Field placeholder="Value" type="number" value={gf.value} onChange={(e) => setGf({ ...gf, value: Number(e.target.value) })} />
        </div>
        <Field placeholder="Applies to category (leg/boneless/curry... blank=any)" value={gf.appliesTo} onChange={(e) => setGf({ ...gf, appliesTo: e.target.value })} />
        <div className="flex gap-2">
          <Field label="Weight (higher = more common)" type="number" value={gf.weight} onChange={(e) => setGf({ ...gf, weight: Number(e.target.value) })} />
          <Field label="Emoji icon (optional)" placeholder="🎁" value={gf.icon} onChange={(e) => setGf({ ...gf, icon: e.target.value })} />
        </div>
        <label className="flex items-center gap-2 text-[11px] text-stone-400">
          <input
            type="color"
            value={gf.color || "#D4AF37"}
            onChange={(e) => setGf({ ...gf, color: e.target.value })}
            className="w-8 h-8 rounded-md cursor-pointer border-0 bg-transparent"
            aria-label="Wheel segment colour"
          />
          Wheel segment colour (optional — leave default for alternating gold/red)
        </label>
        <label className="flex items-center gap-2 text-xs text-stone-400">
          <input type="checkbox" checked={gf.rare} onChange={(e) => setGf({ ...gf, rare: e.target.checked })} /> Mark as rare (approx 1-in-100 spins overall)
        </label>
        <Btn full icon={Gamepad2} onClick={saveGame}>
          {gf.id ? "Update" : "Add"} prize
        </Btn>
      </div>
      {data.gamePrizes.map((p) => (
        <div key={p.id} className="rounded-xl p-3 flex justify-between items-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div>
            <p className="text-sm font-semibold text-stone-100">
              {p.icon && <span aria-hidden="true">{p.icon} </span>}
              {p.label} {p.rare && <span className="text-[10px]" style={{ color: GOLD }}>★rare</span>}
            </p>
            <p className="text-xs text-stone-500">weight {p.weight}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => editPrize(p)} className="text-[11px] text-stone-400 underline">
              Edit
            </button>
            <button onClick={() => removePrize(p.id)} aria-label={`Delete ${p.label}`}>
              <Trash2 size={14} color={RED} />
            </button>
          </div>
        </div>
      ))}
      <p className="text-[11px] text-stone-500">Total spins so far: {data.spinCount}</p>
    </>
  );
}
