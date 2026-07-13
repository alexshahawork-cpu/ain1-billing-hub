import { useEffect, useState } from "react";
import { History, RotateCcw, Loader2, CircleDashed, CheckCircle2 } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../../../constants/theme";
import { fetchVersionHistory, type DataVersion } from "../../../services/versionHistoryService";
import { isSupabaseConfigured } from "../../../lib/supabaseClient";
import type { ShopData } from "../../../types";

interface VersionHistorySectionProps {
  setData: (data: ShopData) => void;
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function VersionHistorySection({ setData }: VersionHistorySectionProps) {
  const [versions, setVersions] = useState<DataVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoredId, setRestoredId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    fetchVersionHistory().then((v) => {
      setVersions(v);
      setLoading(false);
    });
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <div className="rounded-2xl p-4 space-y-2 text-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <CircleDashed size={20} color="#8a8378" className="mx-auto" aria-hidden="true" />
        <p className="text-xs text-stone-400">Version history Supabase se connect hone ke baad available hoga.</p>
      </div>
    );
  }

  const restore = (v: DataVersion) => {
    setData(v.snapshot);
    setConfirmId(null);
    setRestoredId(v.id);
    setTimeout(() => setRestoredId(null), 2500);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-1.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <History size={13} aria-hidden="true" /> Version history
        </p>
        <p className="text-[11px] text-stone-500">
          A snapshot of everything (products, theme, settings, etc.) is saved automatically every few minutes as you make
          changes. Restoring a version replaces your current data with that snapshot — recent changes since then will be lost,
          so a confirmation is required.
        </p>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <Loader2 size={18} className="animate-spin" color={GOLD} aria-hidden="true" />
        </div>
      )}
      {!loading && versions.length === 0 && <p className="text-[11px] text-stone-600 text-center py-6">Abhi koi version history nahi hai.</p>}

      {versions.map((v, i) => (
        <div key={v.id} className="rounded-xl p-3 flex items-center justify-between" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div>
            <p className="text-xs font-semibold text-stone-200">
              {i === 0 ? "Most recent snapshot" : `Snapshot`} · {timeAgo(v.createdAt)}
            </p>
            <p className="text-[10px] text-stone-600">{new Date(v.createdAt).toLocaleString()}</p>
          </div>
          {restoredId === v.id ? (
            <span className="text-[11px] flex items-center gap-1" style={{ color: "#4ade80" }}>
              <CheckCircle2 size={12} aria-hidden="true" /> Restored
            </span>
          ) : confirmId === v.id ? (
            <div className="flex items-center gap-2">
              <button onClick={() => restore(v)} className="text-[11px] font-bold" style={{ color: RED }}>
                Confirm restore
              </button>
              <button onClick={() => setConfirmId(null)} className="text-[11px] text-stone-500">
                Cancel
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmId(v.id)} className="text-[11px] flex items-center gap-1" style={{ color: GOLD }}>
              <RotateCcw size={11} aria-hidden="true" /> Restore
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
