import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { CARD, BORDER } from "../../../constants/theme";
import { Field } from "../../ui";
import { useAutoSave } from "../../../hooks/useAutoSave";
import AutoSaveStatus from "../AutoSaveStatus";
import type { AnalyticsSettings, ShopData } from "../../../types";

interface AnalyticsSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

export default function AnalyticsSection({ data, update }: AnalyticsSectionProps) {
  const [form, setForm] = useState<AnalyticsSettings>(data.analyticsSettings);
  const saveState = useAutoSave(form, (value) => update({ analyticsSettings: value }));

  return (
    <div className="rounded-2xl p-4 space-y-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <BarChart3 size={13} aria-hidden="true" /> Analytics
        </p>
        <AutoSaveStatus state={saveState} />
      </div>
      <p className="text-[11px] text-stone-500">
        Track visits with Google Analytics and/or Microsoft Clarity (session recordings + heatmaps). Both are free. Scripts only
        load when enabled below AND an ID is filled in.
      </p>
      <label className="flex items-center gap-2 text-xs text-stone-400">
        <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /> Enable analytics
      </label>
      <Field
        label="Google Analytics 4 Measurement ID"
        placeholder="G-XXXXXXXXXX"
        value={form.gaMeasurementId}
        onChange={(e) => setForm({ ...form, gaMeasurementId: e.target.value })}
      />
      <p className="text-[10px] text-stone-600">
        Get this from{" "}
        <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="underline">
          analytics.google.com
        </a>{" "}
        → Admin → Data Streams → your web stream.
      </p>
      <Field
        label="Microsoft Clarity Project ID"
        placeholder="abcdefghij"
        value={form.clarityProjectId}
        onChange={(e) => setForm({ ...form, clarityProjectId: e.target.value })}
      />
      <p className="text-[10px] text-stone-600">
        Get this from{" "}
        <a href="https://clarity.microsoft.com" target="_blank" rel="noopener noreferrer" className="underline">
          clarity.microsoft.com
        </a>{" "}
        → Settings → Setup → Project ID.
      </p>
    </div>
  );
}
