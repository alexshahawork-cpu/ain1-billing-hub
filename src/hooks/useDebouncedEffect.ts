import { useEffect, useRef } from "react";

/**
 * Calls `callback` with the latest `value` after it stops changing for
 * `delayMs`. This is the mechanism behind every owner-panel auto-save:
 * the owner types/toggles something, local state updates immediately
 * (instant UI, per the "optimistic UI" requirement), and — once they
 * pause — the debounced effect below fires the actual save (to
 * localStorage always, and to Supabase when configured) with no button
 * to click and no risk of saving on every keystroke.
 */
export function useDebouncedEffect(value: unknown, callback: () => void | (() => void), delayMs = 600): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  const isFirstRun = useRef(true);

  useEffect(() => {
    // Skip the very first render — that's the initial load, not an edit.
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    let innerCleanup: void | (() => void);
    const id = setTimeout(() => {
      innerCleanup = callbackRef.current();
    }, delayMs);
    return () => {
      clearTimeout(id);
      if (typeof innerCleanup === "function") innerCleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, delayMs]);
}
