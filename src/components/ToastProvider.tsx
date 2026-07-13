import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, XCircle, Info } from "lucide-react";
import { CARD, BORDER, GOLD, RED } from "../constants/theme";

type ToastKind = "success" | "error" | "info";
interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  showToast: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const ICONS: Record<ToastKind, typeof CheckCircle2> = { success: CheckCircle2, error: XCircle, info: Info };
const COLORS: Record<ToastKind, string> = { success: "#4ade80", error: RED, info: GOLD };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const showToast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none" aria-live="polite">
        {toasts.map((t) => {
          const Icon = ICONS[t.kind];
          return (
            <div
              key={t.id}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full shadow-2xl animate-[ain1ToastIn_0.25s_ease]"
              style={{ background: CARD, border: `1px solid ${BORDER}` }}
            >
              <Icon size={14} color={COLORS[t.kind]} aria-hidden="true" />
              <span className="text-xs font-medium text-stone-100">{t.message}</span>
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes ain1ToastIn {
          from { opacity: 0; transform: translateY(-10px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

/** Returns { showToast }. Safe to call even outside <ToastProvider> (no-ops, logs a warning) so it never crashes a page. */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: (message: string) => console.warn("[AIN1 ChickenX] useToast called outside <ToastProvider>:", message),
    };
  }
  return ctx;
}
