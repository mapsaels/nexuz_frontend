import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Bell, Search, User, ArrowLeftRight, Radio, Zap, LogOut, Globe } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import WorkstationSidebar from "./WorkstationSidebar";
import type { Currency } from "@/hooks/useCurrency";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCompany } from "@/contexts/CompanyContext";
import ThemeSelector from "./ThemeSelector";

export type UserRole = "Director" | "Transport Manager" | "Accountant" | "Workshop Staff";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  currency?: Currency;
  onToggleCurrency?: () => void;
  rate?: number;
}

const roles: UserRole[] = ["Director", "Transport Manager", "Accountant", "Workshop Staff"];

const roleColors: Record<UserRole, string> = {
  Director: "from-primary to-accent",
  "Transport Manager": "from-nexuz-cyan to-nexuz-green",
  Accountant: "from-nexuz-green to-nexuz-cyan",
  "Workshop Staff": "from-nexuz-purple to-primary",
};

const DashboardLayout = ({ children, role, onRoleChange, darkMode, onToggleDark, currency = "USD", onToggleCurrency, rate = 18.7 }: DashboardLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [roleOpen, setRoleOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const { config } = useCompany();
  const { language, setLanguage, t, languageLabels, allLanguages } = useLanguage();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Demo ONLY when no authenticated user AND demo flag is set
  const isDemoSession = !user && localStorage.getItem("nexuz-demo") === "true";

  return (
    <div className="flex min-h-screen bg-background transition-colors duration-300">
      {/* Demo Mode Badge */}
      {isDemoSession && (
        <div className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-center bg-nexuz-amber/90 py-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-black">⚠ Demo Mode — Data is not saved</span>
        </div>
      )}
      {/* Desktop sidebar */}
      <div className={`hidden lg:block ${isDemoSession ? "mt-7" : ""}`}>
        <WorkstationSidebar />
      </div>
      {/* Mobile sidebar */}
      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setMobileNav(false)} />
          <div className="relative z-10 h-full w-56">
            <WorkstationSidebar />
          </div>
        </div>
      )}
      <div className={`flex-1 min-w-0 ${isDemoSession ? "mt-7" : ""}`}>
        <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-xl">
          <div className="flex items-center justify-between px-3 py-2 lg:px-5">
            {/* Left: mobile menu + live indicator */}
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileNav(!mobileNav)} className="rounded-lg p-2 text-muted-foreground lg:hidden hover:bg-muted">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
              </button>
              <div className="hidden items-center gap-1.5 rounded-lg border border-nexuz-green/20 bg-nexuz-green/5 px-2.5 py-1 md:flex">
                <Radio size={10} className="text-nexuz-green status-pulse" />
                <span className="text-[10px] font-semibold text-nexuz-green">LIVE</span>
              </div>
            </div>

            {/* Right: utility controls only */}
            <div className="flex items-center gap-1.5">
              {/* Currency Toggle */}
              <button
                onClick={onToggleCurrency}
                className="flex items-center gap-1 rounded-lg border border-border bg-muted/50 px-2 py-1.5 text-[11px] font-bold transition-all hover:bg-muted hover:border-primary/30"
              >
                <ArrowLeftRight size={10} className="text-primary" />
                <span className={currency === "USD" ? "text-primary" : "text-muted-foreground"}>$</span>
                <span className="text-muted-foreground/50">/</span>
                <span className={currency === "ZMW" ? "text-primary" : "text-muted-foreground"}>K</span>
                <span className="ml-0.5 font-mono text-[10px] text-muted-foreground">{rate}</span>
              </button>
              {/* Language */}
              <div className="relative">
                <button onClick={() => { setLangOpen(!langOpen); setRoleOpen(false); }} className="flex items-center gap-1 rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
                  <Globe size={14} />
                  <span className="hidden text-[10px] font-semibold uppercase md:inline">{language}</span>
                </button>
                {langOpen && (
                  <div className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-border bg-card p-1.5 shadow-2xl animate-fade-in z-50">
                    {allLanguages.map((lang) => (
                      <button key={lang} onClick={() => { setLanguage(lang); setLangOpen(false); }} className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-all ${lang === language ? "bg-primary/10 text-primary font-semibold" : "text-foreground hover:bg-muted"}`}>
                        {languageLabels[lang]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {/* Theme Selector */}
              <ThemeSelector />
              {/* Search */}
              <div className="relative">
                <button onClick={() => setSearchOpen(!searchOpen)} className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
                  <Search size={16} />
                </button>
                {searchOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-border bg-card p-3 shadow-2xl animate-fade-in z-50">
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search trucks, drivers, POs..."
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    {searchQuery && (
                      <div className="mt-2 max-h-48 overflow-y-auto space-y-1">
                        <p className="text-[10px] text-muted-foreground px-1">Quick search results for "{searchQuery}"</p>
                        <div className="rounded-lg px-2 py-1.5 text-xs text-foreground hover:bg-muted cursor-pointer">🔍 Search across all modules...</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Notifications */}
              <button className="relative rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
                <Bell size={16} />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-nexuz-red ring-2 ring-card" />
              </button>
              {/* Role Switcher */}
              <div data-tour="role-switcher" className="relative">
                <button
                  onClick={() => setRoleOpen(!roleOpen)}
                  className="flex items-center gap-2 rounded-lg border border-border px-2 py-1 transition-all hover:bg-muted hover:border-primary/20"
                >
                  <div className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${roleColors[role]} shadow-sm`}>
                    <User size={13} className="text-primary-foreground" />
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-semibold text-foreground leading-none">{config.userName || "John"}</p>
                    <p className="text-[10px] text-muted-foreground leading-none mt-0.5">{role}</p>
                  </div>
                  <ChevronDown size={12} className={`text-muted-foreground transition-transform ${roleOpen ? "rotate-180" : ""}`} />
                </button>
                {roleOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-border bg-card p-1.5 shadow-2xl animate-fade-in z-50">
                    <div className="px-3 py-2 border-b border-border mb-1">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{t("switchRole")}</p>
                    </div>
                    {roles.map((r) => (
                      <button key={r} onClick={() => { onRoleChange(r); setRoleOpen(false); }} className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-all ${r === role ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`}>
                        <div className={`h-2 w-2 rounded-full bg-gradient-to-br ${roleColors[r]}`} />
                        <span className={r === role ? "font-semibold" : "font-medium"}>{r}</span>
                      </button>
                    ))}
                    <div className="border-t border-border mt-1 pt-1">
                      <button
                        onClick={async () => { setRoleOpen(false); await signOut(); navigate("/auth"); }}
                        className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-destructive hover:bg-destructive/10 transition"
                      >
                        <LogOut size={12} />
                        <span className="font-medium">Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] p-3 lg:p-5">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
