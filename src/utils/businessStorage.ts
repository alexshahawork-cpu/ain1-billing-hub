import { DEFAULT_BUSINESS_DATA } from "../constants/defaultBusinessData";
import type { Business, BusinessCategory, BusinessDirectoryData } from "../types";

const KEY = "ain1-business-directory";

function isStorageAvailable(): boolean {
  try {
    const k = "__ain1_storage_test__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

function normalizeCategory(c: Partial<BusinessCategory>): BusinessCategory {
  return {
    id: c.id || "bc" + Date.now() + Math.random().toString(36).slice(2, 6),
    name: c.name || "",
    icon: c.icon || "",
    sortOrder: typeof c.sortOrder === "number" ? c.sortOrder : 0,
  };
}

function normalizeBusiness(b: Partial<Business>): Business {
  return {
    id: b.id || "biz" + Date.now() + Math.random().toString(36).slice(2, 6),
    categoryId: b.categoryId || "",
    name: b.name || "",
    logoUrl: b.logoUrl || "",
    coverUrl: b.coverUrl || "",
    gallery: Array.isArray(b.gallery) ? b.gallery : [],
    description: b.description || "",
    phone: b.phone || "",
    whatsapp: b.whatsapp || "",
    website: b.website || "",
    mapsUrl: b.mapsUrl || "",
    latitude: typeof b.latitude === "number" ? b.latitude : null,
    longitude: typeof b.longitude === "number" ? b.longitude : null,
    openingTime: b.openingTime || "",
    closingTime: b.closingTime || "",
    facilities: Array.isArray(b.facilities) ? b.facilities : [],
    featured: !!b.featured,
    verified: !!b.verified,
    trending: !!b.trending,
    sponsored: !!b.sponsored,
    active: b.active !== false,
  };
}

export function normalizeBusinessData(raw: Partial<BusinessDirectoryData> | null | undefined): BusinessDirectoryData {
  const r = raw || {};
  return {
    categories: Array.isArray(r.categories) && r.categories.length > 0 ? r.categories.map(normalizeCategory) : DEFAULT_BUSINESS_DATA.categories,
    businesses: Array.isArray(r.businesses) ? r.businesses.map(normalizeBusiness) : DEFAULT_BUSINESS_DATA.businesses,
  };
}

export function loadBusinessData(): BusinessDirectoryData {
  if (!isStorageAvailable()) return DEFAULT_BUSINESS_DATA;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_BUSINESS_DATA;
    return normalizeBusinessData(JSON.parse(raw));
  } catch (err) {
    console.error("Failed to load business directory from storage, using defaults.", err);
    return DEFAULT_BUSINESS_DATA;
  }
}

export function persistBusinessData(data: BusinessDirectoryData): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error("Failed to save business directory to storage.", err);
    return false;
  }
}
