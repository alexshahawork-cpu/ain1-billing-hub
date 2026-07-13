import { useState } from "react";
import { CARD, BORDER } from "../../../constants/theme";
import { Field } from "../../ui";
import PhotoManager from "../PhotoManager";
import VideoUploader from "../VideoUploader";
import { useAutoSave } from "../../../hooks/useAutoSave";
import AutoSaveStatus from "../AutoSaveStatus";
import type { ShopData, WelcomeSettings } from "../../../types";

interface WelcomeSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

export default function WelcomeSection({ data, update }: WelcomeSectionProps) {
  const [form, setForm] = useState<WelcomeSettings>(data.welcome);
  const saveState = useAutoSave(form, (value) => update({ welcome: value }));

  return (
    <div className="rounded-2xl p-4 space-y-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-stone-400 uppercase">Welcome screen (customer's first view)</p>
        <AutoSaveStatus state={saveState} />
      </div>
      <p className="text-[11px] text-stone-500">Ye screen customer ko app kholte hi dikhti hai, language select karne ke baad.</p>

      <Field
        label="Headline (blank = default greeting)"
        placeholder="e.g. Welcome to"
        value={form.headline}
        onChange={(e) => setForm({ ...form, headline: e.target.value })}
      />
      <Field
        label="Tagline / subtext (blank = default tagline)"
        placeholder="e.g. Fresh Chicken · Trusted Since Day One"
        value={form.subtext}
        onChange={(e) => setForm({ ...form, subtext: e.target.value })}
      />

      <PhotoManager
        label="Logo image (replaces the text logo badge)"
        photos={form.logoImageUrl ? [form.logoImageUrl] : []}
        onChange={(photos) => setForm({ ...form, logoImageUrl: photos[0] || "" })}
        max={1}
      />

      <PhotoManager
        label="Welcome background photo"
        photos={form.bgImageUrl ? [form.bgImageUrl] : []}
        onChange={(photos) => setForm({ ...form, bgImageUrl: photos[0] || "" })}
        max={1}
      />

      <VideoUploader label="...or a background video (used only if no photo set)" videoUrl={form.bgVideoUrl} onChange={(url) => setForm({ ...form, bgVideoUrl: url })} />

      <p className="text-[10px] text-stone-600">Changes save automatically a moment after you stop editing.</p>
    </div>
  );
}
