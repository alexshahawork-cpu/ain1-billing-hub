import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { GOLD, RED } from "../../constants/theme";

interface BtnProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  children: ReactNode;
  kind?: "gold" | "red" | "ghost";
  full?: boolean;
  icon?: LucideIcon;
}

export default function Btn({ children, kind = "gold", full, disabled, icon: Icon, ...rest }: BtnProps) {
  const bg = kind === "gold" ? GOLD : kind === "red" ? RED : "#2b2620";
  const color = kind === "ghost" ? "#F2EDE4" : kind === "gold" ? "#1a1a1a" : "#fff";
  return (
    <button
      {...rest}
      disabled={disabled}
      className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-sm transition-opacity active:opacity-80 disabled:cursor-not-allowed ${full ? "w-full" : ""}`}
      style={{ background: disabled ? "#3a3530" : bg, color: disabled ? "#8a8378" : color }}
    >
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </button>
  );
}
