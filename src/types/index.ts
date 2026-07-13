/**
 * Central type definitions for AIN1 ChickenX.
 * Keeping these in one place avoids duplicated/implicit `any` shapes
 * that were previously scattered across the single App.tsx file.
 */

export type LangCode = "en" | "hi" | "mr";

export interface LangStrings {
  code: LangCode;
  label: string;
  welcome: string;
  tagline: string;
  chooseLang: string;
  continue: string;
  navShop: string;
  navWholesale: string;
  navAds: string;
  navAI: string;
  navGame: string;
  navPlaces: string;
  navDirectory: string;
  navNews: string;
  navChat: string;
  navMe: string;
  navOwner: string;
  freshToday: string;
  ratesRising: string;
  ratesFalling: string;
  steady: string;
  inStock: string;
  payUpi: string;
  wholesaleGateTitle: string;
  wholesaleGateDesc: string;
  enterPin: string;
  unlock: string;
  wrongPin: string;
  wholesaleNote: string;
  gameTitle: string;
  gameSub: string;
  spinBtn: string;
  spinning: string;
  yourTokens: string;
  placesTitle: string;
  placesSub: string;
  aiTitle: string;
  aiSub: string;
  aiProTitle: string;
  aiProSub: string;
  meTitle: string;
  meSub: string;
  saveInfo: string;
  savedMsg: string;
  ownerLogin: string;
  ownerPanel: string;
  enterPass: string;
  wrongPass: string;
  unlockPanel: string;
}

export type LangMap = Record<LangCode, LangStrings>;

export type ProductCategory = "leg" | "boneless" | "curry" | "breast" | "whole" | "wings";
export type ProductType = "retail" | "wholesale";
export type Trend = "up" | "down" | "flat";

export interface ProductVariant {
  label: string;
  price: number;
  qty: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  type: ProductType;
  trend: Trend;
  /** Primary thumbnail shown in lists. Kept for backward compatibility — falls back to photos[0]. */
  imgUrl: string;
  /** Full photo gallery, owner-uploaded or linked. Shown in the product detail view. */
  photos: string[];
  variants: ProductVariant[];
  /** Percentage discount applied on top of variant prices (0 = no discount). */
  discountPercent: number;
  /** Optional short label shown on the discount badge. Auto-generated if blank. */
  discountLabel: string;
  /** Long-form description shown only inside the detail popup. */
  infoText: string;
  // --- Wholesale/B2B poultry listing fields (only shown/used when type === "wholesale") ---
  wholesaleBreed: string;
  wholesaleAgeWeeks: number;
  wholesaleMinOrderKg: number;
  wholesaleDeliveryAvailable: boolean;
  wholesalePickupAvailable: boolean;
  wholesaleCertificateNote: string;
}

export interface Advertisement {
  id: string;
  name: string;
  area: string;
  desc: string;
  phone: string;
  imgUrl: string;
  photos: string[];
  infoText: string;
}

export interface Place {
  id: string;
  name: string;
  area: string;
  desc: string;
  historicalNote: string;
  imgUrl: string;
  photos: string[];
  infoText: string;
  sponsored: boolean;
  phone: string;
}

export type PrizeType = "discount" | "flat" | "freeKg" | "none";

export interface GamePrize {
  id: string;
  label: string;
  weight: number;
  rare: boolean;
  type: PrizeType;
  value: number;
  appliesTo: string;
  /** Optional emoji shown on the wheel segment and coupon chip, e.g. "🎁". */
  icon: string;
  /** Optional custom wheel-segment colour (hex). Falls back to alternating theme colours when blank. */
  color: string;
}

export interface ShopInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  upiId: string;
  ownerPin: string;
  tradePin: string;
  /** @deprecated use welcome.bgImageUrl instead. Kept for backward compatibility with older saves. */
  bgImage: string;
  logoText: string;
}

/** Owner-controlled visual identity of the whole app — colours, background style, fonts. */
export type BackgroundMode = "solid" | "gradient" | "3d" | "image" | "video";

export interface ThemeSettings {
  /** Primary accent colour (buttons, highlights). Hex string. */
  primaryColor: string;
  /** Secondary accent colour (active tabs, alerts). Hex string. */
  accentColor: string;
  /** Base app background colour. Hex string. */
  bgColor: string;
  /** Card / panel surface colour. Hex string. */
  cardColor: string;
  /** Border colour used across cards & inputs. Hex string. */
  borderColor: string;
  /** Input field background colour. Hex string. */
  inputBg: string;
  /** How the app background is rendered app-wide. */
  bgMode: BackgroundMode;
  /** Used when bgMode is "image". Owner-uploaded (base64) or linked photo. */
  bgImageUrl: string;
  /** Used when bgMode is "video". A direct video URL (mp4/webm) — kept as a link to avoid bloating storage. */
  bgVideoUrl: string;
  /** Floating particle / feather effect layered on top of the background. */
  particlesEnabled: boolean;
  /** Overall font pairing feel. */
  fontStyle: "modern" | "classic" | "elegant";
}

