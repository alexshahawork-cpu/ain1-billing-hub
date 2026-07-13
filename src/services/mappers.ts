import type { Advertisement, AiSettings, AnalyticsSettings, Banner, GamePrize, MusicSettings, Place, Product, RewardRules, ThemeSettings, TradeAccessCode, WelcomeSettings } from "../types";

/** snake_case DB row -> camelCase app type, for every table the storefront reads/writes. */

export function dbToProduct(r: any): Product {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    type: r.type,
    trend: r.trend,
    imgUrl: r.img_url || "",
    photos: Array.isArray(r.photos) ? r.photos : [],
    variants: Array.isArray(r.variants) ? r.variants : [],
    discountPercent: Number(r.discount_percent) || 0,
    discountLabel: r.discount_label || "",
    infoText: r.info_text || "",
    wholesaleBreed: r.wholesale_breed || "",
    wholesaleAgeWeeks: Number(r.wholesale_age_weeks) || 0,
    wholesaleMinOrderKg: Number(r.wholesale_min_order_kg) || 0,
    wholesaleDeliveryAvailable: !!r.wholesale_delivery_available,
    wholesalePickupAvailable: !!r.wholesale_pickup_available,
    wholesaleCertificateNote: r.wholesale_certificate_note || "",
  };
}

export function productToDb(p: Product, sortOrder = 0) {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    type: p.type,
    trend: p.trend,
    img_url: p.imgUrl,
    photos: p.photos,
    variants: p.variants,
    discount_percent: p.discountPercent,
    discount_label: p.discountLabel,
    info_text: p.infoText,
    wholesale_breed: p.wholesaleBreed,
    wholesale_age_weeks: p.wholesaleAgeWeeks,
    wholesale_min_order_kg: p.wholesaleMinOrderKg,
    wholesale_delivery_available: p.wholesaleDeliveryAvailable,
    wholesale_pickup_available: p.wholesalePickupAvailable,
    wholesale_certificate_note: p.wholesaleCertificateNote,
    sort_order: sortOrder,
  };
}

export function dbToAd(r: any): Advertisement {
  return {
    id: r.id,
    name: r.name,
    area: r.area || "",
    desc: r.desc || "",
    phone: r.phone || "",
    imgUrl: r.img_url || "",
    photos: Array.isArray(r.photos) ? r.photos : [],
    infoText: r.info_text || "",
  };
}

export function adToDb(a: Advertisement, sortOrder = 0) {
  return {
    id: a.id,
    name: a.name,
    area: a.area,
    desc: a.desc,
    phone: a.phone,
    img_url: a.imgUrl,
    photos: a.photos,
    info_text: a.infoText,
    sort_order: sortOrder,
  };
}

export function dbToPlace(r: any): Place {
  return {
    id: r.id,
    name: r.name,
    area: r.area || "",
    desc: r.desc || "",
    historicalNote: r.historical_note || "",
    imgUrl: r.img_url || "",
    photos: Array.isArray(r.photos) ? r.photos : [],
    infoText: r.info_text || "",
    sponsored: !!r.sponsored,
    phone: r.phone || "",
  };
}

export function placeToDb(p: Place, sortOrder = 0) {
  return {
    id: p.id,
    name: p.name,
    area: p.area,
    desc: p.desc,
    historical_note: p.historicalNote,
    img_url: p.imgUrl,
    photos: p.photos,
    info_text: p.infoText,
    sponsored: p.sponsored,
    phone: p.phone,
    sort_order: sortOrder,
  };
}

export function dbToPrize(r: any): GamePrize {
  return {
    id: r.id,
    label: r.label,
    weight: Number(r.weight) || 1,
    rare: !!r.rare,
    type: r.type,
    value: Number(r.value) || 0,
    appliesTo: r.applies_to || "",
    icon: r.icon || "",
    color: r.color || "",
  };
}

export function prizeToDb(p: GamePrize, sortOrder = 0) {
  return {
    id: p.id,
    label: p.label,
    weight: p.weight,
    rare: p.rare,
    type: p.type,
    value: p.value,
    applies_to: p.appliesTo,
    icon: p.icon,
    color: p.color,
    sort_order: sortOrder,
  };
}

export function dbToTheme(r: any): ThemeSettings {
  return {
    primaryColor: r.primary_color,
    accentColor: r.accent_color,
    bgColor: r.bg_color,
    cardColor: r.card_color,
    borderColor: r.border_color,
    inputBg: r.input_bg,
    bgMode: r.bg_mode,
    bgImageUrl: r.bg_image_url || "",
    bgVideoUrl: r.bg_video_url || "",
    particlesEnabled: !!r.particles_enabled,
    fontStyle: r.font_style,
  };
}

