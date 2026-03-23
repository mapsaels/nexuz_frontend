import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { TrendingUp, Users, Building2, Truck, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const COLORS = [
  "hsl(213,94%,48%)", "hsl(152,69%,45%)", "hsl(190,90%,50%)", "hsl(38,92%,50%)",
  "hsl(270,70%,55%)", "hsl(0,72%,55%)", "hsl(213,94%,58%)", "hsl(152,69%,60%)",
  "hsl(190,90%,40%)", "hsl(38,92%,40%)",
];

const chartStyle = { background: "hsl(222,35%,8%)", border: "1px solid hsl(222,20%,18%)", borderRadius: 8, fontSize: 12 };

const AdminAnalytics = () => {
  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["client_companies"],
    queryFn: () => api.admin.listCompanies(),
  });

  const { data: summary } = useQuery({
    queryKey: ["analytics_summary"],
    queryFn: () => api.admin.getAnalyticsSummary(),
  });

  const totalUsers = summary?.users ?? 0;
  const totalTrucks = companies.reduce((s, c) => s + (c.fleet_size || 0), 0);
  const totalCompanies = companies.length;

  const calculateMRR = () => companies.reduce((total, c) => {
    if (c.status === "suspended") return total;
    const trucks = c.fleet_size || 0;
    let rate = 20;
    if (trucks > 75) rate = 15;
    else if (trucks > 30) rate = 15;
    else if (trucks > 15) rate = 17;
    let revenue = trucks * rate;
    if (c.tracking_tier !== "None") revenue += trucks * rate;
    return total + revenue;
  }, 0);

  const mrr = calculateMRR();

  const metrics = [
    { label: "Monthly Revenue", value: `$${mrr.toLocaleString()}`, sub: `${totalCompanies} companies`, icon: TrendingUp, color: "text-nexuz-green" },
    { label: "Total Users", value: totalUsers.toLocaleString(), sub: `Across all companies`, icon: Users, color: "text-primary" },
    { label: "Total Companies", value: totalCompanies.toLocaleString(), sub: `${companies.filter(c => c.status === "active").length} active`, icon: Building2, color: "text-nexuz-cyan" },
    { label: "Total Fleet", value: totalTrucks.toLocaleString(), sub: `${companies.reduce((s, c) => s + (c.drivers || 0), 0)} drivers`, icon: Truck, color: "text-nexuz-amber" },
  ];

  // Fleet by country from real data
  const countryMap = new Map<string, number>();
  companies.forEach(c => {
    countryMap.set(c.country, (countryMap.get(c.country) || 0) + (c.fleet_size || 0));
  });
  const fleetByCountry = Array.from(countryMap.entries())
    .map(([country, trucks]) => ({ country, trucks }))
    .sort((a, b) => b.trucks - a.trucks);

  // Revenue by plan
  const revenueByPlan = ["Tier 1", "Tier 2", "Tier 3", "Tier 4"].map(plan => {
    const planCompanies = companies.filter(c => c.plan === plan && c.status !== "suspended");
    const revenue = planCompanies.reduce((sum, c) => {
      const trucks = c.fleet_size || 0;
      let rate = 20;
      if (trucks > 75) rate = 15;
      else if (trucks > 30) rate = 15;
      else if (trucks > 15) rate = 17;
      return sum + trucks * rate;
    }, 0);
    return { plan, revenue, companies: planCompanies.length };
  });

  // Companies by status
  const statusData = [
    { status: "Active", count: companies.filter(c => c.status === "active").length },
    { status: "Trial", count: companies.filter(c => c.status === "trial").length },
    { status: "Suspended", count: companies.filter(c => c.status === "suspended").length },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Platform Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time growth metrics from your platform data</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-border bg-card p-4">
            <m.icon size={18} className={m.color} />
            <p className="text-xl font-bold text-foreground font-display mt-2">{m.value}</p>
            <p className="text-[11px] text-muted-foreground">{m.label}</p>
            <p className="text-[10px] text-nexuz-green mt-1">{m.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Revenue by Plan</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueByPlan}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,18%)" />
              <XAxis dataKey="plan" tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={chartStyle} formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]} />
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                {revenueByPlan.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Companies by Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,18%)" />
              <XAxis dataKey="status" tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} />
              <Tooltip contentStyle={chartStyle} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                <Cell fill="hsl(152,69%,45%)" />
                <Cell fill="hsl(38,92%,50%)" />
                <Cell fill="hsl(0,72%,55%)" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {fleetByCountry.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground mb-4">Fleet by Country</h3>
            <ResponsiveContainer width="100%" height={Math.max(200, fleetByCountry.length * 40)}>
              <BarChart data={fleetByCountry} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,18%)" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} />
                <YAxis dataKey="country" type="category" tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} width={90} />
                <Tooltip contentStyle={chartStyle} />
                <Bar dataKey="trucks" radius={[0, 6, 6, 0]}>
                  {fleetByCountry.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;
