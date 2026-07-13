import { ArrowRight } from "lucide-react";
import { BG, GOLD } from "../../constants/theme";
import { Btn } from "../ui";
import type { LangStrings, ShopInfo, WelcomeSettings } from "../../types";

interface WelcomeScreenProps {
  t: LangStrings;
  shopInfo: ShopInfo;
  welcome: WelcomeSettings;
  onContinue: () => void;
}

export default function WelcomeScreen({ t, shopInfo, welcome, onContinue }: WelcomeScreenProps) {
  const bgImage = welcome.bgImageUrl || shopInfo.bgImage;
  const logoImage = welcome.logoImageUrl;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-8 text-center overflow-hidden"
      style={{
        background: bgImage
          ? `linear-gradient(rgba(10,10,12,0.88),rgba(10,10,12,0.96)), url(${bgImage}) center/cover`
          : `radial-gradient(circle at 50% 10%, #1a1214, ${BG} 70%)`,
      }}
    >
      {welcome.bgVideoUrl && !bgImage && (
        <video
          className="absolute inset-0 w-full h-full object-cover opacity-30 -z-10"
          src={welcome.bgVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      )}

      {logoImage ? (
        <div className="w-20 h-20 rounded-2xl overflow-hidden mb-5 shadow-lg">
          <img src={logoImage} alt={`${shopInfo.name} logo`} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5" style={{ background: `linear-gradient(135deg, ${GOLD}, #8a6d1a)` }}>
          <span className="text-2xl font-bold" style={{ fontFamily: "Georgia, serif", color: "#1a1a1a" }}>
            {shopInfo.logoText || "AIN1"}
          </span>
        </div>
      )}

      <p className="text-[11px] uppercase tracking-[0.3em] mb-2" style={{ color: GOLD }}>
        {welcome.headline || t.welcome}
      </p>
      <h1 className="text-2xl font-bold text-stone-100 mb-2">{shopInfo.name}</h1>
      <p className="text-xs text-stone-500 mb-10">{welcome.subtext || t.tagline}</p>
      <Btn onClick={onContinue} icon={ArrowRight}>
        {t.continue}
      </Btn>
    </div>
  );
}
