import { useState, useEffect } from "react";

export type ThemePreset = "default" | "ocean" | "forest" | "sunset" | "neon" | "arctic" | "brand";

export interface ThemeConfig {
  preset: ThemePreset;
  darkMode: boolean;
  customBrandHsl?: string; // only used when preset === "brand"
}

export const THEME_PRESETS: Record<Exclude<ThemePreset, "brand">, { label: string; emoji: string; primary: string; accent: string; ring: string }> = {
  default: { label: "Electric", emoji: "⚡", primary: "213 94% 48%", accent: "190 90% 42%", ring: "213 94% 48%" },
  ocean: { label: "Ocean", emoji: "🌊", primary: "200 80% 45%", accent: "180 70% 40%", ring: "200 80% 45%" },
  forest: { label: "Forest", emoji: "🌲", primary: "152 69% 38%", accent: "120 50% 45%", ring: "152 69% 38%" },
  sunset: { label: "Sunset", emoji: "🌅", primary: "25 95% 53%", accent: "350 80% 55%", ring: "25 95% 53%" },
  neon: { label: "Neon", emoji: "💜", primary: "270 70% 55%", accent: "300 80% 55%", ring: "270 70% 55%" },
  arctic: { label: "Arctic", emoji: "❄️", primary: "195 85% 50%", accent: "210 70% 55%", ring: "195 85% 50%" },
};

function applyThemeColors(primary: string, accent: string, ring: string) {
  const root = document.documentElement;
  root.style.setProperty("--primary", primary);
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--ring", ring);
  // Also update nexuz-blue for glow effects
  root.style.setProperty("--nexuz-blue", primary);
  const h = primary.split(" ")[0];
  root.style.setProperty("--nexuz-blue-glow", `${h} 94% 58%`);
}

export const useTheme = () => {
  const [config, setConfigState] = useState<ThemeConfig>(() => {
    try {
      const saved = localStorage.getItem("nexuz-theme");
      return saved ? JSON.parse(saved) : { preset: "default", darkMode: false };
    } catch {
      return { preset: "default", darkMode: false };
    }
  });

  const setConfig = (c: ThemeConfig) => {
    setConfigState(c);
    localStorage.setItem("nexuz-theme", JSON.stringify(c));
  };

  const setPreset = (preset: ThemePreset) => {
    setConfig({ ...config, preset });
  };

  const setDarkMode = (dm: boolean) => {
    setConfig({ ...config, darkMode: dm });
  };

  const toggleDark = () => setDarkMode(!config.darkMode);

  // Apply theme
  useEffect(() => {
    if (config.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [config.darkMode]);

  useEffect(() => {
    if (config.preset === "brand" && config.customBrandHsl) {
      applyThemeColors(config.customBrandHsl, config.customBrandHsl, config.customBrandHsl);
    } else if (config.preset !== "brand") {
      const p = THEME_PRESETS[config.preset];
      applyThemeColors(p.primary, p.accent, p.ring);
    }
  }, [config.preset, config.customBrandHsl]);

  return { theme: config, setPreset, setDarkMode, toggleDark, setConfig };
};
