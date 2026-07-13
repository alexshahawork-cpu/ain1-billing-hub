import { DEFAULT_DATA, DEFAULT_MUSIC, DEFAULT_WELCOME, DEFAULT_REWARD_RULES, DEFAULT_AI_SETTINGS, DEFAULT_ANALYTICS_SETTINGS } from "../constants/defaultData";
import { DEFAULT_THEME } from "../constants/theme";
import type { Advertisement, GamePrize, Place, Product, ShopData, CustomerNote } from "../types";

const DATA_KEY = "ain1-data";
const NOTES_KEY = "ain1-notes";

/**
 * localStorage is unavailable in some contexts (SSR, private-mode edge
 * cases, storage-disabled browsers). These helpers never throw — a
 * production app should degrade gracefully instead of crashing the UI.
 */
function isStorageAvailable(): boolean {
  try {
    const testKey = "__ain1_storage_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function normalizeProduct(p: Partial<Product>): Product {
  return {
    id: p.id || "p" + Date.now() + Math.random().toString(36).slice(2, 6),
    name: p.name || "",
    category: p.category || "leg",
    type: p.type || "retail",
    trend: p.trend || "flat",
    imgUrl: p.imgUrl || "",
    photos: Array.isArray(p.photos) ? p.photos : [],
    variants: Array.isArray(p.variants) ? p.variants : [],
    discountPercent: typeof p.discountPercent === "number" ? p.discountPercent : 0,
    discountLabel: p.discountLabel || "",
    infoText: p.infoText || "",
    wholesaleBreed: p.wholesaleBreed || "",
    wholesaleAgeWeeks: typeof p.wholesaleAgeWeeks === "number" ? p.wholesaleAgeWeeks : 0,
    wholesaleMinOrderKg: typeof p.wholesaleMinOrderKg === "number" ? p.wholesaleMinOrderKg : 0,
    wholesaleDeliveryAvailable: !!p.wholesaleDeliveryAvailable,
    wholesalePickupAvailable: !!p.wholesalePickupAvailable,
    wholesaleCertificateNote: p.wholesaleCertificateNote || "",
  };
}

function normalizePlace(p: Partial<Place>): Place {
  return {
    id: p.id || "pl" + Date.now() + Math.random().toString(36).slice(2, 6),
    name: p.name || "",
    area: p.area || "",
    desc: p.desc || "",
    historicalNote: p.historicalNote || "",
    imgUrl: p.imgUrl || "",
    photos: Array.isArray(p.photos) ? p.photos : [],
    infoText: p.infoText || "",
    sponsored: !!p.sponsored,
    phone: p.phone || "",
  };
}

function normalizeAd(a: Partial<Advertisement>): Advertisement {
  return {
    id: a.id || "a" + Date.now() + Math.random().toString(36).slice(2, 6),
    name: a.name || "",
    area: a.area || "",
    desc: a.desc || "",
    phone: a.phone || "",
    imgUrl: a.imgUrl || "",
    photos: Array.isArray(a.photos) ? a.photos : [],
    infoText: a.infoText || "",
  };
}

function normalizePrize(g: Partial<GamePrize>): GamePrize {
  return {
    id: g.id || "g" + Date.now() + Math.random().toString(36).slice(2, 6),
    label: g.label || "",
    weight: typeof g.weight === "number" ? g.weight : 1,
    rare: !!g.rare,
    type: g.type || "none",
    value: typeof g.value === "number" ? g.value : 0,
    appliesTo: g.appliesTo || "",
    icon: g.icon || "",
    color: g.color || "",
  };
}

/**
 * Deep-merges saved/partial data on top of DEFAULT_DATA so that fields
 * introduced in later app updates (theme, music, welcome, photo arrays,
 * discounts, etc.) are always present — even for a browser that saved
 * data with an older version of this app. Nothing ever crashes the UI
 * because of a "missing" field.
 */
function normalizeTradeCode(c: Partial<import("../types").TradeAccessCode>): import("../types").TradeAccessCode {
  return {
    id: c.id || "tc" + Date.now() + Math.random().toString(36).slice(2, 6),
    code: c.code || "",
    label: c.label || "",
    expiresAt: c.expiresAt || null,
    active: c.active !== false,
    createdAt: typeof c.createdAt === "number" ? c.createdAt : Date.now(),
  };
}

function normalizeBanner(b: Partial<import("../types").Banner>): import("../types").Banner {
  return {
    id: b.id || "bn" + Date.now() + Math.random().toString(36).slice(2, 6),
    title: b.title || "",
    subtitle: b.subtitle || "",
    imageUrl: b.imageUrl || "",
    bannerType: b.bannerType || "full_width",
    priority: typeof b.priority === "number" ? b.priority : 0,
    startsAt: b.startsAt || null,
    endsAt: b.endsAt || null,
    active: b.active !== false,
  };
}

export function normalizeShopData(raw: Partial<ShopData> | null | undefined): ShopData {
  const r = raw || {};
  return {
    shopInfo: { ...DEFAULT_DATA.shopInfo, ...(r.shopInfo || {}) },
    products: Array.isArray(r.products) && r.products.length > 0 ? r.products.map(normalizeProduct) : DEFAULT_DATA.products,
    ads: Array.isArray(r.ads) ? r.ads.map(normalizeAd) : DEFAULT_DATA.ads,
    places: Array.isArray(r.places) ? r.places.map(normalizePlace) : DEFAULT_DATA.places,
    gamePrizes: Array.isArray(r.gamePrizes) && r.gamePrizes.length > 0 ? r.gamePrizes.map(normalizePrize) : DEFAULT_DATA.gamePrizes,
    spinCount: typeof r.spinCount === "number" ? r.spinCount : 0,
    theme: { ...DEFAULT_THEME, ...(r.theme || {}) },
    music: { ...DEFAULT_MUSIC, ...(r.music || {}) },
    welcome: { ...DEFAULT_WELCOME, ...(r.welcome || {}) },
    rewardRules: { ...DEFAULT_REWARD_RULES, ...(r.rewardRules || {}) },
    tradeAccessCodes: Array.isArray(r.tradeAccessCodes) ? r.tradeAccessCodes.map(normalizeTradeCode) : [],
    aiSettings: { ...DEFAULT_AI_SETTINGS, ...(r.aiSettings || {}) },
    banners: Array.isArray(r.banners) ? r.banners.map(normalizeBanner) : [],
    analyticsSettings: { ...DEFAULT_ANALYTICS_SETTINGS, ...(r.analyticsSettings || {}) },
  };
}

export function loadData(): ShopData {
  if (!isStorageAvailable()) return DEFAULT_DATA;
  try {
    const raw = window.localStorage.getItem(DATA_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw);
    return normalizeShopData(parsed);
  } catch (err) {
    console.error("Failed to load shop data from storage, using defaults.", err);
    return DEFAULT_DATA;
  }
}

export function persistData(data: ShopData): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error("Failed to save shop data to storage. It may be full — try removing some photos.", err);
    return false;
  }
}

export function loadNotes(): CustomerNote[] {
  if (!isStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to load customer notes from storage.", err);
    return [];
  }
}

export function persistNotes(notes: CustomerNote[]): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    return true;
  } catch (err) {
    console.error("Failed to save customer notes to storage.", err);
    return false;
  }
}
