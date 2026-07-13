import { useState } from "react";
import { Sparkles, CheckCircle2, CircleDashed } from "lucide-react";
import { CARD, BORDER, INPUT_BG } from "../../../constants/theme";
import { Field } from "../../ui";
import { useAutoSave } from "../../../hooks/useAutoSave";
import AutoSaveStatus from "../AutoSaveStatus";
import type { AiProvider, AiSettings, ShopData } from "../../../types";

interface AiSettingsSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

const PROVIDERS: { id: AiProvider; label: string; envVar: string; defaultModel: string }[] = [
  { id: "anthropic", label: "Anthropic Claude (streams responses)", envVar: "ANTHROPIC_API_KEY", defaultModel: "claude-sonnet-4-6" },
  { id: "openai", label: "OpenAI", envVar: "OPENAI_API_KEY", defaultModel: "gpt-4o-mini" },
  { id: "gemini", label: "Google Gemini", envVar: "GEMINI_API_KEY", defaultModel: "gemini-1.5-flash" },
];

export default function AiSettingsSection({ data, update }: AiSettingsSectionProps) {
  const [form, setForm] = useState<AiSettings>(data.aiSettings);
  const saveState = useAutoSave(form, (value) => update({ aiSettings: value }));
  const activeProvider = PROVIDERS.find((p) => p.id === form.provider)!;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
            <Sparkles size={13} aria-hidden="true" /> AI provider
          </p>
          <AutoSaveStatus state={saveState} />
        </div>
        <label className="flex items-center gap-2 text-xs text-stone-400">
          <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /> AI features enabled (Recipe + Trade assistant)
        </label>
        <div className="space-y-2">
          {PROVIDERS.map((p) => (
            <label
              key={p.id}
              className="flex items-start gap-2.5 p-2.5 rounded-xl cursor-pointer"
              style={{ background: form.provider === p.id ? "#1D1A1F" : "transparent", border: `1px solid ${BORDER}` }}
            >
              <input
                type="radio"
                name="ai-provider"
                className="mt-0.5"
                checked={form.provider === p.id}
                onChange={() => setForm({ ...form, provider: p.id, model: p.defaultModel })}
              />
              <span>
                <span className="block text-xs font-semibold text-stone-200">{p.label}</span>
                <span className="block text-[10px] text-stone-500">Requires {p.envVar} set on the server</span>
              </span>
            </label>
          ))}
        </div>
        <p className="text-[10px] text-stone-600">
          Only Anthropic streams responses word-by-word in this build; OpenAI and Gemini return the full answer at once. API keys are
          set as server environment variables (Vercel Project Settings), never inside this app.
        </p>
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">Model tuning</p>
        <Field label={`Model name (${activeProvider.defaultModel})`} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="Temperature (0–1)" type="number" min={0} max={1} step={0.1} value={form.temperature} onChange={(e) => setForm({ ...form, temperature: Number(e.target.value) })} />
          <Field label="Max tokens" type="number" value={form.maxTokens} onChange={(e) => setForm({ ...form, maxTokens: Number(e.target.value) })} />
        </div>
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">System prompts</p>
        <label htmlFor="sp-recipe" className="text-[11px] text-stone-500 block">
          Recipe assistant
        </label>
        <textarea
          id="sp-recipe"
          value={form.systemPromptRecipe}
          onChange={(e) => setForm({ ...form, systemPromptRecipe: e.target.value })}
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <label htmlFor="sp-trade" className="text-[11px] text-stone-500 block">
          Trade/wholesale assistant
        </label>
        <textarea
          id="sp-trade"
          value={form.systemPromptTrade}
          onChange={(e) => setForm({ ...form, systemPromptTrade: e.target.value })}
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <p className="text-[10px] text-stone-600 flex items-start gap-1">
          {form.enabled ? <CheckCircle2 size={11} className="mt-0.5 shrink-0" aria-hidden="true" /> : <CircleDashed size={11} className="mt-0.5 shrink-0" aria-hidden="true" />}
          These settings are readable by the app to build each request (not secret) — only the actual API keys stay server-only.
          Everything on this page saves automatically.
        </p>
      </div>
    </div>
  );
}