export interface MusicSettings {
  enabled: boolean;
  /** Owner-uploaded (base64) or linked audio file (mp3/ogg). */
  url: string;
  label: string;
  autoplay: boolean;
  loop: boolean;
  /** 0 – 1 */
  volume: number;
}

export interface WelcomeSettings {
  headline: string;
  subtext: string;
  logoImageUrl: string;
  bgImageUrl: string;
  bgVideoUrl: string;
}

export interface ShopData {
  shopInfo: ShopInfo;
  products: Product[];
  ads: Advertisement[];
  places: Place[];
  gamePrizes: GamePrize[];
  spinCount: number;
  theme: ThemeSettings;
  music: MusicSettings;
  welcome: WelcomeSettings;
  rewardRules: RewardRules;
  tradeAccessCodes: TradeAccessCode[];
  aiSettings: AiSettings;
  banners: Banner[];
  analyticsSettings: AnalyticsSettings;
}

export interface CommunityMessage {
  id: string;
  displayName: string;
  message: string;
  ts: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  ts: number;
}

export type BannerType = "full_width" | "popup" | "offer" | "festival" | "emergency";

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  bannerType: BannerType;
  priority: number;
  startsAt: string | null;
  endsAt: string | null;
  active: boolean;
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  detail: Record<string, unknown>;
  createdAt: string;
}

export type StaffRole = "super_owner" | "manager" | "staff" | "editor";

export interface StaffMember {
  userId: string;
  role: StaffRole;
  displayName: string;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  phone: string;
  upiId: string;
  preferredPayment: "UPI" | "Cash" | "Card";
  savedAddress: string;
}

export interface AnalyticsSettings {
  gaMeasurementId: string;
  clarityProjectId: string;
  enabled: boolean;
}

export interface CustomerNote {
  name: string;
  phone: string;
  note: string;
  ts: number;
}

export type AppPhase = "splash" | "lang" | "welcome" | "app";
export type TabId = "shop" | "wholesale" | "ads" | "places" | "directory" | "news" | "chat" | "ai" | "game" | "me" | "owner";
export type OwnerSection =
  | "dashboard" | "shop" | "products" | "trade" | "ads" | "places" | "game" | "notes"
  | "appearance" | "welcome" | "music" | "directory" | "news" | "rewards" | "ai"
  | "banners" | "activity" | "staff" | "media" | "analytics" | "history";

// ---------------------------------------------------------------------------
// Business Directory (Part 5 of spec) — categorized local business listings,
// distinct from the sponsored "Ads" tab.
// ---------------------------------------------------------------------------
export interface BusinessCategory {
  id: string;
  name: string;
  icon: string;
  sortOrder: number;
}

export interface Business {
  id: string;
  categoryId: string;
  name: string;
  logoUrl: string;
  coverUrl: string;
  gallery: string[];
  description: string;
  phone: string;
  whatsapp: string;
  website: string;
  mapsUrl: string;
  latitude: number | null;
  longitude: number | null;
  openingTime: string;
  closingTime: string;
  facilities: string[];
  featured: boolean;
  verified: boolean;
  trending: boolean;
  sponsored: boolean;
  active: boolean;
}

export interface BusinessDirectoryData {
  categories: BusinessCategory[];
  businesses: Business[];
}

// ---------------------------------------------------------------------------
// News Platform (Part 8 of spec)
// ---------------------------------------------------------------------------
export interface NewsCategory {
  id: string;
  name: string;
  sortOrder: number;
}

export interface NewsArticle {
  id: string;
  categoryId: string;
  title: string;
  subtitle: string;
  author: string;
  featuredImage: string;
  gallery: string[];
  body: string;
  tags: string[];
  breaking: boolean;
  featured: boolean;
  pinned: boolean;
  published: boolean;
  publishedAt: string | null;
}

export interface NewsData {
  categories: NewsCategory[];
  articles: NewsArticle[];
}

// ---------------------------------------------------------------------------
// Reward / loyalty points ledger (Part 8 of spec)
// ---------------------------------------------------------------------------
export interface TradeAccessCode {
  id: string;
  code: string;
  label: string;
  /** ISO date string, or null for no expiry. */
  expiresAt: string | null;
  active: boolean;
  createdAt: number;
}

export type AiProvider = "anthropic" | "openai" | "gemini";

export interface AiSettings {
  provider: AiProvider;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPromptRecipe: string;
  systemPromptTrade: string;
  enabled: boolean;
}

export interface RewardRules {
  pointsPerRupee: number;
  redeemPointsPerRupee: number;
  minRedeemPoints: number;
  maxRedeemPoints: number;
  dailyPointCap: number;
  active: boolean;
}
