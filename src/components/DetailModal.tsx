import { useState } from "react";
import { X, ChevronLeft, ChevronRight, MapPin, Phone, ImageOff } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../constants/theme";

interface DetailModalProps {
  title: string;
  subtitle?: string;
  photos: string[];
  description?: string;
  infoText?: string;
  phone?: string;
  badge?: string;
  onClose: () => void;
}

/**
 * Generic "tap a card to learn more" popup. Used by ProductCard,
 * PlacesPage and AdsPage so every owner-added item — a chicken cut, a
 * Sindhudurg travel spot, a sponsored listing — can show a full photo
 * gallery plus whatever long-form info the owner typed into that item's
 * "info" field in the Owner Panel.
 */
export default function DetailModal({ title, subtitle, photos, description, infoText, phone, badge, onClose }: DetailModalProps) {
  const [idx, setIdx] = useState(0);
  const gallery = photos.filter(Boolean);
  const hasPhotos = gallery.length > 0;

  const next = () => setIdx((i) => (i + 1) % gallery.length);
  const prev = () => setIdx((i) => (i - 1 + gallery.length) % gallery.length);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.72)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-[26rem] max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
        style={{ background: CARD, border: `1px solid ${BORDER}` }}
      >
        <div className="relative w-full h-56" style={{ background: "#1D1A1F" }}>
          {hasPhotos ? (
            <>
              <img src={gallery[idx]} alt={`${title} photo ${idx + 1} of ${gallery.length}`} className="w-full h-full object-cover" />
              {gallery.length > 1 && (
                <>
                  <button
                    onClick={prev}
                    aria-label="Previous photo"
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(10,10,12,0.6)" }}
                  >
                    <ChevronLeft size={16} color="#F2EDE4" />
                  </button>
                  <button
                    onClick={next}
                    aria-label="Next photo"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(10,10,12,0.6)" }}
                  >
                    <ChevronRight size={16} color="#F2EDE4" />
                  </button>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                    {gallery.map((_, i) => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: i === idx ? GOLD : "rgba(255,255,255,0.4)" }}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageOff size={26} color="#5c5650" aria-hidden="true" />
            </div>
          )}
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: "rgba(10,10,12,0.65)" }}
          >
            <X size={16} color="#F2EDE4" />
          </button>
          {badge && (
            <span
              className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide"
              style={{ background: RED, color: "#fff" }}
            >
              {badge}
            </span>
          )}
        </div>

        <div className="p-5 space-y-2.5">
          <h2 className="text-lg font-bold text-stone-100">{title}</h2>
          {subtitle && (
            <p className="text-xs text-stone-500 flex items-center gap-1">
              <MapPin size={11} aria-hidden="true" /> {subtitle}
            </p>
          )}
          {description && <p className="text-sm text-stone-300 leading-relaxed">{description}</p>}
          {infoText && (
            <p className="text-xs text-stone-400 leading-relaxed border-t pt-2.5" style={{ borderColor: BORDER }}>
              {infoText}
            </p>
          )}
          {phone && (
            <a href={`tel:${phone}`} className="inline-flex items-center gap-1.5 text-sm font-semibold mt-1" style={{ color: GOLD }}>
              <Phone size={13} aria-hidden="true" /> {phone}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
