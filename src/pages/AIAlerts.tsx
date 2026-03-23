import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { Brain, AlertTriangle, CheckCircle, Clock, Bell, Archive, Calendar, RefreshCw, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

interface AIAlert {
  id: string;
  type: "critical" | "warning" | "info" | "success";
  category: string;
  title: string;
  description: string;
  truck?: string;
  time: string;
  actionLabel?: string;
  resolved: boolean;
  archived: boolean;
  archivedAt: string | null;
  createdAt: Date;
}

const severityToType: Record<string, AIAlert["type"]> = {
  critical: "critical",
  high: "warning",
  medium: "info",
  low: "success",
};

const typeColors = {
  critical: { bg: "bg-nexuz-red/10", border: "border-nexuz-red/30", icon: "text-nexuz-red", badge: "bg-nexuz-red/20 text-nexuz-red" },
  warning: { bg: "bg-nexuz-amber/10", border: "border-nexuz-amber/30", icon: "text-nexuz-amber", badge: "bg-nexuz-amber/20 text-nexuz-amber" },
  info: { bg: "bg-primary/10", border: "border-primary/30", icon: "text-primary", badge: "bg-primary/20 text-primary" },
  success: { bg: "bg-nexuz-green/10", border: "border-nexuz-green/30", icon: "text-nexuz-green", badge: "bg-nexuz-green/20 text-nexuz-green" },
};

const typeIcons = { critical: AlertTriangle, warning: Bell, info: Brain, success: CheckCircle };

const AIAlerts = () => {
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, rate } = useCurrency();
  const { maskText, maskTruckId } = useCompany();
  const [alerts, setAlerts] = useState<AIAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState<"active" | "archived">("active");
  const [archiveDays] = useState(90);

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getFleetAlerts();

      const mapped: AIAlert[] = (data.alerts || []).map((a: any, i: number) => ({
        id: `AI-${String(i + 1).padStart(3, "0")}`,
        type: severityToType[a.severity] || (a.condition === "Service Due" ? "warning" : "info"),
        category: a.category || "Operations",
        title: a.title || `Attention required for ${a.truck_id || a.plate || "fleet unit"}`,
        description: a.description || a.message || "Operational alert generated from live fleet data.",
        truck: a.truck_id || undefined,
        time: "Just now",
        actionLabel: a.status === "Maintenance Reset" ? "Take Action" : undefined,
        resolved: false,
        archived: false,
        archivedAt: null,
        createdAt: new Date(),
      }));
      setAlerts(mapped);
    } catch (e: any) {
      console.error("Failed to fetch AI alerts:", e);
      setError(e.message || "Failed to generate alerts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [role]);

  const roleCategoryMap: Record<string, string[]> = {
    Director: [],
    "Transport Manager": ["Fuel", "Border", "Dispatch", "Trip", "Compliance", "Delivery"],
    Accountant: ["Finance", "Compliance", "Insurance"],
    "Workshop Staff": ["Workshop", "Maintenance", "Parts"],
  };

  const roleFilteredAlerts = useMemo(() => {
    const allowedCategories = roleCategoryMap[role];
    if (!allowedCategories || allowedCategories.length === 0) return alerts;
    return alerts.filter(a => allowedCategories.includes(a.category));
  }, [alerts, role]);

  const activeAlerts = useMemo(() => roleFilteredAlerts.filter(a => !a.archived), [roleFilteredAlerts]);
  const archivedAlerts = useMemo(() => roleFilteredAlerts.filter(a => a.archived), [roleFilteredAlerts]);

  const displayAlerts = view === "active" ? activeAlerts : archivedAlerts;
  const filtered = filter === "All" ? displayAlerts : displayAlerts.filter(a => a.type === filter.toLowerCase());

  const criticalCount = activeAlerts.filter(a => a.type === "critical" && !a.resolved).length;
  const warningCount = activeAlerts.filter(a => a.type === "warning" && !a.resolved).length;

  const handleArchive = (id: string) => {
    setAlerts(prev => prev.map(a =>
      a.id === id ? { ...a, archived: true, archivedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) } : a
    ));
  };

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <Brain size={22} className="text-primary" />
            Nexy AI Alerts
          </h1>
          <p className="text-sm text-muted-foreground">
            {loading ? "Generating alerts..." : `${activeAlerts.length} active · ${criticalCount} critical · ${warningCount} warnings · ${archivedAlerts.length} archived`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchAlerts}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted transition disabled:opacity-50"
          >
            {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
            {loading ? "Generating..." : "Refresh Alerts"}
          </button>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <Calendar size={12} />
            <span>Auto-archive after {archiveDays} days</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 mb-5">
        {[
          { label: "Critical", count: criticalCount, color: "text-nexuz-red", icon: AlertTriangle },
          { label: "Warnings", count: warningCount, color: "text-nexuz-amber", icon: Bell },
          { label: "Info", count: activeAlerts.filter(a => a.type === "info").length, color: "text-primary", icon: Brain },
          { label: "Archived", count: archivedAlerts.length, color: "text-muted-foreground", icon: Archive },
        ].map((s, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
            <div className="flex items-center gap-2 mb-1"><s.icon size={14} className={s.color} /><span className="text-[10px] font-semibold text-muted-foreground uppercase">{s.label}</span></div>
            <p className={`font-display text-xl font-bold ${s.color}`}>{s.count}</p>
          </div>
        ))}
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex rounded-lg border border-border p-0.5 w-fit">
          <button onClick={() => setView("active")} className={`rounded-md px-4 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${view === "active" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            <Bell size={12} /> Active <span className="ml-1 rounded-full bg-background/20 px-1.5 py-0.5 text-[10px]">{activeAlerts.length}</span>
          </button>
          <button onClick={() => setView("archived")} className={`rounded-md px-4 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${view === "archived" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            <Archive size={12} /> Archived <span className="ml-1 rounded-full bg-background/20 px-1.5 py-0.5 text-[10px]">{archivedAlerts.length}</span>
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {["All", "Critical", "Warning", "Info", "Success"].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${filter === f ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>{f}</button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && alerts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 size={28} className="animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Nexy AI is analyzing fleet data...</p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center mb-4">
          <p className="text-sm text-destructive font-medium">{error}</p>
          <button onClick={fetchAlerts} className="mt-2 text-xs text-destructive underline">Try again</button>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(alert => {
          const colors = typeColors[alert.type];
          const Icon = typeIcons[alert.type];
          return (
            <div key={alert.id} className={`rounded-xl border ${colors.border} ${colors.bg} p-4 transition ${alert.resolved ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <Icon size={16} className={`${colors.icon} mt-0.5 shrink-0`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-sm font-bold text-foreground">{maskText(alert.title)}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${colors.badge}`}>{alert.category}</span>
                      {alert.resolved && <span className="rounded-full bg-nexuz-green/20 px-2 py-0.5 text-[9px] font-bold text-nexuz-green">Resolved</span>}
                      {alert.archived && <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] font-bold text-muted-foreground">Archived {alert.archivedAt}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">{maskText(alert.description)}</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className="text-[10px] text-muted-foreground">{alert.time}</span>
                      {alert.truck && <span className="font-mono text-[10px] font-bold text-primary bg-primary/10 rounded px-1.5 py-0.5">{maskTruckId(alert.truck)}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {alert.actionLabel && !alert.resolved && !alert.archived && (
                    <button onClick={e => e.stopPropagation()} className="rounded-lg bg-card border border-border px-3 py-1.5 text-[10px] font-bold text-foreground hover:bg-muted transition">
                      {alert.actionLabel}
                    </button>
                  )}
                  {!alert.archived && alert.resolved && (
                    <button onClick={() => handleArchive(alert.id)} className="rounded-lg border border-border px-2 py-1.5 text-[10px] font-bold text-muted-foreground hover:bg-muted transition flex items-center gap-1">
                      <Archive size={10} /> Archive
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {!loading && filtered.length === 0 && (
          <div className="py-12 text-center text-muted-foreground text-sm">No {view} alerts found</div>
        )}
      </div>

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default AIAlerts;
