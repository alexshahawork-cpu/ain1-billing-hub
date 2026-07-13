import { useEffect, useState } from "react";
import {
  LayoutDashboard, Package, Megaphone, MapPin, Building2, Newspaper, Gamepad2,
  MessageSquare, CheckCircle2, CircleDashed, ArrowRight, Sparkles,
} from "lucide-react";
import { CARD, BORDER, GOLD } from "../../../constants/theme";
import { isSupabaseConfigured } from "../../../lib/supabaseClient";
import { useCountUp } from "../../../hooks/useCountUp";
import type { BusinessDirectoryData, CustomerNote, NewsData, OwnerSection, ShopData } from "../../../types";

interface DashboardSectionProps {
  data: ShopData;
  businessDirectory: BusinessDirectoryData;
  news: NewsData;
  notes: CustomerNote[];
  goTo: (section: OwnerSection) => void;
}

function StatCard({ icon: Icon, label, value, onClick }: { icon: typeof Package; label: string; value: number | string; onClick: () => void }) {
  const numericValue = typeof value === "number" ? value : null;
  const animated = useCountUp(numericValue ?? 0);
  return (
    <button
      onClick={onClick}
      className="text-left rounded-2xl p-3.5 flex flex-col gap-1.5 transition-transform active:scale-95"
      style={{ background: CARD, border: `1px solid ${BORDER}` }}
    >
      <Icon size={16} color={GOLD} aria-hidden="true" />
      <span className="text-xl font-bold text-stone-100 tabular-nums">{numericValue !== null ? animated : value}</span>
      <span className="text-[11px] text-stone-500">{label}</span>
    </button>
  );
}

export default function DashboardSection({ data, businessDirectory, news, notes, goTo }: DashboardSectionProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const activeAds = data.ads.length;
  const activeBusinesses = businessDirectory.businesses.filter((b) => b.active).length;
  const publishedNews = news.articles.filter((a) => a.published).length;
  const totalPrizes = data.gamePrizes.length;

  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-1" style={{ background: "linear-gradient(135deg,#241a12,#0F0D10)", border: `1px solid ${BORDER}` }}>
        <p className="text-xs uppercase tracking-wide flex items-center gap-1.5" style={{ color: GOLD }}>
          <LayoutDashboard size={13} aria-hidden="true" /> Owner Dashboard
        </p>
        <p className="text-lg font-bold text-stone-100">
          {greeting}, {data.shopInfo.name.split(" ")[0]}
        </p>
        <p className="text-[11px] text-stone-500">
          {now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })} ·{" "}
          {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>

      <div className="rounded-2xl p-4 space-y-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">System status</p>
        <div className="flex items-center gap-2 text-xs">
          {isSupabaseConfigured ? <CheckCircle2 size={13} color="#4ade80" aria-hidden="true" /> : <CircleDashed size={13} color="#8a8378" aria-hidden="true" />}
          <span className="text-stone-300">Database: {isSupabaseConfigured ? "Connected (Supabase)" : "Local mode only"}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <CircleDashed size={13} color="#8a8378" aria-hidden="true" />
          <span className="text-stone-300">AI: server-configured via ANTHROPIC_API_KEY (see Shop tab for details)</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <CheckCircle2 size={13} color="#4ade80" aria-hidden="true" />
          <span className="text-stone-300">Storage: {isSupabaseConfigured ? "Synced across devices" : "This device only"}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <StatCard icon={Package} label="Products" value={data.products.length} onClick={() => goTo("products")} />
        <StatCard icon={Megaphone} label="Advertisements" value={activeAds} onClick={() => goTo("ads")} />
        <StatCard icon={MapPin} label="Tourism places" value={data.places.length} onClick={() => goTo("places")} />
        <StatCard icon={Building2} label="Directory businesses" value={activeBusinesses} onClick={() => goTo("directory")} />
        <StatCard icon={Newspaper} label="Published news" value={publishedNews} onClick={() => goTo("news")} />
        <StatCard icon={Gamepad2} label="Spin prizes" value={totalPrizes} onClick={() => goTo("game")} />
        <StatCard icon={MessageSquare} label="Customer notes" value={notes.length} onClick={() => goTo("notes")} />
        <StatCard icon={Sparkles} label="Total spins played" value={data.spinCount} onClick={() => goTo("game")} />
      </div>

      <div className="rounded-2xl p-4 space-y-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">Quick actions</p>
        {[
          { label: "Add a new product", section: "products" as OwnerSection },
          { label: "Publish a news article", section: "news" as OwnerSection },
          { label: "Add a business listing", section: "directory" as OwnerSection },
          { label: "Customize theme & background", section: "appearance" as OwnerSection },
        ].map((a) => (
          <button key={a.section} onClick={() => goTo(a.section)} className="w-full flex items-center justify-between text-xs text-stone-300 py-1.5">
            {a.label}
            <ArrowRight size={12} color={GOLD} aria-hidden="true" />
          </button>
        ))}
      </div>

      <p className="text-[10px] text-center text-stone-600">
        Build v{__APP_VERSION__} · deployed {new Date(__BUILD_TIME__).toLocaleString()}
        <br />
        If this doesn't match your latest push, the deploy hasn't finished yet — check Vercel's deployment log.
      </p>
    </div>
  );
}
