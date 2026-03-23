import { DollarSign, CreditCard, AlertTriangle, FileText, Download, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const pricingTiers = [
  { tier: "Tier 1", range: "1–15 trucks", price: "$17/truck" },
  { tier: "Tier 2", range: "16–30 trucks", price: "$15/truck" },
  { tier: "Tier 3", range: "31–75 trucks", price: "$13/truck" },
  { tier: "Tier 4", range: "76+ trucks", price: "Contact Sales" },
];

const trackingTiers = [
  { tier: "Tier 1", range: "1–15 trucks", price: "$17/truck/mo" },
  { tier: "Tier 2", range: "16–30 trucks", price: "$15/truck/mo" },
  { tier: "Tier 3", range: "31–75 trucks", price: "$13/truck/mo" },
  { tier: "Tier 4", range: "76+ trucks", price: "Contact Sales" },
];

const AdminSubscriptions = () => {
  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["client_companies"],
    queryFn: () => api.admin.listCompanies(),
  });

  const calculateMRR = () => {
    return companies.reduce((total, c) => {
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
  };

  const mrr = calculateMRR();
  const totalSubs = companies.length;
  const failedPayments = companies.filter(c => c.billing_status === "overdue").length;
  const pendingInvoices = companies.filter(c => c.billing_status === "pending").length;

  const kpis = [
    { label: "Monthly Recurring Revenue", value: `$${mrr.toLocaleString()}`, icon: DollarSign, color: "text-nexuz-green" },
    { label: "Total Subscriptions", value: totalSubs, icon: CreditCard, color: "text-primary" },
    { label: "Failed Payments", value: failedPayments, icon: AlertTriangle, color: "text-destructive" },
    { label: "Pending Invoices", value: pendingInvoices, icon: FileText, color: "text-nexuz-amber" },
  ];

  const platformTierCounts = pricingTiers.map(t => ({
    ...t,
    companies: companies.filter(c => c.plan === t.tier).length,
  }));

  const trackingTierCounts = trackingTiers.map(t => ({
    ...t,
    companies: companies.filter(c => c.tracking_tier === t.tier).length,
  }));

  // Build revenue by plan for chart
  const revenueByPlan = pricingTiers.map(t => {
    const planCompanies = companies.filter(c => c.plan === t.tier && c.status !== "suspended");
    const revenue = planCompanies.reduce((sum, c) => {
      const trucks = c.fleet_size || 0;
      let rate = 20;
      if (trucks > 75) rate = 15;
      else if (trucks > 30) rate = 15;
      else if (trucks > 15) rate = 17;
      return sum + trucks * rate;
    }, 0);
    return { plan: t.tier, revenue };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Subscriptions & Billing</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage platform subscriptions, tracking tiers, and revenue</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-xl border border-border bg-card p-4">
                <k.icon size={18} className={k.color} />
                <p className="text-xl font-bold text-foreground font-display mt-2">{k.value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{k.label}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Platform Pricing (per truck)</h3>
              <div className="space-y-3">
                {platformTierCounts.map((tier) => (
                  <div key={tier.tier} className="flex items-center justify-between rounded-lg border border-border p-3 hover:border-primary/20 transition">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{tier.tier}</p>
                      <p className="text-[11px] text-muted-foreground">{tier.range}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{tier.price}</p>
                      <p className="text-[10px] text-muted-foreground">{tier.companies} companies</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Tracking Tiers (per truck/month)</h3>
              <div className="space-y-3">
                {trackingTierCounts.map((tier) => (
                  <div key={tier.tier} className="flex items-center justify-between rounded-lg border border-border p-3 hover:border-accent/20 transition">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{tier.tier}</p>
                      <p className="text-[11px] text-muted-foreground">{tier.range}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-accent">{tier.price}</p>
                      <p className="text-[10px] text-muted-foreground">{tier.companies} companies</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Revenue by Plan</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenueByPlan}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,18%)" />
                <XAxis dataKey="plan" tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(220,10%,46%)" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(222,35%,8%)", border: "1px solid hsl(222,20%,18%)", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]} />
                <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                  {revenueByPlan.map((_, i) => (
                    <Cell key={i} fill={i === revenueByPlan.length - 1 ? "hsl(213,94%,48%)" : "hsl(213,94%,48%,0.5)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminSubscriptions;
