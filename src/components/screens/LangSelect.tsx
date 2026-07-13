import { Globe, ArrowRight } from "lucide-react";
import { BG, CARD, BORDER, GOLD } from "../../constants/theme";
import { LANGS } from "../../constants/i18n";
import type { LangCode } from "../../types";

interface LangSelectProps {
  onPick: (lang: LangCode) => void;
}

export default function LangSelect({ onPick }: LangSelectProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-8"
      style={{ background: `radial-gradient(circle at 50% 20%, #1a1214, ${BG} 70%)` }}
    >
      <Globe size={30} color={GOLD} className="mb-4" aria-hidden="true" />
      <h2 className="text-xl font-bold text-stone-100 mb-1">Choose your language</h2>
      <p className="text-xs text-stone-500 mb-6">भाषा चुनें · भाषा निवडा</p>
      <div className="w-full max-w-xs space-y-3">
        {Object.values(LANGS).map((l) => (
          <button
            key={l.code}
            onClick={() => onPick(l.code)}
            className="w-full py-4 rounded-2xl font-semibold text-base flex items-center justify-between px-5"
            style={{ background: CARD, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
          >
            {l.label} <ArrowRight size={16} color={GOLD} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
