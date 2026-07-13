/**
 * Luxury Theme palette — the ORIGINAL gold/red/near-black values now live in
 * `DEFAULT_THEME` below and are applied as CSS custom properties on
 * <html> by `ThemeInjector` (see src/components/ThemeInjector.tsx).
 *
 * Every component in the app still imports GOLD / RED / BG / CARD / BORDER /
 * INPUT_BG from here exactly as before — but the values are now
 * `var(--ain1-xxx, fallback)` strings instead of raw hex. That means the
 * owner can recolour the entire app from the Owner Panel -> Appearance tab
 * (theme.primaryColor, theme.accentColor, etc. in ShopData) and every
 * existing screen updates automatically, with zero risk of missed spots.
 */
export const GOLD = "var(--ain1-gold, #D4AF37)";
export const RED = "var(--ain1-red, #B4182F)";
export const BG = "var(--ain1-bg, #0A0A0C)";
export const CARD = "var(--ain1-card, #141216)";
export const BORDER = "var(--ain1-border, #262220)";
export const INPUT_BG = "var(--ain1-input-bg, #0F0D10)";

/** CSS custom-property names, used by ThemeInjector to write live values. */
export const THEME_CSS_VARS = {
  primaryColor: "--ain1-gold",
  accentColor: "--ain1-red",
  bgColor: "--ain1-bg",
  cardColor: "--ain1-card",
  borderColor: "--ain1-border",
  inputBg: "--ain1-input-bg",
} as const;

/** Original launch palette — used both as CSS fallbacks above and as the
 * Owner Panel's default/reset values so "Reset to default look" is exact. */
export const DEFAULT_THEME = {
  primaryColor: "#D4AF37",
  accentColor: "#B4182F",
  bgColor: "#0A0A0C",
  cardColor: "#141216",
  borderColor: "#262220",
  inputBg: "#0F0D10",
  bgMode: "gradient" as const,
  bgImageUrl: "",
  bgVideoUrl: "",
  particlesEnabled: true,
  fontStyle: "elegant" as const,
};
