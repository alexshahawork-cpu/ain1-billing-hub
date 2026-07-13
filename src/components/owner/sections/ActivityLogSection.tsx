import { useEffect, useState } from "react";
import { History, RefreshCw, Loader2, CircleDashed } from "lucide-react";
import { CARD, BORDER, GOLD } from "../../../constants/theme";
import { fetchRecentActivity } from "../../../services/activityLogService";
import { isSupabaseConfigured } from "../../../lib/supabaseClient";
import type { ActivityLogEntry } from "../../../types";

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function describe(entry: ActivityLogEntry): string {
  const [entityRaw] = entry.action.split(".");
  const entity = (entry.entity || entityRaw).replace(/_/g, " ");
  return `Updated ${entity}`;
}

export default function ActivityLogSection() {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetchRecentActivity().then((rows) => {
      setEntries(rows);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <div className="rounded-2xl p-4 space-y-2 text-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <CircleDashed size={20} color="#8a8378" className="mx-auto" aria-hidden="true" />
        <p className="text-xs text-stone-400">Activity log Supabase se connect hone ke baad available hoga.</p>
        <p className="text-[10px] text-stone-600">Local mode mein har device apna alag data rakhta hai, isliye shared audit trail ka koi matlab nahi.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <History size={13} aria-hidden="true" /> Recent activity
        </p>
        <button onClick={load} aria-label="Refresh activity log" className="flex items-center gap-1 text-[11px]" style={{ color: GOLD }}>
          {loading ? <Loader2 size={12} className="animate-spin" aria-hidden="true" /> : <RefreshCw size={12} aria-hidden="true" />} Refresh
        </button>
      </div>

      {loading && entries.length === 0 && (
        <div className="flex justify-center py-8">
          <Loader2 size={18} className="animate-spin" color={GOLD} aria-hidden="true" />
        </div>
      )}

      {!loading && entries.length === 0 && <p className="text-[11px] text-stone-600 text-center py-6">Abhi koi activity record nahi hai.</p>}

      <div className="space-y-1.5">
        {entries.map((e) => (
          <div key={e.id} className="rounded-xl px-3.5 py-2.5 flex items-center justify-between" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <div>
              <p className="text-xs text-stone-300">{describe(e)}</p>
              {typeof e.detail?.device === "string" && <p className="text-[9px] text-stone-600">{e.detail.device}</p>}
            </div>
            <p className="text-[10px] text-stone-600">{timeAgo(e.createdAt)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
