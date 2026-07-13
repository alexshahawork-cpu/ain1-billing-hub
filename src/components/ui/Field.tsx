import { useId, type InputHTMLAttributes } from "react";
import { BORDER, INPUT_BG } from "../../constants/theme";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export default function Field({ label, id, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="text-[11px] text-stone-500 block">
          {label}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
        style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
      />
    </div>
  );
}
