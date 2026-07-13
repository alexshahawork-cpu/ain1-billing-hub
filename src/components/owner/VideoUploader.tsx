import { useRef, useState } from "react";
import { Video, Loader2, Trash2 } from "lucide-react";
import { BORDER, GOLD, RED } from "../../constants/theme";
import { fileToDataUrl, estimateDataUrlKB } from "../../utils/image";

interface VideoUploaderProps {
  label: string;
  videoUrl: string;
  onChange: (url: string) => void;
  /** Default 12MB — background videos are stored as a data URL (in Supabase/localStorage),
   * so this cap keeps a single upload from blowing past storage limits. */
  maxSizeMB?: number;
}

/**
 * Upload-only (no "paste a link") video picker for owner-panel background/welcome
 * video fields, matching the same device-gallery-first approach as PhotoManager.
 */
export default function VideoUploader({ label, videoUrl, onChange, maxSizeMB = 12 }: VideoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const kb = estimateDataUrlKB(dataUrl);
      if (kb > maxSizeMB * 1024) {
        setError(`Ye video ${(kb / 1024).toFixed(1)}MB ki hai — ${maxSizeMB}MB se choti video chuno.`);
        return;
      }
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-[11px] text-stone-500">{label}</p>
      {videoUrl && (
        <div className="relative rounded-xl overflow-hidden" style={{ border: `1px solid ${BORDER}` }}>
          <video src={videoUrl} className="w-full h-28 object-cover" muted playsInline />
          <button
            onClick={() => onChange("")}
            aria-label="Remove video"
            className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: "rgba(10,10,12,0.75)" }}
          >
            <Trash2 size={13} color={RED} />
          </button>
        </div>
      )}
      <input ref={inputRef} type="file" accept="video/*" className="hidden" onChange={(e) => handleFile(e.target.files)} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
        style={{ background: "#17151A", border: `1px solid ${BORDER}`, color: GOLD }}
      >
        {uploading ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Video size={13} aria-hidden="true" />}
        {uploading ? "Uploading..." : videoUrl ? "Replace video" : "Upload video from device"}
      </button>
      {error && (
        <p className="text-[11px]" style={{ color: RED }} role="alert">
          {error}
        </p>
      )}
      <p className="text-[10px] text-stone-600">Max {maxSizeMB}MB. Keep it short — a few seconds looping is best for background use.</p>
    </div>
  );
}
