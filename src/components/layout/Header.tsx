import { ShoppingCart, Store, Megaphone, Compass, Sparkles, Gamepad2, User, Lock, Building2, Newspaper, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GOLD, RED, BORDER } from "../../constants/theme";
import { LANGS } from "../../constants/i18n";
import type { LangCode, LangStrings, ShopInfo, TabId } from "../../types";

interface HeaderProps {
  t: LangStrings;
  tab: TabId;
  setTab: (tab: TabId) => void;
  isOwner: boolean;
  setShowLogin: (show: boolean) => void;
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  shopInfo: ShopInfo;
}

interface TabDef {
  id: Exclude<TabId, "owner">;
  label: string;
  icon: LucideIcon;
}

export default function Header({ t, tab, setTab, isOwner, setShowLogin, lang, setLang, shopInfo }: HeaderProps) {
  const tabs: TabDef[] = [
    { id: "shop", label: t.navShop, icon: ShoppingCart },
    { id: "wholesale", label: t.navWholesale, icon: Store },
    { id: "ads", label: t.navAds, icon: Megaphone },
    { id: "places", label: t.navPlaces, icon: Compass },
    { id: "directory", label: t.navDirectory, icon: Building2 },
    { id: "news", label: t.navNews, icon: Newspaper },
    { id: "chat", label: t.navChat, icon: Users },
    { id: "ai", label: t.navAI, icon: Sparkles },
    { id: "game", label: t.navGame, icon: Gamepad2 },
    { id: "me", label: t.navMe, icon: User },
  ];

  return (
    <header
      className="sticky top-0 z-40"
      style={{ background: "rgba(10,10,12,0.92)", backdropFilter: "blur(8px)", borderBottom: `1px solid ${BORDER}` }}
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: GOLD }}>
            <span className="text-[10px] font-bold" style={{ color: "#1a1a1a" }}>
              {(shopInfo.logoText || "A1").slice(0, 2)}
            </span>
          </div>
          <span className="text-base font-bold tracking-wide" style={{ fontFamily: "Georgia, serif", color: "#F2EDE4" }}>
            {shopInfo.name?.split(" ")[0] || "AIN1"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="lang-select">
            {t.chooseLang}
          </label>
          <select
            id="lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value as LangCode)}
            className="text-xs px-2 py-1.5 rounded-lg"
            style={{ background: "#17151A", color: "#a8a29e", border: `1px solid ${BORDER}` }}
          >
            {Object.values(LANGS).map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => (isOwner ? setTab("owner") : setShowLogin(true))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
            style={{ background: isOwner ? GOLD : "transparent", color: isOwner ? "#1a1a1a" : GOLD, border: `1px solid ${GOLD}` }}
            aria-label={t.navOwner}
          >
            <Lock size={12} aria-hidden="true" /> {t.navOwner}
          </button>
        </div>
      </div>
      <nav className="flex overflow-x-auto gap-1 px-3 pb-3 no-scrollbar" aria-label="Main navigation">
        {tabs.map((tb) => {
          const Icon = tb.icon;
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              aria-current={active ? "page" : undefined}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap"
              style={{ background: active ? RED : "#17151A", color: active ? "#fff" : "#a8a29e", border: `1px solid ${active ? RED : "#2b2620"}` }}
            >
              <Icon size={13} aria-hidden="true" /> {tb.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
