import { useRef, useState } from "react";
import { Camera, Loader2, Trash2, Images } from "lucide-react";
import { BORDER, GOLD, RED } from "../../constants/theme";
import { fileToCompressedDataUrl } from "../../utils/image";

interface PhotoManagerProps {
  label: string;
  photos: string[];
  onChange: (photos: string[]) => void;
  /** Cap on number of photos (keeps storage usage sane). Default 6. */
  max?: number;
}

/**
 * Lets the owner build up a photo gallery for any item (a product cut, a
 * travel place, a business listing) straight from their device's photo
 * gallery/camera — resized + compressed client-side, stored as base64.
 * Deliberately gallery-upload only (no "paste a link" field): every photo
 * in the app is something the owner actually took/chose, never a
 * dead/broken external link.
 */
export default function PhotoManager({ label, photos, onChange, max = 6 }: PhotoManagerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const addPhoto = (dataUrl: string) => {
    if (photos.length >= max) {
      setError(`Max ${max} photos per item.`);
      return;
    }
    onChange([...photos, dataUrl]);
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (photos.length >= max) break;
        const compressed = await fileToCompressedDataUrl(file);
        addPhoto(compressed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed, try a different photo.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeAt = (i: number) => onChange(photos.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-2">
      <p className="text-[11px] text-stone-500 flex items-center gap-1">
        <Images size={11} aria-hidden="true" /> {label}
      </p>
      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((p, i) => (
            <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden" style={{ border: `1px solid ${BORDER}`, background: "#1D1A1F" }}>
              <img src={p} alt={`${label} ${i + 1}`} className="w-full h-full object-cover" />
              <button
                onClick={() => removeAt(i)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: "rgba(10,10,12,0.75)" }}
              >
                <Trash2 size={10} color={RED} />
              </button>
            </div>
          ))}
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading || photos.length >= max}
        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
        style={{ background: "#17151A", border: `1px solid ${BORDER}`, color: GOLD }}
      >
        {uploading ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Camera size={13} aria-hidden="true" />}
        {uploading ? "Uploading..." : "Upload from gallery"}
      </button>

      {error && (
        <p className="text-[11px]" style={{ color: RED }} role="alert">
          {error}
        </p>
      )}
      <p className="text-[10px] text-stone-600">{photos.length}/{max} photos added.</p>
    </div>
  );
}
