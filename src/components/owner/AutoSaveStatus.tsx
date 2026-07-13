import { Loader2, CheckCircle2 } from "lucide-react";
import { GOLD } from "../../constants/theme";

export type AutoSaveState = "idle" | "saving" | "saved";

/** Replaces manual "Save" buttons throughout the Owner Panel — every field auto-saves a
 * moment after the owner stops typing/toggling it (see useDebouncedEffect.ts), and this
 * just shows the current status so the owner always knows nothing is lost. */
export default function AutoSaveStatus({ state }: { state: AutoSaveState }) {
  if (state === "idle") return null;
  return (
    <p className="text-[11px] flex items-center gap-1.5" style={{ color: state === "saved" ? "#4ade80" : GOLD }} role="status">
      {state === "saving" ? (
        <>
          <Loader2 size={11} className="animate-spin" aria-hidden="true" /> Saving...
        </>
      ) : (
        <>
          <CheckCircle2 size={11} aria-hidden="true" /> Saved — synced everywhere
        </>
      )}
    </p>
  );
}
