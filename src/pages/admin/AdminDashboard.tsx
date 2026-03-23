import { Building2, Truck, MapPin, DollarSign, UserPlus, Users, AlertTriangle, AlertCircle, Info, Loader2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

// Still use mock data for charts/activity until we have more tables
const mrrGrowth = [
  { month: "Oct", revenue: 8200 }, { month: "Nov", revenue: 9800 },
  { month: "Dec", revenue: 11400 }, { month: "Jan", revenue: 13200 },
  { month: "Feb", revenue: 15100 }, { month: "Mar", revenue: 17500 },
];

const fleetGrowth = [
  { month: "Oct", trucks: 180 }, { month: "Nov", trucks: 220 },
  { month: "Dec", trucks: 260 }, { month: "Jan", trucks: 310 },
  { month: "Feb", trucks: 350 }, { month: "Mar", trucks: 380 },
];

const severityIcon: Record<string, React.ReactNode> = {
  high: <AlertTriangle size={14} className="text-destructive" />,
  medium: <AlertCircle size={14} className="text-nexuz-amber" />,
  low: <Info size={14} className="text-primary" />,
};

const AdminDashboard = () => {
  // Fetch real KPIs from client_companies
  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["client_companies"],
    queryFn: () => api.admin.listCompanies(),
  });

  const totalCompanies = companies.length;
  const activeTrucks = companies.reduce((sum, c) => sum + (c.fleet_size || 0), 0);
  const totalDrivers = companies.reduce((sum, c) => sum + (c.drivers || 0), 0);
  const activeCompanies = companies.filter(c => c.status === "active").length;
  const trialCompanies = companies.filter(c => c.status === "trial").length;

  // Calculate MRR based on pricing tiers
  const calculateMRR = () => {
    return companies.reduce((total, c) => {
      if (c.status === "suspended") return total;
      const trucks = c.fleet_size || 0;
      let rate = 20;
      if (trucks > 75) rate = 15;
      else if (trucks > 30) rate = 15;
      else if (trucks > 15) rate = 17;
      // Platform + tracking if applicable
      let revenue = trucks * rate;
      if (c.tracking_tier !== "None") revenue += trucks * rate;
      return total + revenue;
    }, 0);
  };

  const mrr = calculateMRR();

  const kpiCards = [
    { label: "Total Companies", value: totalCompanies, icon: Building2, color: "text-primary" },
    { label: "Active Trucks", value: activeTrucks.toLocaleString(), icon: Truck, color: "text-nexuz-green" },
    { label: "Active Companies", value: activeCompanies, icon: MapPin, color: "text-nexuz-cyan" },
    { label: "Monthly Revenue", value: `$${mrr.toLocaleString()}`, icon: DollarSign, color: "text-nexuz-amber" },
    { label: "On Trial", value: trialCompanies, icon: UserPlus, color: "text-nexuz-purple" },
    { label: "Total Drivers", value: totalDrivers.toLocaleString(), icon: Users, color: "text-accent" },
  ];

  // Recent activity from companies
  const recentCompanies = [...companies]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 8);

  const systemAlerts = [
    ...(companies.filter(c => c.billing_status === "overdue").map(c => ({
      id: c.id,
      message: `${c.name} — billing overdue`,
      severity: "high",
      time: "Action required",
    }))),
    ...(companies.filter(c => c.status === "suspended").map(c => ({
      id: c.id + "-sus",
      message: `${c.name} — account suspended`,
      severity: "medium",
      time: "Review needed",
    }))),
  ];

  if (systemAlerts.length === 0) {
    systemAlerts.push({ id: "ok", message: "All systems running smoothly", severity: "low", time: "Now" });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Platform Control Center</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time overview of the NEXUZ Ai platform</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {kpiCards.map((kpi) => (
              <div key={kpi.label} className="rounded-xl border border-border bg-card p-4 hover:border-primary/20 transition">
                <div className="flex items-center justify-between mb-2">
                  <kpi.icon size={18} className={kpi.color} />
                </div>
                <p className="text-xl font-bold text-foreground font-display">{kpi.value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{kpi.label}</p>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Revenue Growth</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={mrrGrowth}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(213,94%,48%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(213,94%,48%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,18%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(222,35%,8%)", border: "1px solid hsl(222,20%,18%)", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]} />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(213,94%,48%)" fill="url(#colorRevenue)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Fleet Growth</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={fleetGrowth}>
                  <defs>
                    <linearGradient id="colorFleet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(152,69%,45%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(152,69%,45%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,18%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} />
                  <Tooltip contentStyle={{ background: "hsl(222,35%,8%)", border: "1px solid hsl(222,20%,18%)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="trucks" stroke="hsl(152,69%,45%)" fill="url(#colorFleet)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Activity + Alerts */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Recent Companies</h3>
              <div className="space-y-3 max-h-[320px] overflow-y-auto">
                {recentCompanies.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No companies yet</p>
                ) : recentCompanies.map((c) => (
                  <div key={c.id} className="flex items-start gap-3 rounded-lg px-3 py-2 hover:bg-muted/50 transition">
                    <span className="text-lg">🏢</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{c.name} — {c.fleet_size} trucks ({c.status})</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">System Alerts</h3>
              <div className="space-y-3">
                {systemAlerts.map((alert) => (
                  <div key={alert.id} className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 ${
                    alert.severity === "high" ? "border-destructive/20 bg-destructive/5" :
                    alert.severity === "medium" ? "border-nexuz-amber/20 bg-nexuz-amber/5" :
                    "border-primary/20 bg-primary/5"
                  }`}>
                    {severityIcon[alert.severity]}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{alert.message}</p>
                      <p className="text-[10px] text-muted-foreground">{alert.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
