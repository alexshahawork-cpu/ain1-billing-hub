import { useState } from "react";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { CARD, BORDER, GOLD } from "../../../constants/theme";
import { Field } from "../../ui";
import { isSupabaseConfigured } from "../../../lib/supabaseClient";
import { useAutoSave } from "../../../hooks/useAutoSave";
import AutoSaveStatus from "../AutoSaveStatus";
import type { ShopData, ShopInfo } from "../../../types";

interface ShopSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

export default function ShopSection({ data, update }: ShopSectionProps) {
  const [form, setForm] = useState<ShopInfo>(data.shopInfo);
  const saveState = useAutoSave(form, (value) => update({ shopInfo: value }));

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">Backend status</p>
        <div className="flex items-center gap-2 text-xs">
          {isSupabaseConfigured ? (
            <CheckCircle2 size={14} color="#4ade80" aria-hidden="true" />
          ) : (
            <CircleDashed size={14} color="#8a8378" aria-hidden="true" />
          )}
          <span className="text-stone-300">
            Supabase: <strong>{isSupabaseConfigured ? "Connected — data syncs across every device" : "Not connected — local mode (this device only)"}</strong>
          </span>
        </div>
        <p className="text-[10px] text-stone-600">
          {isSupabaseConfigured
            ? "Owner login now uses your Supabase account (see the login screen)."
            : "See README.md \u2192 'Supabase setup' to connect a shared backend so every phone/browser shows the same data."}
        </p>
        <div className="flex items-center gap-2 text-xs pt-1">
          <CircleDashed size={14} color="#8a8378" aria-hidden="true" />
          <span className="text-stone-300">
            AI recipes/wholesale assistant: <strong>configured via ANTHROPIC_API_KEY on the server</strong>
          </span>
        </div>
        <p className="text-[10px] text-stone-600">Set this in your Vercel project's Environment Variables — never in this app. See README.md.</p>
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-stone-400 uppercase">Shop details (customer facing)</p>
          <AutoSaveStatus state={saveState} />
        </div>
        <Field label="Shop name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Field label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <Field label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Field label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Field label="UPI ID" value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} />
        <Field label="Logo text (short)" value={form.logoText} onChange={(e) => setForm({ ...form, logoText: e.target.value })} />
        {!isSupabaseConfigured && (
          <Field label="Owner password (local mode only)" value={form.ownerPin} onChange={(e) => setForm({ ...form, ownerPin: e.target.value })} />
        )}
        {isSupabaseConfigured && (
          <p className="text-[10px] text-stone-600 flex items-center gap-1">
            <span style={{ color: GOLD }}>i</span> Owner login is managed in Supabase Authentication now — this password field is unused.
          </p>
        )}
        <p className="text-[10px] text-stone-600">Changes save automatically a moment after you stop typing.</p>
      </div>
    </div>
  );
}
