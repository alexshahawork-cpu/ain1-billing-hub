import { useState } from "react";
import { KeyRound, Store, Sparkles, Truck, Package2, BadgeCheck } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../constants/theme";
import ProductCard from "../components/ProductCard";
import ChatThread from "../components/ChatThread";
import { Field, Btn } from "../components/ui";
import { useAiChat } from "../hooks/useAiChat";
import type { LangStrings, ShopData } from "../types";

interface WholesalePageProps {
  t: LangStrings;
  data: ShopData;
}

export default function WholesalePage({ t, data }: WholesalePageProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState(false);
  const chat = useAiChat("ain1-chat-trade", data.aiSettings, data.aiSettings.systemPromptTrade);

  const isValidAccess = (entered: string): boolean => {
    if (entered === data.shopInfo.tradePin) return true;
    return data.tradeAccessCodes.some((c) => {
      if (!c.active) return false;
      if (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now()) return false;
      return c.code === entered.toUpperCase();
    });
  };

  const tryUnlock = () => (isValidAccess(pin) ? setUnlocked(true) : setErr(true));

  if (!unlocked) {
    return (
      <div className="px-4 pt-10 pb-24 flex flex-col items-center text-center">
        <KeyRound size={28} color={GOLD} className="mb-3" aria-hidden="true" />
        <h2 className="text-lg font-bold text-stone-100">{t.wholesaleGateTitle}</h2>
        <p className="text-xs text-stone-500 mt-2 max-w-xs">{t.wholesaleGateDesc}</p>
        <div className="w-full max-w-xs mt-5 space-y-2.5">
          <Field
            placeholder={t.enterPin}
            type="password"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setErr(false);
            }}
            onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
          />
          {err && (
            <p className="text-xs" style={{ color: RED }} role="alert">
              {t.wrongPin}
            </p>
          )}
          <Btn full onClick={tryUnlock}>
            {t.unlock}
          </Btn>
        </div>
      </div>
    );
  }

  const list = data.products.filter((p) => p.type === "wholesale");

  return (
    <div className="px-4 pt-4 pb-24 space-y-4">
      <div className="rounded-2xl p-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs text-stone-400 flex items-center gap-1.5">
          <Store size={14} color={GOLD} aria-hidden="true" /> {t.wholesaleNote}
        </p>
      </div>

      {list.length === 0 ? (
        <p className="text-xs text-stone-500 text-center py-4">Abhi koi wholesale product available nahi hai.</p>
      ) : (
        <div className="space-y-2.5">
          {list.map((p) => {
            const hasB2bDetails = p.wholesaleBreed || p.wholesaleAgeWeeks > 0 || p.wholesaleMinOrderKg > 0 || p.wholesaleCertificateNote;
            return (
              <div key={p.id}>
                <ProductCard p={p} t={t} />
                {hasB2bDetails && (
                  <div className="mt-1.5 rounded-xl p-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-stone-400" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
                    {p.wholesaleBreed && <span>Breed: {p.wholesaleBreed}</span>}
                    {p.wholesaleAgeWeeks > 0 && <span>Age: {p.wholesaleAgeWeeks}w</span>}
                    {p.wholesaleMinOrderKg > 0 && (
                      <span className="flex items-center gap-1">
                        <Package2 size={11} aria-hidden="true" /> Min order: {p.wholesaleMinOrderKg}kg
                      </span>
                    )}
                    {p.wholesaleDeliveryAvailable && (
                      <span className="flex items-center gap-1" style={{ color: "#4ade80" }}>
                        <Truck size={11} aria-hidden="true" /> Delivery
                      </span>
                    )}
                    {p.wholesalePickupAvailable && <span>Pickup available</span>}
                    {p.wholesaleCertificateNote && (
                      <span className="flex items-center gap-1 w-full" style={{ color: GOLD }}>
                        <BadgeCheck size={11} aria-hidden="true" /> {p.wholesaleCertificateNote}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl p-4 space-y-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <div>
          <p className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
            <Sparkles size={14} color={GOLD} aria-hidden="true" /> {t.aiProTitle}
          </p>
          <p className="text-xs text-stone-500">{t.aiProSub}</p>
        </div>
        <ChatThread
          messages={chat.messages}
          loading={chat.loading}
          placeholder="e.g. Storage tips for boneless chicken in summer"
          onSend={chat.send}
          onRegenerate={chat.regenerate}
          onClear={chat.clear}
        />
      </div>
    </div>
  );
}
