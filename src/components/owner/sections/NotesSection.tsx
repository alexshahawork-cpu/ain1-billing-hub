import { CARD, BORDER } from "../../../constants/theme";
import type { CustomerNote } from "../../../types";

interface NotesSectionProps {
  notes: CustomerNote[];
}

export default function NotesSection({ notes }: NotesSectionProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-stone-400 uppercase">Customer submitted details</p>
      {notes.length === 0 && <p className="text-xs text-stone-500">Abhi tak koi customer ne apni detail submit nahi ki.</p>}
      {notes
        .slice()
        .reverse()
        .map((n, i) => (
          <div key={i} className="rounded-xl p-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <p className="text-sm font-semibold text-stone-100">
              {n.name} {n.phone && <span className="text-xs text-stone-500">· {n.phone}</span>}
            </p>
            {n.note && <p className="text-xs text-stone-400 mt-1">{n.note}</p>}
            <p className="text-[10px] text-stone-600 mt-1">{new Date(n.ts).toLocaleString()}</p>
          </div>
        ))}
    </div>
  );
}