export function themeToDb(t: ThemeSettings) {
  return {
    id: 1,
    primary_color: t.primaryColor,
    accent_color: t.accentColor,
    bg_color: t.bgColor,
    card_color: t.cardColor,
    border_color: t.borderColor,
    input_bg: t.inputBg,
    bg_mode: t.bgMode,
    bg_image_url: t.bgImageUrl,
    bg_video_url: t.bgVideoUrl,
    particles_enabled: t.particlesEnabled,
    font_style: t.fontStyle,
  };
}

export function dbToMusic(r: any): MusicSettings {
  return {
    enabled: !!r.enabled,
    url: r.url || "",
    label: r.label || "",
    autoplay: !!r.autoplay,
    loop: !!r.loop,
    volume: Number(r.volume),
  };
}

export function musicToDb(m: MusicSettings) {
  return { id: 1, enabled: m.enabled, url: m.url, label: m.label, autoplay: m.autoplay, loop: m.loop, volume: m.volume };
}

export function dbToWelcome(r: any): WelcomeSettings {
  return {
    headline: r.headline || "",
    subtext: r.subtext || "",
    logoImageUrl: r.logo_image_url || "",
    bgImageUrl: r.bg_image_url || "",
    bgVideoUrl: r.bg_video_url || "",
  };
}

export function welcomeToDb(w: WelcomeSettings) {
  return { id: 1, headline: w.headline, subtext: w.subtext, logo_image_url: w.logoImageUrl, bg_image_url: w.bgImageUrl, bg_video_url: w.bgVideoUrl };
}

export function dbToAnalyticsSettings(r: any): AnalyticsSettings {
  return { gaMeasurementId: r.ga_measurement_id || "", clarityProjectId: r.clarity_project_id || "", enabled: !!r.enabled };
}

export function analyticsSettingsToDb(a: AnalyticsSettings) {
  return { id: 1, ga_measurement_id: a.gaMeasurementId, clarity_project_id: a.clarityProjectId, enabled: a.enabled };
}

export function dbToBanner(r: any): Banner {
  return {
    id: r.id,
    title: r.title || "",
    subtitle: r.subtitle || "",
    imageUrl: r.image_url || "",
    bannerType: r.banner_type,
    priority: Number(r.priority) || 0,
    startsAt: r.starts_at || null,
    endsAt: r.ends_at || null,
    active: !!r.active,
  };
}

export function bannerToDb(b: Banner) {
  return {
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    image_url: b.imageUrl,
    banner_type: b.bannerType,
    priority: b.priority,
    starts_at: b.startsAt,
    ends_at: b.endsAt,
    active: b.active,
  };
}

export function dbToTradeCode(r: any): TradeAccessCode {
  return {
    id: r.id,
    code: r.code,
    label: r.label || "",
    expiresAt: r.expires_at || null,
    active: !!r.active,
    createdAt: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
  };
}

export function tradeCodeToDb(c: TradeAccessCode) {
  return { id: c.id, code: c.code, label: c.label, expires_at: c.expiresAt, active: c.active };
}

export function dbToAiSettings(r: any): AiSettings {
  return {
    provider: r.provider,
    model: r.model,
    temperature: Number(r.temperature),
    maxTokens: Number(r.max_tokens),
    systemPromptRecipe: r.system_prompt_recipe || "",
    systemPromptTrade: r.system_prompt_trade || "",
    enabled: !!r.enabled,
  };
}

export function aiSettingsToDb(a: AiSettings) {
  return {
    id: 1,
    provider: a.provider,
    model: a.model,
    temperature: a.temperature,
    max_tokens: a.maxTokens,
    system_prompt_recipe: a.systemPromptRecipe,
    system_prompt_trade: a.systemPromptTrade,
    enabled: a.enabled,
  };
}

export function dbToRewardRules(r: any): RewardRules {
  return {
    pointsPerRupee: Number(r.points_per_rupee),
    redeemPointsPerRupee: Number(r.redeem_points_per_rupee),
    minRedeemPoints: Number(r.min_redeem_points),
    maxRedeemPoints: Number(r.max_redeem_points),
    dailyPointCap: Number(r.daily_point_cap),
    active: !!r.active,
  };
}

export function rewardRulesToDb(r: RewardRules) {
  return {
    id: 1,
    points_per_rupee: r.pointsPerRupee,
    redeem_points_per_rupee: r.redeemPointsPerRupee,
    min_redeem_points: r.minRedeemPoints,
    max_redeem_points: r.maxRedeemPoints,
    daily_point_cap: r.dailyPointCap,
    active: r.active,
  };
}
