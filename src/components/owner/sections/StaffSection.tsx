import { useEffect, useState } from "react";
import { UserPlus, Trash2, ShieldCheck, Loader2, CircleDashed } from "lucide-react";
import { CARD, BORDER, GOLD, RED, INPUT_BG } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import { isSupabaseConfigured } from "../../../lib/supabaseClient";
import { getCurrentUserId } from "../../../services/authService";
import { fetchStaff, addStaffMember, updateStaffRole, removeStaffMember } from "../../../services/staffService";
import type { StaffMember, StaffRole } from "../../../types";

const ROLES: { id: StaffRole; label: string }[] = [
  { id: "super_owner", label: "Super Owner (full access)" },
  { id: "manager", label: "Manager" },
  { id: "staff", label: "Staff" },
  { id: "editor", label: "Editor" },
];

export default function StaffSection() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [myUserId, setMyUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<StaffRole>("staff");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([fetchStaff(), getCurrentUserId()]).then(([list, uid]) => {
      setStaff(list);
      setMyUserId(uid);
      setLoading(false);
    });
  };

  useEffect(() => {
    if (isSupabaseConfigured) load();
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <div className="rounded-2xl p-4 space-y-2 text-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <CircleDashed size={20} color="#8a8378" className="mx-auto" aria-hidden="true" />
        <p className="text-xs text-stone-400">Staff management Supabase se connect hone ke baad available hoga.</p>
      </div>
    );
  }

  const handleAdd = async () => {
    if (!userId.trim()) return;
    setBusy(true);
    setError("");
    const result = await addStaffMember(userId, role, displayName);
    setBusy(false);
    if (!result.success) {
      setError(result.error || "Failed to add staff member.");
      return;
    }
    setUserId("");
    setDisplayName("");
    setRole("staff");
    load();
  };

  const handleRoleChange = async (uid: string, newRole: StaffRole) => {
    await updateStaffRole(uid, newRole);
    load();
  };

  const handleRemove = async (uid: string) => {
    await removeStaffMember(uid);
    load();
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <UserPlus size={13} aria-hidden="true" /> Add staff member
        </p>
        <p className="text-[11px] text-stone-500">
          The person must already have a Supabase Auth account (create one in Supabase Dashboard → Authentication → Users, or
          have them sign up if enabled), then paste their <strong>User UID</strong> here to grant Owner Panel access.
        </p>
        <Field placeholder="Supabase User UID" value={userId} onChange={(e) => setUserId(e.target.value)} />
        <Field placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as StaffRole)}
          className="w-full px-3 py-2.5 rounded-lg text-sm"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        >
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="text-[11px]" style={{ color: RED }} role="alert">
            {error}
          </p>
        )}
        <Btn full icon={UserPlus} onClick={handleAdd} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : "Grant access"}
        </Btn>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <ShieldCheck size={13} aria-hidden="true" /> Current staff
        </p>
        {loading && (
          <div className="flex justify-center py-6">
            <Loader2 size={16} className="animate-spin" color={GOLD} aria-hidden="true" />
          </div>
        )}
        {!loading && staff.length === 0 && <p className="text-[11px] text-stone-600 text-center py-4">Koi staff record nahi mila.</p>}
        {staff.map((s) => {
          const isMe = s.userId === myUserId;
          return (
            <div key={s.userId} className="rounded-xl p-3 flex items-center justify-between" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-stone-100 truncate">
                  {s.displayName || "Unnamed"} {isMe && <span className="text-[9px]" style={{ color: GOLD }}>(you)</span>}
                </p>
                <p className="text-[10px] text-stone-600 truncate font-mono">{s.userId}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={s.role}
                  disabled={isMe}
                  onChange={(e) => handleRoleChange(s.userId, e.target.value as StaffRole)}
                  className="text-[11px] px-2 py-1.5 rounded-lg disabled:opacity-50"
                  style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
                >
                  {ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id}
                    </option>
                  ))}
                </select>
                <button onClick={() => handleRemove(s.userId)} disabled={isMe} aria-label={`Remove ${s.displayName}`} className="disabled:opacity-30">
                  <Trash2 size={14} color={RED} />
                </button>
              </div>
            </div>
          );
        })}
        <p className="text-[10px] text-stone-600">You can't change your own role or remove yourself, to avoid accidentally losing access.</p>
      </div>
    </div>
  );
}
