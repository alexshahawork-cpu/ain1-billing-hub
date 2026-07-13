import { MapPin, ShoppingCart } from "lucide-react";
import ProductCard from "../components/ProductCard";
import BannerCarousel from "../components/BannerCarousel";
import { Btn } from "../components/ui";
import type { LangStrings, ShopData } from "../types";

interface ShopPageProps {
  t: LangStrings;
  data: ShopData;
}

export default function ShopPage({ t, data }: ShopPageProps) {
  const list = data.products.filter((p) => p.type === "retail");
  const upiHref = `upi://pay?pa=${encodeURIComponent(data.shopInfo.upiId)}&pn=${encodeURIComponent(data.shopInfo.name)}&cu=INR`;

  return (
    <div className="px-4 pt-4 pb-24 space-y-4">
      <BannerCarousel banners={data.banners} />

      <div className="rounded-2xl p-4" style={{ background: "linear-gradient(135deg, #1a1214, #0F0D10)", border: "1px solid #2b1f22" }}>
        <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: "#D4AF37" }}>
          {t.freshToday}
        </p>
        <h2 className="text-lg font-bold text-stone-100 mt-1">{data.shopInfo.name}</h2>
        <p className="text-xs text-stone-500 flex items-center gap-1 mt-1">
          <MapPin size={11} aria-hidden="true" /> {data.shopInfo.address}
        </p>
      </div>

      {list.length === 0 ? (
        <p className="text-xs text-stone-500 text-center py-8">Abhi koi product available nahi hai.</p>
      ) : (
        <div className="space-y-2.5">
          {list.map((p) => (
            <ProductCard key={p.id} p={p} t={t} />
          ))}
        </div>
      )}

      <a href={upiHref} className="block" aria-label={t.payUpi}>
        <Btn full icon={ShoppingCart}>
          {t.payUpi}
        </Btn>
      </a>
    </div>
  );
}
