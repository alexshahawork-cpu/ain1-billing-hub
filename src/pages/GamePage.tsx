import { useState } from "react";
import { Check, PartyPopper, Ticket } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../constants/theme";
import { Btn } from "../components/ui";
import type { GamePrize, LangStrings, ShopData } from "../types";

interface GamePageProps {
  t: LangStrings;
  data: ShopData;
  spin: () => Promise<GamePrize>;
  coupons: GamePrize[];
}

export default function GamePage({ t, data, spin, coupons }: GamePageProps) {
  const [spinning, setSpinning] = useState(false);
  const [rot, setRot] = useState(0);
  const [won, setWon] = useState<GamePrize | null>(null);
  const prizes = data.gamePrizes;
  const seg = prizes.length > 0 ? 360 / prizes.length : 0;

  const doSpin = async () => {
    if (spinning || prizes.length === 0) return;
    setSpinning(true);
    setWon(null);
    const prize = await spin();
    const idx = prizes.findIndex((p) => p.id === prize.id);
    const target = 360 * 5 + idx * seg;
    setRot((r) => r + target);
    setTimeout(() => {
      setSpinning(false);
      setWon(prize);
    }, 3000);
  };

  return (
    <div className="px-4 pt-4 pb-24 space-y-5 flex flex-col items-center">
      <div className="w-full rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-sm font-bold text-stone-100">{t.gameTitle}</p>
        <p className="text-xs text-stone-500 mt-1">{t.gameSub}</p>
      </div>
      <div className="relative w-60 h-60 mt-2" role="img" aria-label="Spin the wheel game">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            transition: "transform 3s cubic-bezier(0.2,0.8,0.2,1)",
            transform: `rotate(${rot}deg)`,
            background: `conic-gradient(${prizes.map((p, i) => `${p.color || (i % 2 === 0 ? GOLD : RED)} ${i * seg}deg ${(i + 1) * seg}deg`).join(",")})`,
            border: "3px solid #2b2620",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-[10px] font-bold text-center"
            style={{ background: "#0A0A0C", color: "#F2EDE4", border: `2px solid ${GOLD}` }}
          >
            SPIN
          </div>
        </div>
        <div
          className="absolute -top-1 left-1/2 -translate-x-1/2 w-0 h-0"
          style={{ borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderTop: `14px solid ${GOLD}` }}
          aria-hidden="true"
        />
      </div>
      <Btn onClick={doSpin} disabled={spinning}>
        {spinning ? t.spinning : t.spinBtn}
      </Btn>
      {won && (
        <p className="text-sm text-stone-200 flex items-center gap-1.5 text-center" role="status">
          {won.icon ? <span aria-hidden="true">{won.icon}</span> : won.type !== "none" ? <PartyPopper size={15} color="#4ade80" aria-hidden="true" /> : <Check size={14} color="#a8a29e" aria-hidden="true" />} {won.label}
        </p>
      )}
      {coupons.length > 0 && (
        <div className="w-full space-y-1.5">
          <p className="text-xs text-stone-500">{t.yourTokens}</p>
          {coupons.map((c, i) => (
            <div key={i} className="rounded-xl px-3 py-2 text-xs flex items-center gap-2" style={{ background: CARD, border: `1px dashed ${GOLD}`, color: "#F2EDE4" }}>
              {c.icon ? <span aria-hidden="true">{c.icon}</span> : <Ticket size={13} color={GOLD} aria-hidden="true" />} {c.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
