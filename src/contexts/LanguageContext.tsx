import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type AppLanguage = "en" | "sw" | "so" | "fr";

const languageLabels: Record<AppLanguage, string> = {
  en: "English",
  sw: "Swahili",
  so: "Somali",
  fr: "Français",
};

const translations: Record<string, Record<AppLanguage, string>> = {
  dashboard: { en: "Dashboard", sw: "Dashibodi", so: "Dashboard-ka", fr: "Tableau de bord" },
  trips: { en: "Trips", sw: "Safari", so: "Safarada", fr: "Trajets" },
  assets: { en: "Assets", sw: "Mali", so: "Hantida", fr: "Actifs" },
  finance: { en: "Finance", sw: "Fedha", so: "Maaliyadda", fr: "Finances" },
  clients: { en: "Clients", sw: "Wateja", so: "Macaamiisha", fr: "Clients" },
  drivers: { en: "Drivers", sw: "Madereva", so: "Darawallada", fr: "Chauffeurs" },
  reports: { en: "Reports", sw: "Ripoti", so: "Warbixinaha", fr: "Rapports" },
  workshop: { en: "Workshop", sw: "Karakana", so: "Xarunta Dayactirka", fr: "Atelier" },
  suppliers: { en: "Suppliers", sw: "Wauzaji", so: "Bixiyeyaasha", fr: "Fournisseurs" },
  onTrack: { en: "On Track", sw: "Njia Sahihi", so: "Wadada Saxda", fr: "En bonne voie" },
  needsAttention: { en: "Needs Attention", sw: "Inahitaji Umakini", so: "U Baahan Fiiro", fr: "Attention requise" },
  actionRequired: { en: "Action Required", sw: "Hatua Inahitajika", so: "Tallaabo Loo Baahan", fr: "Action requise" },
  liveFleetMap: { en: "Live Fleet Map", sw: "Ramani ya Meli Hai", so: "Khariidadda Noolaha", fr: "Carte de flotte en direct" },
  aiInsights: { en: "AI Insights", sw: "Maarifa ya AI", so: "Aragti AI", fr: "Aperçus IA" },
  nexyIntelligence: { en: "Nexy Intelligence", sw: "Akili ya Nexy", so: "Caqliga Nexy", fr: "Intelligence Nexy" },
  switchRole: { en: "Switch Role View", sw: "Badilisha Jukumu", so: "Beddel Doorka", fr: "Changer de rôle" },
  exitWorkstation: { en: "Exit Workstation", sw: "Ondoka Kituo", so: "Ka Bax Shaqada", fr: "Quitter le poste" },
  language: { en: "Language", sw: "Lugha", so: "Luuqadda", fr: "Langue" },
  liveTracking: { en: "Core Track", sw: "Core Track", so: "Core Track", fr: "Core Track" },
  alerts: { en: "Alerts & Notifications", sw: "Tahadhari", so: "Digniin", fr: "Alertes" },
  driverBehavior: { en: "Driver Behavior", sw: "Tabia za Dereva", so: "Dabeecadda Darawallaha", fr: "Comportement conducteur" },
  tripTimeline: { en: "Trip Timeline", sw: "Ratiba ya Safari", so: "Jadwalka Safarada", fr: "Chronologie du trajet" },
  jobCards: { en: "Job Cards", sw: "Kadi za Kazi", so: "Kaarka Shaqada", fr: "Fiches de travail" },
  supplierPOs: { en: "Supplier POs", sw: "Maagizo ya Manunuzi", so: "Dalabka Bixiyaha", fr: "Bons de commande" },
  fuelVouchers: { en: "Fuel Vouchers", sw: "Vocha za Mafuta", so: "Foomka Shidaalka", fr: "Bons de carburant" },
  aiAlerts: { en: "AI Alerts", sw: "Tahadhari za AI", so: "Digniinta AI", fr: "Alertes IA" },
  Approvals: { en: "Approvals", sw: "Idhini", so: "Oggolaanshaha", fr: "Approbations" },
};

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string) => string;
  languageLabels: Record<AppLanguage, string>;
  allLanguages: AppLanguage[];
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key) => key,
  languageLabels,
  allLanguages: ["en", "sw", "so", "fr"],
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem("nexuz-language");
      if (saved && ["en", "sw", "so", "fr"].includes(saved)) return saved as AppLanguage;
    } catch {}
    return "en";
  });

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLangState(lang);
    localStorage.setItem("nexuz-language", lang);
  }, []);

  const t = useCallback(
    (key: string) => translations[key]?.[language] ?? key,
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languageLabels, allLanguages: ["en", "sw", "so", "fr"] }}>
      {children}
    </LanguageContext.Provider>
  );
};
