import { useState } from "react";
import { Sparkles, RotateCcw } from "lucide-react";
import { CARD, BORDER, GOLD } from "../../../constants/theme";
import { DEFAULT_THEME } from "../../../constants/theme";
import { Btn } from "../../ui";
import PhotoManager from "../PhotoManager";
import VideoUploader from "../VideoUploader";
import type { BackgroundMode, ShopData, ThemeSettings } from "../../../types";

interface AppearanceSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

const BG_MODES: { id: BackgroundMode; label: string; desc: string }[] = [
  { id: "gradient", label: "Gradient", desc: "Original soft radial gold glow (default)" },
  { id: "3d", label: "3D Premium", desc: "Animated floating 3D orbs + drifting particles" },
  { id: "solid", label: "Solid", desc: "Flat single background colour" },
  { id: "image", label: "Photo", desc: "Your own background photo" },
  { id: "video", label: "Video", desc: "A looping background video, uploaded from your device" },
];

const COLOR_FIELDS: { key: keyof ThemeSettings; label: string }[] = [
  { key: "primaryColor", label: "Primary (gold) colour" },
  { key: "accentColor", label: "Accent (red) colour" },
  { key: "bgColor", label: "App background colour" },
  { key: "cardColor", label: "Card / panel colour" },
  { key: "borderColor", label: "Border colour" },
  { key: "inputBg", label: "Input field colour" },
];

export default function AppearanceSection({ data, update }: AppearanceSectionProps) {
  const [theme, setTheme] = useState<ThemeSettings>(data.theme);

  const save = (patch: Partial<ThemeSettings>) => {
    const next = { ...theme, ...patch };
    setTheme(next);
    update({ theme: next });
  };

  const resetToDefault = () => {
    const next = { ...DEFAULT_THEME };
    setTheme(next);
    update({ theme: next });
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <Sparkles size={13} color={GOLD} aria-hidden="true" /> App theme colours
        </p>
        <p className="text-[11px] text-stone-500">
          Poore app ka look yahan se badlo — buttons, cards, background sab isi palette se chalte hain. Changes turant live dikhte hain.
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {COLOR_FIELDS.map((f) => (
            <label key={f.key} className="flex items-center gap-2 text-[11px] text-stone-400">
              <input
                type="color"
                value={theme[f.key] as string}
                onChange={(e) => save({ [f.key]: e.target.value } as Partial<ThemeSettings>)}
                className="w-8 h-8 rounded-md cursor-pointer border-0 bg-transparent"
                aria-label={f.label}
              />
              {f.label}
            </label>
          ))}
        </div>
        <Btn full kind="ghost" icon={RotateCcw} onClick={resetToDefault}>
          Reset to default look
        </Btn>
      </div>

      <div className="rounded-2xl p-4 space-y-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">App background style</p>
        <div className="space-y-2">
          {BG_MODES.map((m) => (
            <label
              key={m.id}
              className="flex items-start gap-2.5 p-2.5 rounded-xl cursor-pointer"
              style={{ background: theme.bgMode === m.id ? "#1D1A1F" : "transparent", border: `1px solid ${theme.bgMode === m.id ? GOLD : BORDER}` }}
            >
              <input type="radio" name="bgMode" className="mt-0.5" checked={theme.bgMode === m.id} onChange={() => save({ bgMode: m.id })} />
              <span>
                <span className="block text-xs font-semibold text-stone-200">{m.label}</span>
                <span className="block text-[10px] text-stone-500">{m.desc}</span>
              </span>
            </label>
          ))}
        </div>

        {theme.bgMode === "image" && (
          <PhotoManager
            label="Background photo"
            photos={theme.bgImageUrl ? [theme.bgImageUrl] : []}
            onChange={(photos) => save({ bgImageUrl: photos[0] || "" })}
            max={1}
          />
        )}

        {theme.bgMode === "video" && (
          <VideoUploader label="Background video" videoUrl={theme.bgVideoUrl} onChange={(url) => save({ bgVideoUrl: url })} />
        )}

        <label className="flex items-center gap-2 text-xs text-stone-400 pt-1">
          <input type="checkbox" checked={theme.particlesEnabled} onChange={(e) => save({ particlesEnabled: e.target.checked })} />
          Floating particle effect (works with every background style)
        </label>
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">Font feel</p>
        <div className="flex gap-2">
          {(["modern", "classic", "elegant"] as const).map((f) => (
            <button
              key={f}
              onClick={() => save({ fontStyle: f })}
              className="flex-1 px-3 py-2 rounded-lg text-xs font-medium capitalize"
              style={{ background: theme.fontStyle === f ? GOLD : "#17151A", color: theme.fontStyle === f ? "#1a1a1a" : "#a8a29e", border: `1px solid ${BORDER}` }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
