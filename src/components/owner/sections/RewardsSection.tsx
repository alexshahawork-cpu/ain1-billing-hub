import { useState } from "react";
import { Gift } from "lucide-react";
import { CARD, BORDER } from "../../../constants/theme";
import { Field } from "../../ui";
import { useAutoSave } from "../../../hooks/useAutoSave";
import AutoSaveStatus from "../AutoSaveStatus";
import type { RewardRules, ShopData } from "../../../types";

interface RewardsSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

export default function RewardsSection({ data, update }: RewardsSectionProps) {
  const [form, setForm] = useState<RewardRules>(data.rewardRules);
  const saveState = useAutoSave(form, (value) => update({ rewardRules: value }));

  return (
    <div className="rounded-2xl p-4 space-y-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <Gift size={13} aria-hidden="true" /> Loyalty points program
        </p>
        <AutoSaveStatus state={saveState} />
      </div>
      <p className="text-[11px] text-stone-500">
        Har spin par customer ko points milte hain (see Game tab spin logic). Yahan se decide karo kitne points se
        kitna discount milega, aur redemption limits.
      </p>
      <label className="flex items-center gap-2 text-xs text-stone-400">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Program active (customers can redeem)
      </label>
      <div className="grid grid-cols-2 gap-2">
        <Field
          label="Points per ₹1 redeemed (e.g. 10 = 100pts→₹10)"
          type="number"
          value={form.redeemPointsPerRupee}
          onChange={(e) => setForm({ ...form, redeemPointsPerRupee: Number(e.target.value) })}
        />
        <Field label="Minimum points to redeem" type="number" value={form.minRedeemPoints} onChange={(e) => setForm({ ...form, minRedeemPoints: Number(e.target.value) })} />
        <Field label="Maximum points per redemption" type="number" value={form.maxRedeemPoints} onChange={(e) => setForm({ ...form, maxRedeemPoints: Number(e.target.value) })} />
        <Field label="Daily point earning cap" type="number" value={form.dailyPointCap} onChange={(e) => setForm({ ...form, dailyPointCap: Number(e.target.value) })} />
      </div>
      <p className="text-[10px] text-stone-600">
        "Points per rupee spent" (points_per_rupee) is stored for a future in-app checkout — today, points are earned
        via the Spin & Win game only, since there's no in-app order flow yet to award purchase points automatically.
      </p>
    </div>
  );
}
