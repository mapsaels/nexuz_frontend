import { Brain, AlertTriangle, ToggleLeft, ToggleRight, TrendingUp, Target, Fuel, Route, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const iconMap: Record<string, React.ElementType> = {
  "Predictive Maintenance": Target,
  "Driver Risk Scoring": AlertTriangle,
  "Fuel Anomaly Detection": Fuel,
  "Route Optimization": Route,
  "Trip Cost Optimization": TrendingUp,
  "Load Matching": TrendingUp,
};

const colorMap: Record<string, string> = {
  "Predictive Maintenance": "text-primary",
  "Driver Risk Scoring": "text-nexuz-amber",
  "Fuel Anomaly Detection": "text-destructive",
  "Route Optimization": "text-nexuz-green",
  "Trip Cost Optimization": "text-nexuz-cyan",
  "Load Matching": "text-nexuz-purple",
};

const AdminAI = () => {
  const queryClient = useQueryClient();

  const { data: features = [], isLoading } = useQuery({
    queryKey: ["ai_features"],
    queryFn: () => api.admin.listAiFeatures(),
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      await api.admin.updateAiFeature(id, { enabled });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ai_features"] }),
  });

  const activeFeatures = features.filter((f) => f.enabled);

  const insightCards = activeFeatures
    .filter((f) => f.predictions > 0)
    .slice(0, 4)
    .map((f) => ({
      label: f.name,
      value: f.predictions.toLocaleString(),
      sub: `${f.accuracy}% accuracy`,
      icon: iconMap[f.name] || Target,
      color: colorMap[f.name] || "text-primary",
    }));

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">AI Engine Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure, monitor, and analyze NEXUZ Ai intelligence features</p>
      </div>

      {insightCards.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {insightCards.map((card) => (
            <div key={card.label} className="rounded-xl border border-border bg-card p-4">
              <card.icon size={18} className={card.color} />
              <p className="text-xl font-bold text-foreground font-display mt-2">{card.value}</p>
              <p className="text-[11px] text-muted-foreground">{card.label}</p>
              <p className="text-[10px] text-nexuz-green mt-0.5">{card.sub}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <Brain size={18} className="text-primary" />
          <p className="text-xl font-bold text-foreground font-display mt-2">{activeFeatures.length}/{features.length}</p>
          <p className="text-[11px] text-muted-foreground">Active AI Features</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] text-muted-foreground">AI Coverage</p>
            <p className="text-xs font-bold text-foreground">{features.length > 0 ? Math.round((activeFeatures.length / features.length) * 100) : 0}%</p>
          </div>
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${features.length > 0 ? (activeFeatures.length / features.length) * 100 : 0}%` }} />
          </div>
          <p className="text-[10px] text-muted-foreground mt-2">{features.reduce((sum, f) => sum + f.alerts, 0)} active alerts across all modules</p>
        </div>
      </div>

      <div className="space-y-3">
        {features.map((feature) => (
          <div key={feature.id} className={`rounded-xl border p-5 transition ${feature.enabled ? "border-primary/20 bg-primary/[0.02]" : "border-border bg-card"}`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="text-sm font-semibold text-foreground">{feature.name}</h3>
                  {feature.alerts > 0 && (
                    <span className="rounded-full bg-nexuz-amber/10 px-2 py-0.5 text-[10px] font-semibold text-nexuz-amber border border-nexuz-amber/20">
                      {feature.alerts} alerts
                    </span>
                  )}
                  {feature.enabled && Number(feature.accuracy) > 0 && (
                    <span className="rounded-full bg-nexuz-green/10 px-2 py-0.5 text-[10px] font-semibold text-nexuz-green border border-nexuz-green/20">
                      {feature.accuracy}% accuracy
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
                {feature.enabled && feature.predictions > 0 && (
                  <p className="text-[10px] text-muted-foreground mt-1">{feature.predictions.toLocaleString()} predictions this month</p>
                )}
              </div>
              <button onClick={() => toggleMutation.mutate({ id: feature.id, enabled: !feature.enabled })} className="ml-4 shrink-0">
                {feature.enabled ? (
                  <ToggleRight size={32} className="text-primary" />
                ) : (
                  <ToggleLeft size={32} className="text-muted-foreground" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminAI;
