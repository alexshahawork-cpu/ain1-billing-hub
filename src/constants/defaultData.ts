import type { ShopData } from "../types";
import { DEFAULT_THEME } from "./theme";

export const DEFAULT_MUSIC: ShopData["music"] = {
  enabled: false,
  url: "",
  label: "",
  autoplay: false,
  loop: true,
  volume: 0.5,
};

export const DEFAULT_WELCOME: ShopData["welcome"] = {
  headline: "",
  subtext: "",
  logoImageUrl: "",
  bgImageUrl: "",
  bgVideoUrl: "",
};

export const DEFAULT_REWARD_RULES: ShopData["rewardRules"] = {
  pointsPerRupee: 1,
  redeemPointsPerRupee: 10,
  minRedeemPoints: 100,
  maxRedeemPoints: 1000,
  dailyPointCap: 200,
  active: true,
};

export const DEFAULT_AI_SETTINGS: ShopData["aiSettings"] = {
  provider: "anthropic",
  model: "claude-sonnet-4-6",
  temperature: 0.7,
  maxTokens: 1000,
  systemPromptRecipe:
    "You are a helpful cooking assistant for an Indian chicken shop's customers. Help with chicken/fish/egg/seafood recipes, cooking tips, storage tips, and food safety. Keep answers concise, practical, and in a friendly Hinglish tone when appropriate.",
  systemPromptTrade:
    "You are a chicken trade/business assistant for retail shop owners and poultry retailers in India. Answer concisely and practically about poultry farming, storage, wholesale purchasing, and business planning.",
  enabled: true,
};

export const DEFAULT_ANALYTICS_SETTINGS: ShopData["analyticsSettings"] = {
  gaMeasurementId: "",
  clarityProjectId: "",
  enabled: false,
};

