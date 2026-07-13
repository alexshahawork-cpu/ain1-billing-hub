import { useRegisterSW } from "virtual:pwa-register/react";
import { RefreshCw, X } from "lucide-react";
import { GOLD, CARD, BORDER } from "../constants/theme";

/**
 * Directly addresses "I deployed new code but the app still shows the old
 * version": instead of silently waiting for the browser to eventually pick
 * up a new service worker, this shows an explicit banner the moment a new
 * build is detected, and force-activates it on tap — no more guessing
 * whether a deploy actually took effect.
 */
export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Poll for a new version every hour while the app is open, in
      // addition to the check that already happens on every full reload.
      if (registration) {
        setInterval(() => registration.update(), 60 * 60 * 1000);
      }
    },
    onRegisterError(error) {
      console.error("[AIN1 ChickenX] Service worker registration failed.", error);
    },
  });

  if (!needRefresh) return null;

  return (
    <div
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-sm rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl"
      style={{ background: CARD, border: `1px solid ${BORDER}` }}
      role="status"
    >
      <RefreshCw size={16} color={GOLD} className="shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-stone-100">New version available</p>
        <p className="text-[10px] text-stone-500">Tap refresh to load the latest update.</p>
      </div>
      <button
        onClick={() => updateServiceWorker(true)}
        className="text-xs font-bold px-3 py-1.5 rounded-lg shrink-0"
        style={{ background: GOLD, color: "#1a1a1a" }}
      >
        Refresh
      </button>
      <button onClick={() => setNeedRefresh(false)} aria-label="Dismiss" className="shrink-0">
        <X size={14} color="#6b6459" />
      </button>
    </div>
  );
}
