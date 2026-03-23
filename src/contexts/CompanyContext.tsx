import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";

export interface CompanyConfig {
  companyName: string;
  userName: string;
  brandColor: string;
  fleetPrefix: string;
  isOnboarded: boolean;
}

const BRAND_COLORS: Record<string, string> = {
  "Electric Blue": "213 94% 48%",
  "Emerald Green": "152 69% 45%",
  "Royal Purple": "270 70% 55%",
  "Sunset Orange": "25 95% 53%",
  "Ruby Red": "0 72% 55%",
  "Teal Cyan": "190 90% 42%",
  Gold: "45 93% 47%",
  "Hot Pink": "330 85% 55%",
};

export { BRAND_COLORS };

function applyBrandColor(hsl: string) {
  document.documentElement.style.setProperty("--primary", hsl);
  document.documentElement.style.setProperty("--ring", hsl);
  const parts = hsl.split(" ");
  if (parts.length >= 3) {
    const h = parts[0];
    document.documentElement.style.setProperty("--nexuz-blue", hsl);
    document.documentElement.style.setProperty("--nexuz-blue-glow", `${h} 94% 58%`);
  }
}

const defaultConfig: CompanyConfig = {
  companyName: "Nexuz Ai",
  userName: "John",
  brandColor: "213 94% 48%",
  fleetPrefix: "NXZ",
  isOnboarded: false,
};

interface CompanyContextType {
  config: CompanyConfig;
  setConfig: (c: CompanyConfig) => void;
  formatTruckId: (index: number) => string;
  maskTruckId: (originalId: string) => string;
  maskText: (text: string) => string;
}

const CompanyContext = createContext<CompanyContextType>({
  config: defaultConfig,
  setConfig: () => {},
  formatTruckId: (i) => `NXZ-${String(i + 1).padStart(2, "0")}`,
  maskTruckId: (id) => id,
  maskText: (text) => text,
});

export const useCompany = () => useContext(CompanyContext);

export const CompanyProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [config, setConfigState] = useState<CompanyConfig>(() => {
    try {
      const saved = localStorage.getItem("nexuz-company");
      return saved ? JSON.parse(saved) : defaultConfig;
    } catch {
      return defaultConfig;
    }
  });

  const setConfig = (c: CompanyConfig) => {
    setConfigState(c);
    localStorage.setItem("nexuz-company", JSON.stringify(c));
  };

  useEffect(() => {
    if (!user?.profile) return;

    const profile = user.profile;
    const dbConfig: CompanyConfig = {
      companyName: profile.company_name || defaultConfig.companyName,
      userName: profile.user_name || user.name || defaultConfig.userName,
      brandColor: profile.brand_color || defaultConfig.brandColor,
      fleetPrefix: profile.fleet_prefix || user.company?.fleet_prefix || defaultConfig.fleetPrefix,
      isOnboarded: !!profile.is_onboarded,
    };

    setConfig(dbConfig);
  }, [user]);

  useEffect(() => {
    if (config.brandColor) applyBrandColor(config.brandColor);
  }, [config.brandColor]);

  const formatTruckId = (index: number) => `${config.fleetPrefix}-${String(index + 1).padStart(2, "0")}`;

  const maskTruckId = (originalId: string) => {
    const match = originalId.match(/\d+/);
    if (!match) return originalId;
    const num = parseInt(match[0]) % 100 || parseInt(match[0]);
    return `${config.fleetPrefix}-${String(num).padStart(2, "0")}`;
  };

  const maskText = (text: string) =>
    text
      .replace(/AF-(\d+)/g, (_, num) => {
        const n = parseInt(num) % 100 || parseInt(num);
        return `${config.fleetPrefix}-${String(n).padStart(2, "0")}`;
      })
      .replace(/NXZ-(\d{6})-(\d+)/g, (_, date, seq) => `${config.fleetPrefix}-${date}-${seq}`)
      .replace(/NXZ-/g, `${config.fleetPrefix}-`)
      .replace(/JC-(\d+)/g, (_, num) => `${config.fleetPrefix}-JC-${num}`);

  return (
    <CompanyContext.Provider value={{ config, setConfig, formatTruckId, maskTruckId, maskText }}>
      {children}
    </CompanyContext.Provider>
  );
};
