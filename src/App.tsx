import { useEffect, useState } from "react";
import { LANGS } from "./constants/i18n";
import { Splash, LangSelect, WelcomeScreen } from "./components/screens";
import Header from "./components/layout/Header";
import LoginModal from "./components/LoginModal";
import OwnerPanel from "./components/owner/OwnerPanel";
import ThemeInjector from "./components/ThemeInjector";
import Background3D from "./components/Background3D";
import AnalyticsInjector from "./components/AnalyticsInjector";
import MusicPlayer from "./components/MusicPlayer";
import UpdatePrompt from "./components/UpdatePrompt";
import { ShopPage, WholesalePage, AdsPage, PlacesPage, AiRecipePage, GamePage, MePage, BusinessDirectoryPage, NewsPage, CommunityChatPage } from "./pages";
import { useShopData } from "./hooks/useShopData";
import { useNotes } from "./hooks/useNotes";
import { useBusinessDirectory } from "./hooks/useBusinessDirectory";
import { useNews } from "./hooks/useNews";
import { useRewardPoints } from "./hooks/useRewardPoints";
import { useCustomerAuth } from "./hooks/useCustomerAuth";
import { loadNotes } from "./utils/storage";
import { logSpin } from "./services/shopDataService";
import { getOwnerSession } from "./services/authService";
import { isSupabaseConfigured } from "./lib/supabaseClient";
import type { AppPhase, GamePrize, LangCode, TabId } from "./types";

const VALID_TABS: TabId[] = ["shop", "wholesale", "ads", "places", "directory", "news", "chat", "ai", "game", "me", "owner"];

/** Reads ?tab= from the URL so PWA manifest shortcuts (e.g. "Spin & Win") land on the right screen. */
function getInitialTab(): TabId {
  if (typeof window === "undefined") return "shop";
  const requested = new URLSearchParams(window.location.search).get("tab");
  return (VALID_TABS as string[]).includes(requested || "") ? (requested as TabId) : "shop";
}

export default function App() {
  const [phase, setPhase] = useState<AppPhase>("splash");
  const [lang, setLang] = useState<LangCode>("en");
  const { data, setData } = useShopData();
  const { notes, setNotesState, addNote } = useNotes();
  const businessDirectory = useBusinessDirectory();
  const news = useNews();
  const customerAuth = useCustomerAuth();
  const [tab, setTab] = useState<TabId>(getInitialTab);
  const [isOwner, setIsOwner] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [coupons, setCoupons] = useState<GamePrize[]>([]);
  const t = LANGS[lang];
  const rewardPoints = useRewardPoints(data.rewardRules, customerAuth.userId);

  useEffect(() => {
    setNotesState(loadNotes());
    const timer = setTimeout(() => setPhase("lang"), 2000);
    // If Supabase is configured and the owner already has a valid session
    // (e.g. reopened the PWA), restore Owner Panel access without a re-login.
    if (isSupabaseConfigured) {
      getOwnerSession().then((isValidOwner) => {
        if (isValidOwner) setIsOwner(true);
      });
    }
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doSpin = async (): Promise<GamePrize> => {
    const nextCount = (data.spinCount || 0) + 1;
    const rarePrize = data.gamePrizes.find((p) => p.rare);
    let chosen: GamePrize;

    if (rarePrize && nextCount % 100 === 0) {
      chosen = rarePrize;
    } else {
      const pool = data.gamePrizes.filter((p) => !p.rare);
      const total = pool.reduce((s, p) => s + p.weight, 0);
      let r = Math.random() * total;
      chosen = pool[0];
      for (const p of pool) {
        if (r < p.weight) {
          chosen = p;
          break;
        }
        r -= p.weight;
      }
    }

    setData((prev) => ({ ...prev, spinCount: nextCount }));
    if (chosen.type !== "none") setCoupons((c) => [...c, chosen]);
    logSpin(chosen.id, chosen.label);
    rewardPoints.earn(10, "spin_wheel");
    return chosen;
  };

  // ThemeInjector + Background3D run behind every phase (splash included) so the
  // owner's chosen colours/3D background feel consistent from the very first frame.
  const chrome = (
    <>
      <ThemeInjector theme={data.theme} />
      <Background3D theme={data.theme} />
      <AnalyticsInjector settings={data.analyticsSettings} />
    </>
  );

  if (phase === "splash") {
    return (
      <>
        {chrome}
        <Splash />
      </>
    );
  }
  if (phase === "lang") {
    return (
      <>
        {chrome}
        <LangSelect onPick={(l) => { setLang(l); setPhase("welcome"); }} />
      </>
    );
  }
  if (phase === "welcome") {
    return (
      <>
        {chrome}
        <WelcomeScreen t={t} shopInfo={data.shopInfo} welcome={data.welcome} onContinue={() => setPhase("app")} />
      </>
    );
  }

  return (
    <div className="min-h-screen" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      {chrome}
      <Header t={t} tab={tab} setTab={setTab} isOwner={isOwner} setShowLogin={setShowLogin} lang={lang} setLang={setLang} shopInfo={data.shopInfo} />

      <main key={tab} className="animate-[ain1TabIn_0.28s_ease]">
        {tab === "shop" && <ShopPage t={t} data={data} />}
        {tab === "wholesale" && <WholesalePage t={t} data={data} />}
        {tab === "ads" && <AdsPage data={data} />}
        {tab === "places" && <PlacesPage t={t} data={data} />}
        {tab === "directory" && <BusinessDirectoryPage data={businessDirectory.data} />}
        {tab === "news" && <NewsPage data={news.data} />}
        {tab === "chat" && <CommunityChatPage />}
        {tab === "ai" && <AiRecipePage t={t} aiSettings={data.aiSettings} />}
        {tab === "game" && <GamePage t={t} data={data} spin={doSpin} coupons={coupons} />}
        {tab === "me" && (
          <MePage
            t={t}
            addNote={addNote}
            rewardRules={data.rewardRules}
            rewardBalance={rewardPoints.balance}
            redeemPoints={rewardPoints.redeem}
            isSynced={rewardPoints.isSynced}
            userId={customerAuth.userId}
            userEmail={customerAuth.email}
          />
        )}
        {tab === "owner" && isOwner && (
          <OwnerPanel
            t={t}
            data={data}
            setData={setData}
            notes={notes}
            setIsOwner={setIsOwner}
            businessDirectory={businessDirectory.data}
            setBusinessDirectory={businessDirectory.setData}
            news={news.data}
            setNews={news.setData}
          />
        )}
      </main>

      <MusicPlayer music={data.music} />
      <UpdatePrompt />

      {showLogin && (
        <LoginModal
          t={t}
          data={data}
          onClose={() => setShowLogin(false)}
          onSuccess={() => {
            setIsOwner(true);
            setShowLogin(false);
            setTab("owner");
          }}
        />
      )}
      <style>{`.no-scrollbar::-webkit-scrollbar{display:none}`}</style>
    </div>
  );
}
