import { useState } from "react";
import { AlertCircle, Activity, LogIn, Bug, UserCheck, Building2, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const levelColors: Record<string, string> = {
  error: "text-destructive bg-destructive/10",
  warning: "text-nexuz-amber bg-nexuz-amber/10",
  info: "text-primary bg-primary/10",
};

const AdminSupport = () => {
  const [tab, setTab] = useState<"overview" | "companies" | "activity">("overview");

  const { data: companies = [], isLoading: loadingCompanies } = useQuery({
    queryKey: ["client_companies"],
    queryFn: () => api.admin.listCompanies(),
  });

  const { data: pendingProfiles = [], isLoading: loadingPending } = useQuery({
    queryKey: ["pending_users"],
    queryFn: () => api.admin.listPendingUsers(),
  });

  const { data: approvedProfiles = [], isLoading: loadingApproved } = useQuery({
    queryKey: ["approved_users"],
    queryFn: () => api.admin.listApprovedUsers(),
  });

  const profiles = [...approvedProfiles, ...pendingProfiles].sort(
    (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
  );

  const isLoading = loadingCompanies || loadingPending || loadingApproved;

  const overdueCompanies = companies.filter(c => c.billing_status === "overdue");
  const suspendedCompanies = companies.filter(c => c.status === "suspended");
  const trialCompanies = companies.filter(c => c.status === "trial");

  // Generate system alerts from real data
  const systemAlerts = [
    ...overdueCompanies.map(c => ({ level: "error" as const, message: `${c.name} — billing overdue`, source: "billing", time: "Action required" })),
    ...suspendedCompanies.map(c => ({ level: "warning" as const, message: `${c.name} — account suspended`, source: "accounts", time: "Review needed" })),
    ...trialCompanies.map(c => ({ level: "info" as const, message: `${c.name} — trial account (${c.fleet_size} trucks)`, source: "onboarding", time: new Date(c.created_at).toLocaleDateString() })),
  ];

  if (systemAlerts.length === 0) {
    systemAlerts.push({ level: "info" as const, message: "All systems running smoothly — no issues detected", source: "system", time: "Now" });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Support & System Logs</h1>
        <p className="text-sm text-muted-foreground mt-1">Monitor system health and platform status</p>
      </div>

      <div className="flex gap-1 rounded-xl border border-border bg-card p-1">
        {[
          { id: "overview" as const, label: "System Alerts", icon: Bug },
          { id: "companies" as const, label: "Company Overview", icon: Building2 },
          { id: "activity" as const, label: "Recent Users", icon: Activity },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
              tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/* KPI summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xl font-bold text-foreground font-display">{companies.length}</p>
          <p className="text-[11px] text-muted-foreground">Total Companies</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xl font-bold text-foreground font-display">{profiles.length}</p>
          <p className="text-[11px] text-muted-foreground">Registered Users</p>
        </div>
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
          <p className="text-xl font-bold text-destructive font-display">{overdueCompanies.length}</p>
          <p className="text-[11px] text-muted-foreground">Billing Issues</p>
        </div>
        <div className="rounded-xl border border-nexuz-amber/20 bg-nexuz-amber/5 p-4">
          <p className="text-xl font-bold text-nexuz-amber font-display">{trialCompanies.length}</p>
          <p className="text-[11px] text-muted-foreground">On Trial</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-primary" /></div>
      ) : (
        <>
          {tab === "overview" && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Level</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Message</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden md:table-cell">Source</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden lg:table-cell">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {systemAlerts.map((alert, i) => (
                    <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${levelColors[alert.level]}`}>{alert.level}</span>
                      </td>
                      <td className="px-4 py-3 text-foreground">{alert.message}</td>
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs hidden md:table-cell">{alert.source}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">{alert.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "companies" && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Company</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden md:table-cell">Country</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Fleet</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden lg:table-cell">Billing</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden lg:table-cell">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((c) => (
                    <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{c.name}</p>
                        {c.contact_email && <p className="text-[10px] text-muted-foreground">{c.contact_email}</p>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{c.country}</td>
                      <td className="px-4 py-3 text-center text-foreground">{c.fleet_size}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          c.status === "active" ? "bg-nexuz-green/10 text-nexuz-green border-nexuz-green/20" :
                          c.status === "trial" ? "bg-nexuz-amber/10 text-nexuz-amber border-nexuz-amber/20" :
                          "bg-destructive/10 text-destructive border-destructive/20"
                        }`}>{c.status}</span>
                      </td>
                      <td className="px-4 py-3 text-center hidden lg:table-cell">
                        <span className={`text-xs font-medium ${c.billing_status === "overdue" ? "text-destructive" : "text-muted-foreground"}`}>{c.billing_status}</span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">{new Date(c.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {companies.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No companies registered yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "activity" && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">User</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden md:table-cell">Company</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Onboarded</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((p) => (
                    <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                      <td className="px-4 py-3 text-foreground font-medium">{p.user_name || "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{p.company_name || "—"}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          p.is_onboarded ? "bg-nexuz-green/10 text-nexuz-green" : "bg-muted text-muted-foreground"
                        }`}>{p.is_onboarded ? "Yes" : "No"}</span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {profiles.length === 0 && (
                    <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No users registered yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminSupport;
