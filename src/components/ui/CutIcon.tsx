import { GOLD } from "../../constants/theme";
import type { ProductCategory } from "../../types";

const PATHS: Record<ProductCategory, string> = {
  leg: "M12 4 Q20 6 18 16 Q16 26 10 28 Q6 29 5 25 Q4 20 8 18 Q6 14 9 10 Q7 6 12 4 Z",
  boneless: "M12 4 Q20 6 18 16 Q16 26 10 28 Q6 29 5 25 Q4 20 8 18 Q6 14 9 10 Q7 6 12 4 Z",
  curry: "M6 8 L26 8 L26 14 L6 14 Z M6 18 L26 18 L26 24 L6 24 Z",
  breast: "M16 5 C24 5 27 12 24 20 C21 27 11 27 8 20 C5 12 8 5 16 5 Z",
  whole: "M16 4 C24 4 27 12 25 18 C23 24 20 28 16 28 C12 28 9 24 7 18 C5 12 8 4 16 4 Z",
  wings: "M16 16 C10 8 4 8 3 12 C2 16 8 18 12 17 C8 20 4 24 6 27 C8 29 13 24 16 18 C19 24 24 29 26 27 C28 24 24 20 20 17 C24 18 30 16 29 12 C28 8 22 8 16 16 Z",
};

interface CutIconProps {
  category: ProductCategory;
}

export default function CutIcon({ category }: CutIconProps) {
  return (
    <svg viewBox="0 0 32 32" className="w-8 h-8" role="img" aria-label={`${category} cut icon`}>
      <path d={PATHS[category] || PATHS.leg} fill="none" stroke={GOLD} strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
