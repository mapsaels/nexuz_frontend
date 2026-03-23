import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard, Building2, CreditCard, Radar, Plug, Settings,
  Brain, HeadphonesIcon, TrendingUp, ChevronLeft, ChevronRight, Zap, LogOut,
  Menu, Bell, Search, Moon, Sun,
} from "lucide-react";
import { useDarkMode } from "@/hooks/useDarkMode";

const navItems = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "Client Companies", path: "/admin/clients", icon: Building2 },
  { label: "Subscriptions & Billing", path: "/admin/subscriptions", icon: CreditCard },
  { label: "Tracking Management", path: "/admin/tracking", icon: Radar },
  { label: "API Integrations", path: "/admin/integrations", icon: Plug },
  { label: "System Settings", path: "/admin/settings", icon: Settings },
  { label: "AI Engine", path: "/admin/ai", icon: Brain },
  { label: "Support & Logs", path: "/admin/support", icon: HeadphonesIcon },
  { label: "Platform Analytics", path: "/admin/analytics", icon: TrendingUp },
];

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useDarkMode();
  const toggleDarkMode = () => setDarkMode(!darkMode);

  const isActive = (path: string) =>
    path === "/admin" ? location.pathname === "/admin" : location.pathname.startsWith(path);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-border">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg">
          <Zap size={18} className="text-primary-foreground" />
        </div>
        {!collapsed && (
          <div>
            <h1 className="font-display text-sm font-bold text-foreground">NEXUZ <span className="text-primary">Ai</span></h1>
            <p className="text-[9px] font-semibold text-muted-foreground tracking-widest uppercase">Admin Console</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? "bg-primary/10 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={18} className={active ? "text-primary" : ""} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-2 space-y-1">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition"
          title={collapsed ? "Company Dashboard" : undefined}
        >
          <LayoutDashboard size={16} />
          {!collapsed && <span>Company Dashboard</span>}
        </button>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition"
          title={collapsed ? "Sign Out" : undefined}
        >
          <LogOut size={16} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="dark flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col border-r border-border bg-card transition-all duration-300 ${collapsed ? "w-16" : "w-56"}`}>
        <SidebarContent />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute left-[calc(100%-12px)] top-7 z-50 hidden lg:flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground shadow-sm"
          style={{ left: collapsed ? "52px" : "212px" }}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 h-full w-56 bg-card border-r border-border">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-card/80 backdrop-blur-xl px-4 py-2.5">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden">
              <Menu size={18} />
            </button>
            <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-nexuz-green/20 bg-nexuz-green/5 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-nexuz-green animate-pulse" />
              <span className="text-[10px] font-semibold text-nexuz-green">PLATFORM LIVE</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleDarkMode} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition">
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition">
              <Search size={16} />
            </button>
            <button className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted transition">
              <Bell size={16} />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-destructive ring-2 ring-card" />
            </button>
            <div className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-xs font-bold text-primary-foreground">A</span>
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-semibold text-foreground leading-none">Platform Admin</p>
                <p className="text-[10px] text-muted-foreground leading-none mt-0.5">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
