import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CARD, BORDER, INPUT_BG, RED } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import PhotoManager from "../PhotoManager";
import ProductCard from "../../ProductCard";
import type { LangStrings, Product, ProductCategory, ProductType, ShopData, Trend } from "../../../types";

interface ProductsSectionProps {
  t: LangStrings;
  data: ShopData;
  update: (patch: Partial<ShopData>) => void;
}

interface ProductForm {
  id: string | null;
  name: string;
  category: ProductCategory;
  type: ProductType;
  trend: Trend;
  imgUrl: string;
  photos: string[];
  variantsStr: string;
  discountPercent: number;
  discountLabel: string;
  infoText: string;
  wholesaleBreed: string;
  wholesaleAgeWeeks: number;
  wholesaleMinOrderKg: number;
  wholesaleDeliveryAvailable: boolean;
  wholesalePickupAvailable: boolean;
  wholesaleCertificateNote: string;
}

const EMPTY_FORM: ProductForm = {
  id: null,
  name: "",
  category: "leg",
  type: "retail",
  trend: "flat",
  imgUrl: "",
  photos: [],
  variantsStr: "1kg:240:20",
  discountPercent: 0,
  discountLabel: "",
  infoText: "",
  wholesaleBreed: "",
  wholesaleAgeWeeks: 0,
  wholesaleMinOrderKg: 0,
  wholesaleDeliveryAvailable: false,
  wholesalePickupAvailable: false,
  wholesaleCertificateNote: "",
};
const CATEGORIES: ProductCategory[] = ["leg", "boneless", "curry", "breast", "whole", "wings"];

