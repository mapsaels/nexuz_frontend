import { Link, useLocation, useNavigate } from "react-router-dom";
import { useRole } from "@/contexts/RoleContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  LayoutDashboard, Navigation, Route, Truck, DollarSign,
  Users, BarChart3, ChevronLeft, ChevronRight, Zap,
  Wrench, Package, LogOut, Brain, FileCheck
} from "lucide-react";
import { useState } from "react";
import { useCompany } from "@/contexts/CompanyContext";
import type { UserRole } from "./DashboardLayout";
import ExitWorkstationModal from "./ExitWorkstationModal";

interface NavItem {
  labelKey: string;
  path: string;
  icon: React.ElementType;
}

const allNavItems: NavItem[] = [
  { labelKey: "dashboard", path: "/dashboard", icon: LayoutDashboard },
  { labelKey: "liveTracking", path: "/tracking", icon: Navigation },
  { labelKey: "trips", path: "/trips", icon: Route },
  { labelKey: "assets", path: "/assets", icon: Truck },
  { labelKey: "workshop", path: "/workshop", icon: Wrench },
  { labelKey: "suppliers", path: "/suppliers", icon: Package },
  { labelKey: "finance", path: "/finance", icon: DollarSign },
  { labelKey: "clients", path: "/clients", icon: Users },
  { labelKey: "Approvals", path: "/approvals", icon: FileCheck },
  { labelKey: "aiAlerts", path: "/ai-alerts", icon: Brain },
  { labelKey: "reports", path: "/reports", icon: BarChart3 },
];

const roleNavLinks: Record<UserRole, string[]> = {
  Director: ["/dashboard", "/tracking", "/trips", "/assets", "/workshop", "/suppliers", "/finance", "/clients", "/approvals", "/ai-alerts", "/reports"],
  "Transport Manager": ["/dashboard", "/tracking", "/trips", "/assets", "/workshop", "/suppliers", "/finance", "/approvals", "/ai-alerts", "/reports"],
  Accountant: ["/dashboard", "/assets", "/suppliers", "/finance", "/approvals", "/ai-alerts", "/reports"],
  "Workshop Staff": ["/dashboard", "/assets", "/workshop", "/ai-alerts"],
};

const WorkstationSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { role } = useRole();
  const { t } = useLanguage();
  const { config } = useCompany();

  const visibleItems = allNavItems.filter(item => roleNavLinks[role].includes(item.path));

  return (
    <>
      <aside
        data-tour="sidebar"
        className={`sticky top-0 h-screen flex flex-col border-r border-border bg-card transition-all duration-300 ${
          collapsed ? "w-16" : "w-56"
        }`}
      >
        <div className="flex items-center gap-2 border-b border-border px-3 py-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-sm">
            <Zap size={16} className="text-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="font-display text-sm font-bold text-foreground truncate">
              {config.companyName || "Nexuz Ai"}
            </span>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 scrollbar-hide">
          {visibleItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                title={collapsed ? t(item.labelKey) : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <item.icon size={18} className={active ? "text-primary" : ""} />
                {!collapsed && <span>{t(item.labelKey)}</span>}
                {active && !collapsed && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setExitOpen(true)}
          title={collapsed ? t("exitWorkstation") : undefined}
          className="flex items-center gap-3 border-t border-border px-3 py-3 text-muted-foreground hover:text-nexuz-red hover:bg-nexuz-red/5 transition"
        >
          <LogOut size={16} />
          {!collapsed && <span className="text-xs font-medium">{t("exitWorkstation")}</span>}
        </button>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center border-t border-border py-2 text-muted-foreground hover:text-foreground transition"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>

      <ExitWorkstationModal
        open={exitOpen}
        onClose={() => setExitOpen(false)}
        onConfirm={() => { setExitOpen(false); navigate("/"); }}
      />
    </>
  );
};

export default WorkstationSidebar;
