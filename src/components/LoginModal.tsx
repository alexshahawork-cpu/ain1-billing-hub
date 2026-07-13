import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { CARD, BORDER, RED, GOLD } from "../constants/theme";
import { Field, Btn } from "./ui";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { signInOwner } from "../services/authService";
import type { LangStrings, ShopData } from "../types";

interface LoginModalProps {
  t: LangStrings;
  data: ShopData;
  onClose: () => void;
  onSuccess: () => void;
}

export default function LoginModal({ t, data, onClose, onSuccess }: LoginModalProps) {
  const [pass, setPass] = useState("");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const attemptLocalPin = () => {
    if (pass === data.shopInfo.ownerPin) onSuccess();
    else setErr(t.wrongPass);
  };

  const attemptSupabase = async () => {
    if (!email || !pass) return;
    setLoading(true);
    setErr("");
    const result = await signInOwner(email, pass);
    setLoading(false);
    if (result.success) onSuccess();
    else setErr(result.error || t.wrongPass);
  };

  const attempt = () => {
    if (isSupabaseConfigured) attemptSupabase();
    else attemptLocalPin();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.6)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.ownerLogin}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-96 rounded-t-3xl sm:rounded-3xl p-6"
        style={{ background: CARD, border: `1px solid ${BORDER}` }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-stone-100">{t.ownerLogin}</h2>
          <button onClick={onClose} aria-label="Close">
            <X size={18} color="#a8a29e" />
          </button>
        </div>

        {isSupabaseConfigured ? (
          <div className="space-y-2.5">
            <Field
              placeholder="Owner email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErr("");
              }}
              onKeyDown={(e) => e.key === "Enter" && attempt()}
            />
            <Field
              placeholder={t.enterPass}
              type="password"
              value={pass}
              onChange={(e) => {
                setPass(e.target.value);
                setErr("");
              }}
              onKeyDown={(e) => e.key === "Enter" && attempt()}
            />
          </div>
        ) : (
          <>
            <Field
              placeholder={t.enterPass}
              type="password"
              value={pass}
              onChange={(e) => {
                setPass(e.target.value);
                setErr("");
              }}
              onKeyDown={(e) => e.key === "Enter" && attempt()}
            />
            <p className="text-[10px] text-stone-600 mt-2">
              Local mode: this PIN is stored only on this device. Connect Supabase (see README) for secure, shared owner login across devices.
            </p>
          </>
        )}

        {err && (
          <p className="text-xs mt-2" style={{ color: RED }} role="alert">
            {err}
          </p>
        )}
        <div className="mt-4">
          <Btn full onClick={attempt} disabled={loading}>
            {loading ? <Loader2 size={14} className="animate-spin" color={GOLD} aria-hidden="true" /> : t.unlockPanel}
          </Btn>
        </div>
      </div>
    </div>
  );
}
