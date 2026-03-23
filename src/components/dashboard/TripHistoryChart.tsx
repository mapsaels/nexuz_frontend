import { BarChart3, DollarSign, TrendingUp, Truck, Route, Gauge } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { UserRole } from "./DashboardLayout";

const tripHistoryData = [
  { category: "Idle Time", current: 12, previous: 18, unit: "hrs" },
  { category: "Extended Stops", current: 4, previous: 7, unit: "" },
  { category: "Route Deviations", current: 3, previous: 5, unit: "" },
  { category: "Border Delays", current: 6, previous: 9, unit: "" },
  { category: "On-Time Delivery", current: 82, previous: 74, unit: "%" },
];

interface TripHistoryChartProps {
  metrics: any;
  format: (n: number) => string;
  role: UserRole;
}

const TripHistoryChart = ({ metrics, format, role }: TripHistoryChartProps) => {
  const metricItems = [
    { icon: DollarSign, value: format(metrics.grossRevenue), label: "Gross Revenue", change: "+12.4%", color: "nexuz-green", financial: true },
    { icon: TrendingUp, value: format(metrics.netProfit), label: "Net Profit", change: "+8.2%", color: "primary", financial: true },
    { icon: Truck, value: String(metrics.activeTrucks), label: "Active Trucks", change: "", color: "nexuz-cyan", financial: false },
    { icon: Route, value: String(metrics.tripsCompleted), label: "Trips Completed", change: "+7%", color: "nexuz-amber", financial: false },
    { icon: Gauge, value: `${metrics.commandEfficiency}%`, label: "Command Efficiency", change: "+2.1%", color: "nexuz-purple", financial: false },
  ].filter(m => !m.financial || role !== "Workshop Staff");

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 mb-5">
      <div className="lg:col-span-2 rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <BarChart3 size={14} className="text-primary" />
            <h3 className="font-display text-sm font-semibold text-foreground">Trip History Analysis</h3>
          </div>
          <div className="flex items-center gap-3 text-[10px]">
            <span className="flex items-center gap-1"><span className="h-2 w-6 rounded-sm bg-primary" /> Current</span>
            <span className="flex items-center gap-1"><span className="h-2 w-6 rounded-sm bg-muted" /> Previous</span>
          </div>
        </div>
        <div className="p-4">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={tripHistoryData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="category" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "11px" }} />
              <Bar dataKey="current" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Current Period" />
              <Bar dataKey="previous" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} name="Previous Period" />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
            <div className="rounded-lg bg-nexuz-green/10 border border-nexuz-green/20 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground">Trip Similarity</p>
              <p className="font-display text-lg font-bold text-nexuz-green">87%</p>
            </div>
            <div className="rounded-lg bg-nexuz-amber/10 border border-nexuz-amber/20 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground">Potential Cost Impact</p>
              <p className="font-display text-lg font-bold text-nexuz-amber">{format(4200)}</p>
            </div>
            <div className="rounded-lg bg-primary/10 border border-primary/20 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground">Efficiency Score</p>
              <p className="font-display text-lg font-bold text-primary">{metrics.commandEfficiency}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {metricItems.map((m, i) => (
          <div key={i} className="group relative overflow-hidden rounded-xl border border-border bg-card p-3 transition-all hover:shadow-md hover:border-primary/20 hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-${m.color}/10`}>
                  <m.icon size={16} className={`text-${m.color}`} />
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-foreground">{m.value}</p>
                  <p className="text-[10px] text-muted-foreground">{m.label}</p>
                </div>
              </div>
              {m.change && (
                <span className="rounded-full bg-nexuz-green/10 px-1.5 py-0.5 text-[10px] font-bold text-nexuz-green">{m.change}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TripHistoryChart;
