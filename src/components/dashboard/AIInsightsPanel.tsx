import { useState } from "react";
import { Brain, Sparkles } from "lucide-react";

interface Insight {
  id: number;
  type: string;
  title: string;
  description: string;
  severity: "info" | "warning" | "alert" | "critical";
  truck: string;
  metric: string;
  timestamp: string;
}

const severityStyles = {
  info: { bg: "border-accent/30 bg-accent/5", icon: "text-accent", badge: "bg-accent/20 text-accent" },
  warning: { bg: "border-nexuz-amber/30 bg-nexuz-amber/5", icon: "text-nexuz-amber", badge: "bg-nexuz-amber/20 text-nexuz-amber" },
  alert: { bg: "border-nexuz-red/30 bg-nexuz-red/5", icon: "text-nexuz-red", badge: "bg-nexuz-red/20 text-nexuz-red" },
  critical: { bg: "border-nexuz-red/40 bg-nexuz-red/8", icon: "text-nexuz-red", badge: "bg-nexuz-red/30 text-nexuz-red" },
};

interface AIInsightsPanelProps {
  insights: Insight[];
  maskTruckId: (id: string) => string;
  maskText: (text: string) => string;
}

const AIInsightsPanel = ({ insights, maskTruckId, maskText }: AIInsightsPanelProps) => {
  const [expandedInsight, setExpandedInsight] = useState<number | null>(null);

  return (
    <div data-tour="ai-insights" className="lg:col-span-2 space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <Brain size={14} className="text-accent" />
        <h3 className="font-display text-sm font-bold text-foreground">AI Insights</h3>
        <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[9px] font-bold text-accent">NEXY</span>
      </div>
      {insights.map((insight) => {
        const style = severityStyles[insight.severity];
        return (
          <div
            key={insight.id}
            onClick={() => setExpandedInsight(expandedInsight === insight.id ? null : insight.id)}
            className={`rounded-xl border p-3.5 transition-all cursor-pointer hover:shadow-md ${style.bg}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <Sparkles size={14} className={`mt-0.5 shrink-0 ${style.icon}`} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{maskText(insight.title)}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-mono text-[10px] font-bold text-primary bg-primary/10 rounded px-1.5 py-0.5">{maskTruckId(insight.truck)}</span>
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${style.badge}`}>{insight.metric}</span>
                  </div>
                </div>
              </div>
              <span className="text-[9px] text-muted-foreground shrink-0">{insight.timestamp}</span>
            </div>
            {expandedInsight === insight.id && (
              <p className="mt-2.5 text-xs text-muted-foreground leading-relaxed animate-fade-in border-t border-border/50 pt-2.5">
                {maskText(insight.description)}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default AIInsightsPanel;
