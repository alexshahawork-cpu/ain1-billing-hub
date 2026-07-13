import { useEffect } from "react";
import { THEME_CSS_VARS } from "../constants/theme";
import type { ThemeSettings } from "../types";

interface ThemeInjectorProps {
  theme: ThemeSettings;
}

/**
 * Renders nothing. Writes the owner's chosen theme colours onto
 * `document.documentElement` as CSS custom properties every time they
 * change. Every screen in the app reads GOLD / RED / BG / CARD / BORDER /
 * INPUT_BG from src/constants/theme.ts, which are `var(--ain1-xxx, ...)`
 * strings — so this one component recolours the entire app instantly,
 * with no other file needing to know the theme changed.
 */
export default function ThemeInjector({ theme }: ThemeInjectorProps) {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty(THEME_CSS_VARS.primaryColor, theme.primaryColor);
    root.style.setProperty(THEME_CSS_VARS.accentColor, theme.accentColor);
    root.style.setProperty(THEME_CSS_VARS.bgColor, theme.bgColor);
    root.style.setProperty(THEME_CSS_VARS.cardColor, theme.cardColor);
    root.style.setProperty(THEME_CSS_VARS.borderColor, theme.borderColor);
    root.style.setProperty(THEME_CSS_VARS.inputBg, theme.inputBg);
    // Also keep the PWA/browser chrome colour (address bar tint) in sync.
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme.bgColor);
  }, [theme.primaryColor, theme.accentColor, theme.bgColor, theme.cardColor, theme.borderColor, theme.inputBg]);

  return null;
}