export default function ProductsSection({ t, data, update }: ProductsSectionProps) {
  const [pf, setPf] = useState<ProductForm>(EMPTY_FORM);

  const saveProduct = () => {
    if (!pf.name) return;
    const variants = pf.variantsStr
      .split(",")
      .map((s) => {
        const [label, price, qty] = s.split(":");
        return { label: (label || "").trim(), price: Number(price) || 0, qty: Number(qty) || 0 };
      })
      .filter((v) => v.label);

    const newP: Product = {
      id: pf.id || "p" + Date.now(),
      name: pf.name,
      category: pf.category,
      type: pf.type,
      trend: pf.trend,
      imgUrl: pf.imgUrl,
      photos: pf.photos,
      variants,
      discountPercent: Number(pf.discountPercent) || 0,
      discountLabel: pf.discountLabel,
      infoText: pf.infoText,
      wholesaleBreed: pf.wholesaleBreed,
      wholesaleAgeWeeks: Number(pf.wholesaleAgeWeeks) || 0,
      wholesaleMinOrderKg: Number(pf.wholesaleMinOrderKg) || 0,
      wholesaleDeliveryAvailable: pf.wholesaleDeliveryAvailable,
      wholesalePickupAvailable: pf.wholesalePickupAvailable,
      wholesaleCertificateNote: pf.wholesaleCertificateNote,
    };
    update({ products: pf.id ? data.products.map((p) => (p.id === pf.id ? newP : p)) : [...data.products, newP] });
    setPf(EMPTY_FORM);
  };

  const editProduct = (p: Product) =>
    setPf({
      id: p.id,
      name: p.name,
      category: p.category,
      type: p.type,
      trend: p.trend,
      imgUrl: p.imgUrl || "",
      photos: p.photos || [],
      variantsStr: p.variants.map((v) => `${v.label}:${v.price}:${v.qty}`).join(","),
      discountPercent: p.discountPercent || 0,
      discountLabel: p.discountLabel || "",
      infoText: p.infoText || "",
      wholesaleBreed: p.wholesaleBreed || "",
      wholesaleAgeWeeks: p.wholesaleAgeWeeks || 0,
      wholesaleMinOrderKg: p.wholesaleMinOrderKg || 0,
      wholesaleDeliveryAvailable: !!p.wholesaleDeliveryAvailable,
      wholesalePickupAvailable: !!p.wholesalePickupAvailable,
      wholesaleCertificateNote: p.wholesaleCertificateNote || "",
    });

  const removeProduct = (id: string) => update({ products: data.products.filter((x) => x.id !== id) });

  return (
    <>
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">{pf.id ? "Edit product" : "Add product"}</p>
        <Field placeholder="Product name" value={pf.name} onChange={(e) => setPf({ ...pf, name: e.target.value })} />
        <div className="flex gap-2">
          <select
            value={pf.category}
            onChange={(e) => setPf({ ...pf, category: e.target.value as ProductCategory })}
            className="flex-1 px-3 py-2.5 rounded-lg text-sm"
            style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={pf.type}
            onChange={(e) => setPf({ ...pf, type: e.target.value as ProductType })}
            className="flex-1 px-3 py-2.5 rounded-lg text-sm"
            style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
          >
            <option value="retail">Retail</option>
            <option value="wholesale">Wholesale</option>
          </select>
        </div>
        <select
          value={pf.trend}
          onChange={(e) => setPf({ ...pf, trend: e.target.value as Trend })}
          className="w-full px-3 py-2.5 rounded-lg text-sm"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        >
          <option value="flat">Steady</option>
          <option value="up">Rising</option>
          <option value="down">Falling</option>
        </select>
        <PhotoManager label="Photo gallery (first photo becomes the thumbnail; tap to see all + info)" photos={pf.photos} onChange={(photos) => setPf({ ...pf, photos })} />
        <Field
          label="Weights: label:price:qty (comma separated)"
          placeholder="1kg:240:20,500g:125:10"
          value={pf.variantsStr}
          onChange={(e) => setPf({ ...pf, variantsStr: e.target.value })}
        />
        <div className="flex gap-2">
          <Field
            label="Discount %"
            type="number"
            min={0}
            max={90}
            value={pf.discountPercent}
            onChange={(e) => setPf({ ...pf, discountPercent: Number(e.target.value) })}
          />
          <Field
            label="Discount badge text (optional)"
            placeholder="e.g. Today's special"
            value={pf.discountLabel}
            onChange={(e) => setPf({ ...pf, discountLabel: e.target.value })}
          />
        </div>
        <label htmlFor="product-info" className="text-[11px] text-stone-500 block">
          Detail info (shown in the popup — freshness, origin, cut notes...)
        </label>
        <textarea
          id="product-info"
          value={pf.infoText}
          onChange={(e) => setPf({ ...pf, infoText: e.target.value })}
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        {pf.type === "wholesale" && (
          <div className="rounded-xl p-3 space-y-2.5" style={{ background: "#17151A", border: `1px solid ${BORDER}` }}>
            <p className="text-[11px] font-semibold text-stone-400 uppercase">Wholesale / B2B listing details</p>
            <div className="grid grid-cols-2 gap-2">
              <Field placeholder="Breed (e.g. Broiler)" value={pf.wholesaleBreed} onChange={(e) => setPf({ ...pf, wholesaleBreed: e.target.value })} />
              <Field
                label="Age (weeks)"
                type="number"
                value={pf.wholesaleAgeWeeks}
                onChange={(e) => setPf({ ...pf, wholesaleAgeWeeks: Number(e.target.value) })}
              />
            </div>
            <Field
              label="Minimum order (kg)"
              type="number"
              value={pf.wholesaleMinOrderKg}
              onChange={(e) => setPf({ ...pf, wholesaleMinOrderKg: Number(e.target.value) })}
            />
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-xs text-stone-400">
                <input
                  type="checkbox"
                  checked={pf.wholesaleDeliveryAvailable}
                  onChange={(e) => setPf({ ...pf, wholesaleDeliveryAvailable: e.target.checked })}
                />{" "}
                Delivery available
              </label>
              <label className="flex items-center gap-2 text-xs text-stone-400">
                <input
                  type="checkbox"
                  checked={pf.wholesalePickupAvailable}
                  onChange={(e) => setPf({ ...pf, wholesalePickupAvailable: e.target.checked })}
                />{" "}
                Pickup available
              </label>
            </div>
            <Field
              label="Certificate / quality note (optional)"
              placeholder="e.g. FSSAI certified, vet-checked batch"
              value={pf.wholesaleCertificateNote}
              onChange={(e) => setPf({ ...pf, wholesaleCertificateNote: e.target.value })}
            />
          </div>
        )}
        <Btn full icon={Plus} onClick={saveProduct}>
          {pf.id ? "Update" : "Add"} product
        </Btn>
      </div>
      <div className="space-y-2">
        {data.products.map((p) => (
          <div key={p.id} className="flex gap-2 items-start">
            <div className="flex-1">
              <ProductCard p={p} t={t} />
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button onClick={() => editProduct(p)} className="text-[11px] text-stone-400 underline">
                Edit
              </button>
              <button onClick={() => removeProduct(p.id)} aria-label={`Delete ${p.name}`}>
                <Trash2 size={14} color={RED} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
