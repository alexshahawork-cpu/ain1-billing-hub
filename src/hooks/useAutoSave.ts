import { useState } from "react";
import { useDebouncedEffect } from "./useDebouncedEffect";
import type { AutoSaveState } from "../components/owner/AutoSaveStatus";

/**
 * Watches `value`; `delayMs` after it stops changing, calls `onSave(value)`
 * and briefly shows a "Saving... -> Saved" status. This is the core of the
 * Owner Panel's auto-save architecture — no section needs its own manual
 * "Save" button or its own debounce logic.
 */
export function useAutoSave<T>(value: T, onSave: (value: T) => void, delayMs = 700): AutoSaveState {
  const [state, setState] = useState<AutoSaveState>("idle");

  useDebouncedEffect(
    value,
    () => {
      setState("saving");
      onSave(value);
      const savedTimer = setTimeout(() => setState("saved"), 350);
      const idleTimer = setTimeout(() => setState("idle"), 2600);
      return () => {
        clearTimeout(savedTimer);
        clearTimeout(idleTimer);
      };
    },
    delayMs
  );

  return state;
}
