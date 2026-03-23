import { MoreHorizontal, ChevronDown, AlertTriangle, Clock, FileText, Activity } from "lucide-react";
import { workshopFeed, openTasks, fleet, invoices, metrics } from "@/data/fleetData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// Workshop & Activity Feed
export const WorkshopFeed = () => (
  <div className="rounded-xl border border-border bg-card shadow-sm">
    <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
      <div className="flex items-center gap-2">
        <Activity size={14} className="text-primary" />
        <h4 className="font-display text-sm font-semibold text-foreground">Workshop & Activity Feed</h4>
      </div>
      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{workshopFeed.length} events</span>
    </div>
    <div className="max-h-[280px] overflow-y-auto scrollbar-hide">
      {workshopFeed.map((item, i) => {
        const typeColors = {
          parts: "bg-nexuz-green", repair: "bg-nexuz-amber", finance: "bg-nexuz-cyan", document: "bg-primary", dispatch: "bg-nexuz-purple"
        };
        return (
          <div key={i} className="flex items-center justify-between border-b border-border px-4 py-2.5 last:border-0 hover:bg-muted/30 transition">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`h-2 w-2 shrink-0 rounded-full ${typeColors[item.type]} shadow-sm`} />
              <span className="text-sm text-foreground truncate">{item.action}</span>
              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono font-medium text-primary">{item.truck}</span>
            </div>
            <span className="shrink-0 text-[10px] text-muted-foreground ml-2">{item.time}</span>
          </div>
        );
      })}
    </div>
  </div>
);

// Open Tasks
export const OpenTasks = () => {
  const priorityColors = {
    Critical: "bg-nexuz-red/20 text-nexuz-red",
    High: "bg-nexuz-amber/20 text-nexuz-amber",
    Medium: "bg-primary/20 text-primary",
  };
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <FileText size={14} className="text-nexuz-amber" />
          <h4 className="font-display text-sm font-semibold text-foreground">Open Tasks</h4>
        </div>
        <span className="rounded-full bg-nexuz-amber/10 px-2 py-0.5 text-[10px] font-bold text-nexuz-amber">{openTasks.length}</span>
      </div>
      <div className="max-h-[260px] overflow-y-auto scrollbar-hide">
        {openTasks.map((t, i) => (
          <div key={i} className="flex items-center justify-between border-b border-border px-4 py-2.5 last:border-0 hover:bg-muted/30 transition cursor-pointer">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold ${priorityColors[t.priority as keyof typeof priorityColors]}`}>{t.priority}</span>
              <span className="text-sm text-foreground truncate">{t.description}</span>
            </div>
            <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-primary ml-2">{t.truck}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Staff / Driver Activity
export const StaffActivity = () => {
  const activities = fleet.filter(t => ["Dispatched", "Loading in Progress", "Offloading Complete", "Border Arrival", "In-Country Transit"].includes(t.status)).slice(0, 6);
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h4 className="font-display text-sm font-semibold text-foreground">Driver Activity</h4>
        <Clock size={14} className="text-muted-foreground" />
      </div>
      <div className="max-h-[220px] overflow-y-auto scrollbar-hide">
        {activities.map((t, i) => (
          <div key={i} className="flex items-center justify-between border-b border-border px-4 py-2.5 last:border-0 hover:bg-muted/30 transition">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-nexuz-green shadow-sm" />
              <span className="text-sm font-medium text-foreground">{t.driver}</span>
              <span className="text-[10px] text-muted-foreground">{t.status}</span>
            </div>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-primary">{t.id}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Finance Pulse Chart
export const FinancePulse = ({ format = (v: number) => `$${v.toLocaleString()}` }: { format?: (v: number) => string }) => {
  const data = [
    { name: "Outstanding Inv.", value: metrics.outstandingInvoices },
    { name: "Outstanding Exp.", value: metrics.outstandingExpenses },
  ];
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h4 className="font-display text-sm font-semibold text-foreground">💰 Finance Pulse</h4>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Outstanding Invoices</span>
          <span className="font-display text-lg font-bold text-nexuz-amber">{format(metrics.outstandingInvoices)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Outstanding Expenses</span>
          <span className="font-display text-lg font-bold text-nexuz-red">{format(metrics.outstandingExpenses)}</span>
        </div>
        <div className="border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Net Position</span>
            <span className={`font-display text-lg font-bold ${metrics.outstandingInvoices > metrics.outstandingExpenses ? "text-nexuz-green" : "text-nexuz-red"}`}>
              {format(Math.abs(metrics.outstandingInvoices - metrics.outstandingExpenses))}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="rounded-lg bg-nexuz-green/10 border border-nexuz-green/20 p-2.5 text-center">
            <p className="text-[10px] text-muted-foreground">Paid Invoices</p>
            <p className="font-display text-sm font-bold text-nexuz-green">{format(invoices.filter(i => i.status === "Paid").reduce((s, i) => s + i.amount, 0))}</p>
          </div>
          <div className="rounded-lg bg-nexuz-red/10 border border-nexuz-red/20 p-2.5 text-center">
            <p className="text-[10px] text-muted-foreground">Locked (No POD)</p>
            <p className="font-display text-sm font-bold text-nexuz-red">{format(invoices.filter(i => i.status === "Locked").reduce((s, i) => s + i.balance, 0))}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Bulk Orders
export const BulkOrders = () => {
  const orders = fleet.filter(t => t.client !== "—").slice(0, 4);
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h4 className="font-display text-sm font-semibold text-foreground">📦 Active Loads</h4>
        <span className="text-[10px] text-muted-foreground">{orders.length} active</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[10px] text-muted-foreground uppercase tracking-wider">
              <th className="px-4 py-2">Truck</th>
              <th className="px-4 py-2">Client</th>
              <th className="px-4 py-2">Cargo</th>
              <th className="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((t, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition cursor-pointer">
                <td className="px-4 py-2.5 font-mono text-xs font-bold text-primary">{t.id}</td>
                <td className="px-4 py-2.5 text-foreground text-xs">{t.client}</td>
                <td className="px-4 py-2.5 text-muted-foreground text-xs">{t.cargo} · {t.tonnage}t</td>
                <td className="px-4 py-2.5">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{t.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Revenue Chart
export const RevenueChart = ({ format = (v: number) => `$${v.toLocaleString()}` }: { format?: (v: number) => string }) => {
  const data = [
    { month: "Sep", revenue: 52000, expenses: 34000 },
    { month: "Oct", revenue: 58000, expenses: 36000 },
    { month: "Nov", revenue: 62000, expenses: 38000 },
    { month: "Dec", revenue: 68000, expenses: 42000 },
    { month: "Jan", revenue: 71000, expenses: 40000 },
    { month: "Feb", revenue: metrics.grossRevenue / 6, expenses: metrics.totalExpenses / 6 },
  ];
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h4 className="font-display text-sm font-semibold text-foreground">📊 Revenue vs Expenses</h4>
      </div>
      <div className="p-4">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "11px" }}
              formatter={(value: number) => format(value)}
            />
            <Bar dataKey="revenue" fill="hsl(152, 69%, 45%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expenses" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
