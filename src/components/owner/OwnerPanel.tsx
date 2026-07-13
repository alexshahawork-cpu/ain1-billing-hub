import { useState } from "react";
import { ShieldCheck, LogOut, Terminal } from "lucide-react";
import OwnerVipBackground from "./OwnerVipBackground";
import ShopSection from "./sections/ShopSection";
import ProductsSection from "./sections/ProductsSection";
import TradeSection from "./sections/TradeSection";
import AdsSection from "./sections/AdsSection";
import PlacesSection from "./sections/PlacesSection";
import GameSection from "./sections/GameSection";
import NotesSection from "./sections/NotesSection";
import AppearanceSection from "./sections/AppearanceSection";
import WelcomeSection from "./sections/WelcomeSection";
import MusicSection from "./sections/MusicSection";
import DirectorySection from "./sections/DirectorySection";
import NewsSection from "./sections/NewsSection";
import RewardsSection from "./sections/RewardsSection";
import DashboardSection from "./sections/DashboardSection";
import AiSettingsSection from "./sections/AiSettingsSection";
import BannerSection from "./sections/BannerSection";
import ActivityLogSection from "./sections/ActivityLogSection";
import StaffSection from "./sections/StaffSection";
import MediaLibrarySection from "./sections/MediaLibrarySection";
import AnalyticsSection from "./sections/AnalyticsSection";
import VersionHistorySection from "./sections/VersionHistorySection";
import { useToast } from "../ToastProvider";
import { isSupabaseConfigured } from "../../lib/supabaseClient";
import { signOutOwner } from "../../services/authService";
import type { BusinessDirectoryData, CustomerNote, LangStrings, NewsData, OwnerSection, ShopData } from "../../types";

interface OwnerPanelProps {
  t: LangStrings;
  data: ShopData;
  setData: (updater: ShopData | ((prev: ShopData) => ShopData)) => void;
  notes: CustomerNote[];
  setIsOwner: (isOwner: boolean) => void;
  businessDirectory: BusinessDirectoryData;
  setBusinessDirectory: (updater: BusinessDirectoryData | ((prev: BusinessDirectoryData) => BusinessDirectoryData)) => void;
  news: NewsData;
  setNews: (updater: NewsData | ((prev: NewsData) => NewsData)) => void;
}

const SECTIONS: OwnerSection[] = [
  "dashboard", "shop", "products", "trade", "ads", "places", "directory", "news", "game",
  "rewards", "ai", "banners", "media", "activity", "history", "staff", "analytics", "appearance", "welcome", "music", "notes",
];

// Owner Panel intentionally uses its own cyan/violet "control room" palette,
// independent of the customer-facing gold/red theme (which the owner can
// recolour freely from Appearance without ever touching this).
const VIP_CYAN = "#00E5FF";
const VIP_VIOLET = "#7C3AED";
const VIP_CARD = "rgba(13,16,24,0.72)";
const VIP_BORDER = "rgba(0,229,255,0.18)";

export default function OwnerPanel({ t, data, setData, notes, setIsOwner, businessDirectory, setBusinessDirectory, news, setNews }: OwnerPanelProps) {
  const [section, setSection] = useState<OwnerSection>("dashboard");
  const { showToast } = useToast();

  const update = (patch: Partial<ShopData>) => {
    setData((d) => ({ ...d, ...patch }));
    showToast("Saved");
  };
  const updateDirectory = (patch: Partial<BusinessDirectoryData>) => {
    setBusinessDirectory((d) => ({ ...d, ...patch }));
    showToast("Saved");
  };
  const updateNews = (patch: Partial<NewsData>) => {
    setNews((d) => ({ ...d, ...patch }));
    showToast("Saved");
  };

  return (
    <div className="px-4 pt-4 pb-24 space-y-4 min-h-screen" style={{ fontFamily: "'JetBrains Mono', 'Courier New', monospace" }}>
      <OwnerVipBackground />

      <div
        className="flex items-center justify-between rounded-2xl px-4 py-3"
        style={{ background: VIP_CARD, border: `1px solid ${VIP_BORDER}`, backdropFilter: "blur(10px)" }}
      >
        <div className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(0,229,255,0.12)" }}>
            <Terminal size={15} color={VIP_CYAN} aria-hidden="true" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full animate-pulse" style={{ background: "#4ade80" }} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-wide" style={{ color: "#e8f9ff" }}>
              {t.ownerPanel.toUpperCase()}
            </h2>
            <p className="text-[9px] uppercase tracking-[0.2em]" style={{ color: VIP_CYAN }}>
              Control Center · {isSupabaseConfigured ? "Live" : "Local"}
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            if (isSupabaseConfigured) signOutOwner();
            setIsOwner(false);
          }}
          className="flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-lg"
          style={{ color: "#f2a5a5", border: `1px solid rgba(244,63,94,0.25)` }}
        >
          <LogOut size={11} aria-hidden="true" /> Logout
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Owner panel sections">
        {SECTIONS.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={section === s}
            onClick={() => setSection(s)}
            className="px-3 py-1.5 rounded-full text-[11px] font-medium capitalize transition-colors"
            style={{
              background: section === s ? "rgba(0,229,255,0.14)" : "rgba(255,255,255,0.03)",
              color: section === s ? VIP_CYAN : "#8a93a6",
              border: `1px solid ${section === s ? "rgba(0,229,255,0.4)" : VIP_BORDER}`,
              boxShadow: section === s ? `0 0 12px ${VIP_CYAN}33` : "none",
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="ain1-vip-panel">
        {section === "dashboard" && <DashboardSection data={data} businessDirectory={businessDirectory} news={news} notes={notes} goTo={setSection} />}
        {section === "shop" && <ShopSection data={data} update={update} />}
        {section === "products" && <ProductsSection t={t} data={data} update={update} />}
        {section === "trade" && <TradeSection data={data} update={update} />}
        {section === "ads" && <AdsSection data={data} update={update} />}
        {section === "places" && <PlacesSection data={data} update={update} />}
        {section === "directory" && <DirectorySection data={businessDirectory} update={updateDirectory} />}
        {section === "news" && <NewsSection data={news} update={updateNews} />}
        {section === "game" && <GameSection data={data} update={update} />}
        {section === "rewards" && <RewardsSection data={data} update={update} />}
        {section === "ai" && <AiSettingsSection data={data} update={update} />}
        {section === "banners" && <BannerSection data={data} update={update} />}
        {section === "media" && <MediaLibrarySection data={data} businessDirectory={businessDirectory} news={news} />}
        {section === "activity" && <ActivityLogSection />}
        {section === "history" && <VersionHistorySection setData={setData} />}
        {section === "staff" && <StaffSection />}
        {section === "analytics" && <AnalyticsSection data={data} update={update} />}
        {section === "appearance" && <AppearanceSection data={data} update={update} />}
        {section === "welcome" && <WelcomeSection data={data} update={update} />}
        {section === "music" && <MusicSection data={data} update={update} />}
        {section === "notes" && <NotesSection notes={notes} />}
      </div>

      <p className="text-[9px] text-center uppercase tracking-[0.25em]" style={{ color: "rgba(0,229,255,0.35)" }}>
        <ShieldCheck size={10} className="inline mb-0.5 mr-1" aria-hidden="true" />
        AIN1 ChickenX · Owner Access Only
      </p>

      <style>{`
        .ain1-vip-panel :is(input, select, textarea) { font-family: 'Inter', system-ui, sans-serif; }
      `}</style>
    </div>
  );
}
