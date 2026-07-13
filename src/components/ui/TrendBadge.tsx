import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { RED } from "../../constants/theme";
import type { LangStrings, Trend } from "../../types";

interface TrendBadgeProps {
  trend: Trend;
  t: LangStrings;
}

export default function TrendBadge({ trend, t }: TrendBadgeProps) {
  if (trend === "up") {
    return (
      <span className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: "#4ade80" }}>
        <TrendingUp size={12} aria-hidden="true" /> {t.ratesRising}
      </span>
    );
  }
  if (trend === "down") {
    return (
      <span className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: RED }}>
        <TrendingDown size={12} aria-hidden="true" /> {t.ratesFalling}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-[11px] font-semibold text-stone-400">
      <Minus size={12} aria-hidden="true" /> {t.steady}
    </span>
  );
}
