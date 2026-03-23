import { Plug, Check, X, Clock, Settings, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const statusConfig: Record<string, { icon: React.ReactNode; color: string }> = {
  connected: { icon: <Check size={12} />, color: "text-nexuz-green bg-nexuz-green/10 border-nexuz-green/20" },
  disconnected: { icon: <X size={12} />, color: "text-muted-foreground bg-muted border-border" },
  pending: { icon: <Clock size={12} />, color: "text-nexuz-amber bg-nexuz-amber/10 border-nexuz-amber/20" },
};

const AdminIntegrations = () => {
  const { data: integrations = [], isLoading } = useQuery({
    queryKey: ["platform_integrations"],
    queryFn: () => api.admin.listIntegrations(),
  });

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Integrations</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage API connections and third-party services</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-110 transition">
          <Plug size={16} /> Add Integration
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {integrations.map((item) => {
          const sc = statusConfig[item.status] || statusConfig.disconnected;
          return (
            <div key={item.id} className="rounded-xl border border-border bg-card p-5 hover:border-primary/20 transition">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">{item.category}</p>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${sc.color}`}>
                  {sc.icon} {item.status}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-4">Usage: {item.usage_info}</p>
              <div className="flex gap-2">
                <button className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition">
                  <Settings size={12} className="inline mr-1" /> Configure
                </button>
                {item.status === "disconnected" && (
                  <button className="flex-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition">
                    Connect
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminIntegrations;
