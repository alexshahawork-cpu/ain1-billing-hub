import { useState } from "react";
import { Save, Gift, Sparkles, Wallet, Info, LogIn, LogOut, User, Loader2, CheckCircle2 } from "lucide-react";
import { CARD, BORDER, INPUT_BG, GOLD, RED } from "../constants/theme";
import { Field, Btn } from "../components/ui";
import { useMyAccount } from "../hooks/useMyAccount";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { signInCustomer, signUpCustomer, signOutCustomer } from "../services/customerAuthService";
import type { CustomerNote, LangStrings, RewardRules } from "../types";

interface MePageProps {
  t: LangStrings;
  addNote: (note: CustomerNote) => void;
  rewardRules: RewardRules;
  rewardBalance: number;
  redeemPoints: (points: number) => { success: boolean; error?: string; code?: string; discountRupees?: number };
  isSynced: boolean;
  userId: string | null;
  userEmail: string | null;
}

function AccountAuthCard({ userId, userEmail }: { userId: string | null; userEmail: string | null }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isSupabaseConfigured) {
    return (
      <div className="rounded-2xl p-4 space-y-1.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
          <User size={14} color={GOLD} aria-hidden="true" /> Account
        </p>
        <p className="text-[11px] text-stone-500">
          Accounts (aur cross-device sync) sirf Supabase connect hone ke baad available honge. Abhi sab kuch is device par
          hi save ho raha hai.
        </p>
      </div>
    );
  }

  if (userId) {
    return (
      <div className="rounded-2xl p-4 space-y-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
          <User size={14} color={GOLD} aria-hidden="true" /> Signed in
        </p>
        <p className="text-xs text-stone-400 truncate">{userEmail}</p>
        <p className="text-[10px] text-stone-600 flex items-center gap-1">
          <CheckCircle2 size={11} aria-hidden="true" /> Reward points & payment details sync to every device you log in on.
        </p>
        <Btn full kind="ghost" icon={LogOut} onClick={() => signOutCustomer()}>
          Log out
        </Btn>
      </div>
    );
  }

  const submit = async () => {
    if (!email.trim() || password.length < 6) {
      setError("Sahi email daalo aur password kam se kam 6 characters ka rakho.");
      return;
    }
    setBusy(true);
    setError("");
    setInfo("");
    const result = mode === "signin" ? await signInCustomer(email, password) : await signUpCustomer(email, password);
    setBusy(false);
    if (!result.success) {
      setError(result.error || "Kuch gadbad hui.");
      return;
    }
    if (mode === "signup") setInfo("Account ban gaya! Agar email confirmation on hai, apna inbox check karo, phir log in karo.");
  };

  return (
    <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <p className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
        <User size={14} color={GOLD} aria-hidden="true" /> {mode === "signin" ? "Log in" : "Create account"}
      </p>
      <p className="text-[11px] text-stone-500">Sign in to sync your reward points and saved details across every device.</p>
      <Field placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
      {error && (
        <p className="text-[11px]" style={{ color: RED }} role="alert">
          {error}
        </p>
      )}
      {info && (
        <p className="text-[11px]" style={{ color: "#4ade80" }} role="status">
          {info}
        </p>
      )}
      <Btn full icon={busy ? undefined : LogIn} onClick={submit} disabled={busy}>
        {busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : mode === "signin" ? "Log in" : "Sign up"}
      </Btn>
      <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="text-[11px] text-stone-500 underline w-full text-center">
        {mode === "signin" ? "New here? Create an account" : "Already have an account? Log in"}
      </button>
    </div>
  );
}

