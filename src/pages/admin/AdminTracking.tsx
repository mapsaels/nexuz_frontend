import { useState } from "react";
import { Radar, Wifi, WifiOff, ArrowUpDown, Search, DollarSign, Radio, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const trackingTierPricing = [
  { tier: "Tier 1", range: "1–15 trucks", price: "$17/truck/mo" },
  { tier: "Tier 2", range: "16–30 trucks", price: "$15/truck/mo" },
  { tier: "Tier 3", range: "31–75 trucks", price: "$13/truck/mo" },
  { tier: "Tier 4", range: "76+ trucks", price: "Contact Sales" },
];

const trackingStatusColors: Record<string, string> = {
  active: "bg-nexuz-green/10 text-nexuz-green border-nexuz-green/20",
  suspended: "bg-destructive/10 text-destructive border-destructive/20",
  trial: "bg-nexuz-amber/10 text-nexuz-amber border-nexuz-amber/20",
};

const AdminTracking = () => {
  const [search, setSearch] = useState("");

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["client_companies"],
    queryFn: () => api.admin.listCompanies(),
  });

  const totalDevices = companies.reduce((sum, c) => sum + (c.tracking_devices || 0), 0);
  const activeDevices = companies.filter(c => c.status === "active").reduce((sum, c) => sum + (c.tracking_devices || 0), 0);
  const offlineDevices = totalDevices - activeDevices;
  const trackingRevenue = companies.reduce((sum, c) => {
    if (c.tracking_tier === "None" || c.status === "suspended") return sum;
    const trucks = c.tracking_devices || 0;
    let rate = 20;
    if (trucks > 75) rate = 15;
    else if (trucks > 30) rate = 15;
    else if (trucks > 15) rate = 17;
    return sum + trucks * rate;
  }, 0);

  const kpis = [
    { label: "Total Devices", value: totalDevices.toLocaleString(), icon: Radar, color: "text-primary" },
    { label: "Active Devices", value: activeDevices.toLocaleString(), icon: Wifi, color: "text-nexuz-green" },
    { label: "Offline Devices", value: offlineDevices.toLocaleString(), icon: WifiOff, color: "text-destructive" },
    { label: "Tracking Revenue", value: `$${trackingRevenue.toLocaleString()}/mo`, icon: DollarSign, color: "text-nexuz-amber" },
  ];

  const companiesWithTracking = companies.filter(c => c.tracking_tier !== "None");
  const tierCounts = trackingTierPricing.map(t => ({
    ...t,
    companies: companiesWithTracking.filter(c => c.tracking_tier === t.tier).length,
  }));

  const filtered = companies.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.country.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Core Track Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage client Core Track subscriptions, tiers, and device connections</p>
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

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Core Track Tier Pricing</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {tierCounts.map((tier) => (
                <div key={tier.tier} className="rounded-lg border border-border p-4 hover:border-primary/20 transition text-center">
                  <p className="text-sm font-semibold text-foreground">{tier.tier}</p>
                  <p className="text-[11px] text-muted-foreground">{tier.range}</p>
                  <p className="text-lg font-bold text-primary mt-2">{tier.price}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{tier.companies} companies</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative max-w-sm">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search companies..." className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Company</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden md:table-cell">Fleet Size</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Tracking Tier</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden lg:table-cell">Devices</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((company) => (
                    <tr key={company.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{company.name}</p>
                        <p className="text-[10px] text-muted-foreground">{company.country}</p>
                      </td>
                      <td className="px-4 py-3 text-center text-foreground hidden md:table-cell">{company.fleet_size}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">{company.tracking_tier}</span>
                      </td>
                      <td className="px-4 py-3 text-center hidden lg:table-cell">
                        <div className="flex items-center justify-center gap-1">
                          <Radio size={12} className="text-nexuz-green" />
                          <span className="text-foreground">{company.tracking_devices}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${trackingStatusColors[company.status] || ""}`}>
                          {company.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminTracking;
