import { Activity, Users, Clock } from "lucide-react";
import { workshopFeed } from "@/data/fleetData";

interface WorkshopActivitySectionProps {
  fleet: any[];
  maskTruckId: (id: string) => string;
}

const WorkshopActivitySection = ({ fleet, maskTruckId }: WorkshopActivitySectionProps) => (
  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 mb-5">
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Workshop & Activity Feed</h4>
        </div>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{workshopFeed.length} events</span>
      </div>
      <div className="max-h-52 overflow-y-auto scrollbar-hide">
        {workshopFeed.map((item, i) => {
          const typeColors: Record<string, string> = {
            parts: "bg-nexuz-green", repair: "bg-nexuz-amber", finance: "bg-nexuz-cyan", document: "bg-primary", dispatch: "bg-nexuz-purple"
          };
          return (
            <div key={i} className="flex items-center justify-between border-b border-border px-4 py-2.5 last:border-0 hover:bg-muted/30 transition">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`h-2 w-2 shrink-0 rounded-full ${typeColors[item.type]} shadow-sm`} />
                <span className="text-sm text-foreground truncate">{item.action}</span>
                <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono font-medium text-primary">{maskTruckId(item.truck)}</span>
              </div>
              <span className="shrink-0 text-[10px] text-muted-foreground ml-2">{item.time}</span>
            </div>
          );
        })}
      </div>
    </div>

    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Users size={14} className="text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Staff & Workstation Activity</h4>
        </div>
        <Clock size={14} className="text-muted-foreground" />
      </div>
      <div className="max-h-52 overflow-y-auto scrollbar-hide">
        {fleet.filter(t =>
          ["Dispatched", "Loading in Progress", "Offloading Complete", "Border Arrival", "In-Country Transit"].includes(t.status)
        ).slice(0, 8).map((t, i) => (
          <div key={i} className="flex items-center justify-between border-b border-border px-4 py-2.5 last:border-0 hover:bg-muted/30 transition">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-nexuz-green shadow-sm" />
              <span className="text-sm font-medium text-foreground">{t.driver}</span>
              <span className="text-[10px] text-muted-foreground">{t.status}</span>
            </div>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-primary">{maskTruckId(t.id)}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default WorkshopActivitySection;