export default function MePage({ t, addNote, rewardRules, rewardBalance, redeemPoints, isSynced, userId, userEmail }: MePageProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [redeemErr, setRedeemErr] = useState("");
  const [redeemedCode, setRedeemedCode] = useState<{ code: string; discountRupees: number } | null>(null);
  const account = useMyAccount(userId);
  const [accountSaved, setAccountSaved] = useState(false);

  const saveAccount = () => {
    setAccountSaved(true);
    setTimeout(() => setAccountSaved(false), 2000);
  };

  const save = () => {
    if (!name.trim()) return;
    addNote({ name: name.trim(), phone: phone.trim(), note: note.trim(), ts: Date.now() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    setName("");
    setPhone("");
    setNote("");
  };

  const canRedeemMax = Math.min(rewardBalance, rewardRules.maxRedeemPoints);
  const canRedeem = rewardRules.active && rewardBalance >= rewardRules.minRedeemPoints;

  const handleRedeem = () => {
    setRedeemErr("");
    const result = redeemPoints(canRedeemMax);
    if (!result.success) {
      setRedeemErr(result.error || "Could not redeem.");
      return;
    }
    setRedeemedCode({ code: result.code!, discountRupees: result.discountRupees! });
  };

  return (
    <div className="px-4 pt-4 pb-24 space-y-4">
      <AccountAuthCard userId={userId} userEmail={userEmail} />

      <div className="rounded-2xl p-4 space-y-2" style={{ background: "linear-gradient(135deg,#241a12,#0F0D10)", border: `1px solid ${BORDER}` }}>
        <p className="text-xs uppercase tracking-wide flex items-center gap-1.5" style={{ color: GOLD }}>
          <Gift size={13} aria-hidden="true" /> Your reward points
          {isSynced && (
            <span className="text-[9px] normal-case flex items-center gap-1" style={{ color: "#4ade80" }}>
              <CheckCircle2 size={10} aria-hidden="true" /> synced
            </span>
          )}
        </p>
        <p className="text-3xl font-bold text-stone-100">{rewardBalance}</p>
        <p className="text-[11px] text-stone-500">Earn points every time you spin the wheel. {rewardRules.redeemPointsPerRupee} points = ₹1 discount.</p>
        {redeemedCode ? (
          <div className="rounded-xl p-3 mt-1" style={{ background: "#1D1A1F", border: `1px dashed ${GOLD}` }}>
            <p className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
              <Sparkles size={13} color={GOLD} aria-hidden="true" /> ₹{redeemedCode.discountRupees} off — code {redeemedCode.code}
            </p>
            <p className="text-[10px] text-stone-500 mt-1">Show this code to the shop counter.</p>
          </div>
        ) : (
          <Btn full onClick={handleRedeem} disabled={!canRedeem} icon={Gift}>
            {canRedeem ? `Redeem ${canRedeemMax} points for ₹${Math.floor(canRedeemMax / rewardRules.redeemPointsPerRupee)} off` : `Need ${rewardRules.minRedeemPoints} points to redeem`}
          </Btn>
        )}
        {redeemErr && (
          <p className="text-xs" style={{ color: RED }} role="alert">
            {redeemErr}
          </p>
        )}
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-sm font-bold text-stone-100">{t.meTitle}</p>
        <p className="text-xs text-stone-500 mb-1">{t.meSub}</p>
        <Field placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        <Field placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <label htmlFor="me-note" className="sr-only">
          Note
        </label>
        <textarea
          id="me-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Pasand, allergies, special request..."
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <Btn full onClick={save} icon={Save}>
          {t.saveInfo}
        </Btn>
        {saved && (
          <p className="text-xs text-center" style={{ color: "#4ade80" }} role="status">
            {t.savedMsg}
          </p>
        )}
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
          <Wallet size={14} color={GOLD} aria-hidden="true" /> My Payment Details
          {userId && (
            <span className="text-[9px] normal-case flex items-center gap-1" style={{ color: "#4ade80" }}>
              <CheckCircle2 size={10} aria-hidden="true" /> synced to your account
            </span>
          )}
        </p>
        <p className="text-[11px] text-stone-500 flex items-start gap-1">
          <Info size={11} className="mt-0.5 shrink-0" aria-hidden="true" />
          {userId
            ? "Ye tumhare account se judi hai — kisi bhi device pe log in karo, yahi dikhega. Is app se koi real payment process nahi hoti."
            : "Ye sirf tumhare apne reference ke liye is device par save hota hai. Sign in karo upar se, taaki ye har device pe sync ho — is app se koi real payment process nahi hoti."}
        </p>
        <Field
          placeholder="Your UPI ID (e.g. name@okaxis)"
          value={account.details.upiId}
          onChange={(e) => account.setDetails({ ...account.details, upiId: e.target.value })}
        />
        <select
          value={account.details.preferredPayment}
          onChange={(e) => account.setDetails({ ...account.details, preferredPayment: e.target.value as "UPI" | "Cash" | "Card" })}
          className="w-full px-3 py-2.5 rounded-lg text-sm"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        >
          <option value="UPI">Preferred: UPI</option>
          <option value="Cash">Preferred: Cash</option>
          <option value="Card">Preferred: Card</option>
        </select>
        <Field
          placeholder="Saved delivery address (optional)"
          value={account.details.savedAddress}
          onChange={(e) => account.setDetails({ ...account.details, savedAddress: e.target.value })}
        />
        <Btn full kind="ghost" onClick={saveAccount} icon={Save}>
          Save account details
        </Btn>
        {accountSaved && (
          <p className="text-xs text-center" style={{ color: "#4ade80" }} role="status">
            {userId ? "Saved & synced." : "Saved on this device."}
          </p>
        )}
      </div>
    </div>
  );
}
