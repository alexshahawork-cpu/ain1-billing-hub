import { useRef, useState } from "react";
import { Music, Loader2, Trash2 } from "lucide-react";
import { CARD, BORDER, GOLD, RED, INPUT_BG } from "../../../constants/theme";
import { fileToDataUrl, estimateDataUrlKB } from "../../../utils/image";
import type { MusicSettings, ShopData } from "../../../types";

interface MusicSectionProps {
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

const MAX_AUDIO_KB = 2500; // ~2.5MB cap so localStorage stays healthy

export default function MusicSection({ data, update }: MusicSectionProps) {
  const [form, setForm] = useState<MusicSettings>(data.music);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  const save = (patch?: Partial<MusicSettings>) => {
    const next = { ...form, ...(patch || {}) };
    setForm(next);
    update({ music: next });
  };

  const handleFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const kb = estimateDataUrlKB(dataUrl);
      if (kb > MAX_AUDIO_KB) {
        setError(`Ye file ${kb}KB ki hai — ${MAX_AUDIO_KB}KB se chhoti audio file chuno.`);
        return;
      }
      save({ url: dataUrl, label: file.name });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-2xl p-4 space-y-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
        <Music size={13} color={GOLD} aria-hidden="true" /> Background music
      </p>
      <p className="text-[11px] text-stone-500">
        App mein ek chhota background music button dikhega jisse customer play/mute kar sakta hai. Mobile browsers autoplay-with-sound ko
        block karte hain, isliye pehli baar customer ko tap karna padega.
      </p>

      <label className="flex items-center gap-2 text-xs text-stone-400">
        <input type="checkbox" checked={form.enabled} onChange={(e) => save({ enabled: e.target.checked })} /> Enable background music
      </label>

      <div className="flex gap-2">
        <input ref={inputRef} type="file" accept="audio/*" className="hidden" onChange={(e) => handleFile(e.target.files)} />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-50"
          style={{ background: "#17151A", border: `1px solid ${BORDER}`, color: GOLD }}
        >
          {uploading ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Music size={13} aria-hidden="true" />}
          {uploading ? "Uploading..." : "Upload audio file"}
        </button>
        {form.url && (
          <button
            type="button"
            onClick={() => save({ url: "", label: "" })}
            aria-label="Remove music"
            className="px-3 rounded-lg"
            style={{ background: "#17151A", border: `1px solid ${BORDER}` }}
          >
            <Trash2 size={14} color={RED} />
          </button>
        )}
      </div>

      {form.label && <p className="text-[11px] text-stone-500">Current: {form.label}</p>}
      {error && (
        <p className="text-[11px]" style={{ color: RED }} role="alert">
          {error}
        </p>
      )}

      <label className="flex items-center gap-2 text-xs text-stone-400">
        <input type="checkbox" checked={form.autoplay} onChange={(e) => save({ autoplay: e.target.checked })} /> Try to autoplay on app open
      </label>
      <label className="flex items-center gap-2 text-xs text-stone-400">
        <input type="checkbox" checked={form.loop} onChange={(e) => save({ loop: e.target.checked })} /> Loop continuously
      </label>

      <div className="space-y-1">
        <label htmlFor="music-volume" className="text-[11px] text-stone-500 block">
          Volume ({Math.round(form.volume * 100)}%)
        </label>
        <input
          id="music-volume"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={form.volume}
          onChange={(e) => save({ volume: Number(e.target.value) })}
          className="w-full"
          style={{ accentColor: GOLD, background: INPUT_BG }}
        />
      </div>

      <p className="text-[10px] text-stone-600">Every toggle above saves instantly — no button needed.</p>
    </div>
  );
}
