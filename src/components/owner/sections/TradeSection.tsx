import { useState } from "react";
import { Plus, Trash2, Ban, CheckCircle2 } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import { useAutoSave } from "../../../hooks/useAutoSave";
import AutoSaveStatus from "../AutoSaveStatus";
import type { ShopData, TradeAccessCode } from "../../../types";

interface TradeSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

function generateCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export default function TradeSection({ data, update }: TradeSectionProps) {
  const [tradePin, setTradePin] = useState(data.shopInfo.tradePin);
  const [label, setLabel] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const saveState = useAutoSave(tradePin, (value) => update({ shopInfo: { ...data.shopInfo, tradePin: value } }));

  const addCode = () => {
    const newCode: TradeAccessCode = {
      id: "tc" + Date.now(),
      code: generateCode(),
      label: label.trim() || "Unnamed retailer",
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      active: true,
      createdAt: Date.now(),
    };
    update({ tradeAccessCodes: [newCode, ...data.tradeAccessCodes] });
    setLabel("");
    setExpiresAt("");
  };

  const toggleActive = (id: string) =>
    update({ tradeAccessCodes: data.tradeAccessCodes.map((c) => (c.id === id ? { ...c, active: !c.active } : c)) });

  const removeCode = (id: string) => update({ tradeAccessCodes: data.tradeAccessCodes.filter((c) => c.id !== id) });

  const isExpired = (c: TradeAccessCode) => c.expiresAt !== null && new Date(c.expiresAt).getTime() < Date.now();

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">Master Trade PIN (shared, never expires)</p>
        <p className="text-[11px] text-stone-500">
          Simple shared PIN — quick to share verbally, but the same code for everyone. Use retailer-specific codes
          below if you want per-retailer control (expiry, disable individually, access log).
        </p>
        <Field label="Trade PIN" value={tradePin} onChange={(e) => setTradePin(e.target.value)} />
        <AutoSaveStatus state={saveState} />
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">Retailer access codes</p>
        <p className="text-[11px] text-stone-500">
          Generate a unique code per retailer/hotel. You can disable or delete any single code without affecting
          others, and set an optional expiry date.
        </p>
        <Field label="Retailer / business name" placeholder="e.g. Sagar Kinara Hotel" value={label} onChange={(e) => setLabel(e.target.value)} />
        <Field label="Expiry date (optional)" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
        <Btn full icon={Plus} onClick={addCode}>
          Generate new code
        </Btn>

        {data.tradeAccessCodes.length === 0 && <p className="text-[11px] text-stone-600 text-center py-2">Koi retailer code nahi bana abhi tak.</p>}
        {data.tradeAccessCodes.map((c) => {
          const expired = isExpired(c);
          const status = !c.active ? "Disabled" : expired ? "Expired" : "Active";
          const statusColor = !c.active || expired ? RED : "#4ade80";
          return (
            <div key={c.id} className="rounded-xl p-3 flex items-center justify-between" style={{ background: "#17151A", border: `1px solid ${BORDER}` }}>
              <div>
                <p className="text-sm font-semibold text-stone-100">{c.label}</p>
                <p className="text-xs font-mono tracking-wider" style={{ color: GOLD }}>
                  {c.code}
                </p>
                <p className="text-[10px] flex items-center gap-1" style={{ color: statusColor }}>
                  {c.active && !expired ? <CheckCircle2 size={10} aria-hidden="true" /> : <Ban size={10} aria-hidden="true" />} {status}
                  {c.expiresAt && ` · expires ${new Date(c.expiresAt).toLocaleDateString()}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => toggleActive(c.id)} className="text-[11px] text-stone-400 underline">
                  {c.active ? "Disable" : "Enable"}
                </button>
                <button onClick={() => removeCode(c.id)} aria-label={`Delete code for ${c.label}`}>
                  <Trash2 size={14} color={RED} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
