import { DollarSign, TrendingUp, Truck, Route, Gauge } from "lucide-react";
import { metrics } from "@/data/fleetData";

interface MetricsRibbonProps {
  format?: (usd: number) => string;
}

const MetricsRibbon = ({ format = (v) => `$${v.toLocaleString()}` }: MetricsRibbonProps) => {
  const items = [
    { icon: DollarSign, value: format(metrics.grossRevenue), label: "Gross Revenue", change: "+12.4%", color: "from-nexuz-green/20 to-nexuz-green/5 text-nexuz-green" },
    { icon: TrendingUp, value: format(metrics.netProfit), label: "Net Profit", change: "+8.2%", color: "from-primary/20 to-primary/5 text-primary" },
    { icon: Truck, value: String(metrics.activeTrucks), label: "Active Trucks", change: "", color: "from-nexuz-cyan/20 to-nexuz-cyan/5 text-nexuz-cyan" },
    { icon: Route, value: String(metrics.tripsCompleted), label: "Trips Completed", change: "+7%", color: "from-nexuz-amber/20 to-nexuz-amber/5 text-nexuz-amber" },
    { icon: Gauge, value: `${metrics.commandEfficiency}%`, label: "Command Efficiency", change: "+2.1%", color: "from-nexuz-purple/20 to-nexuz-purple/5 text-nexuz-purple" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
      {items.map((m, i) => (
        <div key={i} className="group relative overflow-hidden rounded-xl border border-border bg-card p-3.5 transition-all hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5">
          <div className="flex items-start justify-between">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${m.color}`}>
              <m.icon size={18} />
            </div>
            {m.change && (
              <span className="rounded-full bg-nexuz-green/10 px-1.5 py-0.5 text-[10px] font-bold text-nexuz-green">{m.change}</span>
            )}
          </div>
          <p className="mt-2 font-display text-xl font-bold text-foreground">{m.value}</p>
          <p className="text-[11px] text-muted-foreground">{m.label}</p>
        </div>
      ))}
    </div>
  );
};

export default MetricsRibbon;