export const DEFAULT_DATA: ShopData = {
  shopInfo: {
    name: "AIN1 ChickenX",
    address: "Near Bus Stand, Vengurla, Sindhudurg, Maharashtra",
    phone: "9876543210",
    email: "ain1chicken@gmail.com",
    upiId: "ain1chicken@okaxis",
    ownerPin: "AIN1ChickenX",
    tradePin: "trade123",
    bgImage: "",
    logoText: "AIN1",
  },
  products: [
    { id: "p1", name: "Leg Piece (Bone-in)", category: "leg", type: "retail", trend: "up", imgUrl: "", photos: [], variants: [{ label: "1kg", price: 240, qty: 20 }, { label: "500g", price: 125, qty: 15 }], discountPercent: 0, discountLabel: "", infoText: "Farm-fresh bone-in leg piece, cut daily on-site for maximum tenderness and flavour." , wholesaleBreed: "", wholesaleAgeWeeks: 0, wholesaleMinOrderKg: 0, wholesaleDeliveryAvailable: false, wholesalePickupAvailable: false, wholesaleCertificateNote: "", },
    { id: "p2", name: "Leg Piece (Boneless)", category: "boneless", type: "retail", trend: "down", imgUrl: "", photos: [], variants: [{ label: "1kg", price: 320, qty: 10 }, { label: "500g", price: 165, qty: 8 }], discountPercent: 10, discountLabel: "Today's special", infoText: "Skinless, boneless leg meat — ready straight for curry, tikka or grilling." , wholesaleBreed: "", wholesaleAgeWeeks: 0, wholesaleMinOrderKg: 0, wholesaleDeliveryAvailable: false, wholesalePickupAvailable: false, wholesaleCertificateNote: "", },
    { id: "p3", name: "Curry Cut (Bone-in)", category: "curry", type: "retail", trend: "flat", imgUrl: "", photos: [], variants: [{ label: "1kg", price: 220, qty: 25 }, { label: "1.5kg", price: 325, qty: 12 }], discountPercent: 0, discountLabel: "", infoText: "Classic mixed curry-cut pieces, perfect for everyday home-style gravy." , wholesaleBreed: "", wholesaleAgeWeeks: 0, wholesaleMinOrderKg: 0, wholesaleDeliveryAvailable: false, wholesalePickupAvailable: false, wholesaleCertificateNote: "", },
    { id: "p4", name: "Whole Chicken", category: "whole", type: "retail", trend: "flat", imgUrl: "", photos: [], variants: [{ label: "1kg", price: 200, qty: 15 }, { label: "750g", price: 155, qty: 10 }], discountPercent: 0, discountLabel: "", infoText: "Farm-fresh whole chicken, cleaned and dressed to order." , wholesaleBreed: "", wholesaleAgeWeeks: 0, wholesaleMinOrderKg: 0, wholesaleDeliveryAvailable: false, wholesalePickupAvailable: false, wholesaleCertificateNote: "", },
    { id: "p7", name: "Bulk Leg Piece (50kg+)", category: "leg", type: "wholesale", trend: "down", imgUrl: "", photos: [], variants: [{ label: "per kg", price: 205, qty: 500 }], discountPercent: 0, discountLabel: "", infoText: "Bulk-rate leg piece for hotels, resellers and caterers. Minimum order 50kg.", wholesaleBreed: "Broiler", wholesaleAgeWeeks: 6, wholesaleMinOrderKg: 50, wholesaleDeliveryAvailable: true, wholesalePickupAvailable: true, wholesaleCertificateNote: "" },
    { id: "p8", name: "Bulk Curry Cut (50kg+)", category: "curry", type: "wholesale", trend: "flat", imgUrl: "", photos: [], variants: [{ label: "per kg", price: 190, qty: 400 }], discountPercent: 0, discountLabel: "", infoText: "Bulk-rate curry cut for hotels, resellers and caterers. Minimum order 50kg.", wholesaleBreed: "Broiler", wholesaleAgeWeeks: 6, wholesaleMinOrderKg: 50, wholesaleDeliveryAvailable: true, wholesalePickupAvailable: false, wholesaleCertificateNote: "" },
  ],
  ads: [
    { id: "a1", name: "Sagar Kinara Hotel", area: "Vengurla Beach Rd", desc: "Chicken thali & seafood specialist, family dine-in", phone: "9876543210", imgUrl: "", photos: [], infoText: "" },
  ],
  places: [
    { id: "pl1", name: "Vengurla Beach", area: "Vengurla", desc: "Sunset point, sabse famous local beach", historicalNote: "Konkan ka sabse purana fishing harbour area", imgUrl: "", photos: [], infoText: "", sponsored: false, phone: "" },
    { id: "pl2", name: "Sindhudurg Fort", area: "Malvan", desc: "Shivaji Maharaj ka samundari kila", historicalNote: "1664 mein bana, Arabian sea mein sthith", imgUrl: "", photos: [], infoText: "", sponsored: false, phone: "" },
  ],
  gamePrizes: [
    { id: "g1", label: "10% off Boneless (1kg+)", weight: 25, rare: false, type: "discount", value: 10, appliesTo: "boneless", icon: "🍗", color: "" },
    { id: "g2", label: "20% off Leg Piece", weight: 15, rare: false, type: "discount", value: 20, appliesTo: "leg", icon: "🎯", color: "" },
    { id: "g3", label: "Better luck next time", weight: 35, rare: false, type: "none", value: 0, appliesTo: "", icon: "🙂", color: "" },
    { id: "g4", label: "₹20 off any order", weight: 20, rare: false, type: "flat", value: 20, appliesTo: "", icon: "💸", color: "" },
    { id: "g5", label: "1kg FREE Chicken!", weight: 1, rare: true, type: "freeKg", value: 1, appliesTo: "", icon: "🏆", color: "" },
    { id: "g6", label: "₹50 mega discount", weight: 4, rare: false, type: "flat", value: 50, appliesTo: "", icon: "🎉", color: "" },
  ],
  spinCount: 0,
  theme: { ...DEFAULT_THEME },
  music: { ...DEFAULT_MUSIC },
  welcome: { ...DEFAULT_WELCOME },
  rewardRules: { ...DEFAULT_REWARD_RULES },
  tradeAccessCodes: [],
  aiSettings: { ...DEFAULT_AI_SETTINGS },
  banners: [],
  analyticsSettings: { ...DEFAULT_ANALYTICS_SETTINGS },
};
