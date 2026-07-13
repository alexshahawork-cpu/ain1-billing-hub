import { useState } from "react";
import { Building2, Plus, Trash2 } from "lucide-react";
import { CARD, BORDER, GOLD, RED, INPUT_BG } from "../../../constants/theme";
import { Field, Btn } from "../../ui";
import PhotoManager from "../PhotoManager";
import type { Business, BusinessCategory, BusinessDirectoryData } from "../../../types";

interface DirectorySectionProps {
  data: BusinessDirectoryData;
  update: (patch: Partial<BusinessDirectoryData>) => void;
}

const EMPTY_BIZ: Omit<Business, "id"> & { id: string | null } = {
  id: null,
  categoryId: "",
  name: "",
  logoUrl: "",
  coverUrl: "",
  gallery: [],
  description: "",
  phone: "",
  whatsapp: "",
  website: "",
  mapsUrl: "",
  latitude: null,
  longitude: null,
  openingTime: "",
  closingTime: "",
  facilities: [],
  featured: false,
  verified: false,
  trending: false,
  sponsored: false,
  active: true,
};

export default function DirectorySection({ data, update }: DirectorySectionProps) {
  const [newCatName, setNewCatName] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("");
  const [bf, setBf] = useState(EMPTY_BIZ);
  const [facilitiesStr, setFacilitiesStr] = useState("");

  const addCategory = () => {
    if (!newCatName.trim()) return;
    const cat: BusinessCategory = { id: "bc" + Date.now(), name: newCatName.trim(), icon: newCatIcon.trim(), sortOrder: data.categories.length };
    update({ categories: [...data.categories, cat] });
    setNewCatName("");
    setNewCatIcon("");
  };

  const removeCategory = (id: string) => update({ categories: data.categories.filter((c) => c.id !== id) });

  const saveBusiness = () => {
    if (!bf.name || !bf.categoryId) return;
    const facilities = facilitiesStr.split(",").map((f) => f.trim()).filter(Boolean);
    const newBiz: Business = { ...bf, id: bf.id || "biz" + Date.now(), facilities };
    update({ businesses: bf.id ? data.businesses.map((b) => (b.id === bf.id ? newBiz : b)) : [...data.businesses, newBiz] });
    setBf(EMPTY_BIZ);
    setFacilitiesStr("");
  };

  const editBusiness = (b: Business) => {
    setBf(b);
    setFacilitiesStr(b.facilities.join(", "));
  };

  const removeBusiness = (id: string) => update({ businesses: data.businesses.filter((b) => b.id !== id) });

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">Categories</p>
        <div className="flex flex-wrap gap-1.5">
          {data.categories.map((c) => (
            <span key={c.id} className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-full" style={{ background: "#1D1A1F", border: `1px solid ${BORDER}` }}>
              {c.icon} {c.name}
              <button onClick={() => removeCategory(c.id)} aria-label={`Remove ${c.name} category`}>
                <Trash2 size={10} color={RED} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={newCatIcon}
            onChange={(e) => setNewCatIcon(e.target.value)}
            placeholder="🏪"
            className="w-14 px-2 py-2.5 rounded-lg text-sm text-center outline-none"
            style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
            aria-label="Category icon (emoji)"
          />
          <div className="flex-1">
            <Field placeholder="New category name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
          </div>
          <button onClick={addCategory} aria-label="Add category" className="px-3 rounded-lg" style={{ background: "#17151A", border: `1px solid ${BORDER}` }}>
            <Plus size={16} color={GOLD} />
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-4 space-y-2.5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase">{bf.id ? "Edit business" : "Add business"}</p>
        <Field placeholder="Business name" value={bf.name} onChange={(e) => setBf({ ...bf, name: e.target.value })} />
        <select
          value={bf.categoryId}
          onChange={(e) => setBf({ ...bf, categoryId: e.target.value })}
          className="w-full px-3 py-2.5 rounded-lg text-sm"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        >
          <option value="">Choose category...</option>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
        <PhotoManager label="Logo" photos={bf.logoUrl ? [bf.logoUrl] : []} onChange={(p) => setBf({ ...bf, logoUrl: p[0] || "" })} max={1} />
        <PhotoManager label="Cover photo" photos={bf.coverUrl ? [bf.coverUrl] : []} onChange={(p) => setBf({ ...bf, coverUrl: p[0] || "" })} max={1} />
        <PhotoManager label="Gallery" photos={bf.gallery} onChange={(p) => setBf({ ...bf, gallery: p })} max={8} />
        <textarea
          value={bf.description}
          onChange={(e) => setBf({ ...bf, description: e.target.value })}
          placeholder="Description"
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
          style={{ background: INPUT_BG, border: `1px solid ${BORDER}`, color: "#F2EDE4" }}
        />
        <div className="grid grid-cols-2 gap-2">
          <Field placeholder="Phone" value={bf.phone} onChange={(e) => setBf({ ...bf, phone: e.target.value })} />
          <Field placeholder="WhatsApp number" value={bf.whatsapp} onChange={(e) => setBf({ ...bf, whatsapp: e.target.value })} />
          <Field placeholder="Website (optional)" value={bf.website} onChange={(e) => setBf({ ...bf, website: e.target.value })} />
          <Field placeholder="Google Maps link" value={bf.mapsUrl} onChange={(e) => setBf({ ...bf, mapsUrl: e.target.value })} />
          <Field placeholder="Opening time e.g. 9:00 AM" value={bf.openingTime} onChange={(e) => setBf({ ...bf, openingTime: e.target.value })} />
          <Field placeholder="Closing time e.g. 10:00 PM" value={bf.closingTime} onChange={(e) => setBf({ ...bf, closingTime: e.target.value })} />
        </div>
        <Field label="Facilities (comma separated)" placeholder="Parking, AC, Home delivery" value={facilitiesStr} onChange={(e) => setFacilitiesStr(e.target.value)} />
        <div className="grid grid-cols-2 gap-1.5">
          {(["featured", "verified", "trending", "sponsored", "active"] as const).map((flag) => (
            <label key={flag} className="flex items-center gap-2 text-xs text-stone-400 capitalize">
              <input type="checkbox" checked={bf[flag]} onChange={(e) => setBf({ ...bf, [flag]: e.target.checked })} /> {flag}
            </label>
          ))}
        </div>
        <Btn full icon={Building2} onClick={saveBusiness}>
          {bf.id ? "Update" : "Add"} business
        </Btn>
      </div>

      {data.businesses.map((b) => {
        const cat = data.categories.find((c) => c.id === b.categoryId);
        return (
          <div key={b.id} className="rounded-xl p-3 flex justify-between items-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <div>
              <p className="text-sm font-semibold text-stone-100">
                {b.name} {b.featured && <span className="text-[9px]" style={{ color: GOLD }}>★ featured</span>}
              </p>
              <p className="text-xs text-stone-500">{cat ? `${cat.icon} ${cat.name}` : "No category"}</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => editBusiness(b)} className="text-[11px] text-stone-400 underline">
                Edit
              </button>
              <button onClick={() => removeBusiness(b.id)} aria-label={`Delete ${b.name}`}>
                <Trash2 size={14} color={RED} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
