import { useState } from "react";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface FleetStatusCardsProps {
  onTrack: any[];
  needsAttention: any[];
  actionRequired: any[];
  maskTruckId: (id: string) => string;
}

const FleetStatusCards = ({ onTrack, needsAttention, actionRequired, maskTruckId }: FleetStatusCardsProps) => {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const cards = [
    { label: "On Track", count: onTrack.length, color: "nexuz-green", icon: CheckCircle, trucks: onTrack, desc: "Operating normally" },
    { label: "Needs Attention", count: needsAttention.length, color: "nexuz-amber", icon: AlertTriangle, trucks: needsAttention, desc: "Pending actions" },
    { label: "Action Required", count: actionRequired.length, color: "nexuz-red", icon: XCircle, trucks: actionRequired, desc: "Immediate action" },
  ];

  return (
    <div data-tour="fleet-status" className="grid grid-cols-1 gap-3 md:grid-cols-3 mb-5">
      {cards.map((card) => (
        <div
          key={card.label}
          onClick={() => setExpandedCard(expandedCard === card.label ? null : card.label)}
          className={`group rounded-xl border bg-card p-4 transition-all cursor-pointer hover:shadow-lg hover:-translate-y-0.5 ${
            expandedCard === card.label ? `border-${card.color}/40 shadow-md` : "border-border hover:border-primary/20"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${card.color}/10`}>
                <card.icon size={20} className={`text-${card.color}`} />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{card.label}</p>
                <p className="text-[10px] text-muted-foreground">{card.desc}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-display text-3xl font-bold text-${card.color}`}>{card.count}</p>
              <p className="text-[10px] text-muted-foreground">trucks</p>
            </div>
          </div>

          {expandedCard === card.label && (
            <div className="mt-3 border-t border-border pt-3 space-y-1.5 animate-fade-in">
              {card.trucks.slice(0, 5).map(t => (
                <div key={t.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 border border-border">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full bg-${card.color}`} />
                    <span className="font-mono text-xs font-bold text-primary">{maskTruckId(t.id)}</span>
                    <span className="text-[10px] text-muted-foreground">{t.make} {t.model}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{t.status}</span>
                </div>
              ))}
              {card.trucks.length > 5 && (
                <p className="text-[10px] text-muted-foreground text-center pt-1">+{card.trucks.length - 5} more</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default FleetStatusCards;
