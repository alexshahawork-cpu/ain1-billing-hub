import type { Business, BusinessCategory } from "../types";

export function dbToBusinessCategory(r: any): BusinessCategory {
  return { id: r.id, name: r.name, icon: r.icon || "", sortOrder: Number(r.sort_order) || 0 };
}

export function businessCategoryToDb(c: BusinessCategory, sortOrder = 0) {
  return { id: c.id, name: c.name, icon: c.icon, sort_order: sortOrder };
}

export function dbToBusiness(r: any): Business {
  return {
    id: r.id,
    categoryId: r.category_id || "",
    name: r.name,
    logoUrl: r.logo_url || "",
    coverUrl: r.cover_url || "",
    gallery: Array.isArray(r.gallery) ? r.gallery : [],
    description: r.description || "",
    phone: r.phone || "",
    whatsapp: r.whatsapp || "",
    website: r.website || "",
    mapsUrl: r.maps_url || "",
    latitude: r.latitude ?? null,
    longitude: r.longitude ?? null,
    openingTime: r.opening_time || "",
    closingTime: r.closing_time || "",
    facilities: Array.isArray(r.facilities) ? r.facilities : [],
    featured: !!r.featured,
    verified: !!r.verified,
    trending: !!r.trending,
    sponsored: !!r.sponsored,
    active: r.active !== false,
  };
}

export function businessToDb(b: Business) {
  return {
    id: b.id,
    category_id: b.categoryId || null,
    name: b.name,
    logo_url: b.logoUrl,
    cover_url: b.coverUrl,
    gallery: b.gallery,
    description: b.description,
    phone: b.phone,
    whatsapp: b.whatsapp,
    website: b.website,
    maps_url: b.mapsUrl,
    latitude: b.latitude,
    longitude: b.longitude,
    opening_time: b.openingTime,
    closing_time: b.closingTime,
    facilities: b.facilities,
    featured: b.featured,
    verified: b.verified,
    trending: b.trending,
    sponsored: b.sponsored,
    active: b.active,
  };
}
