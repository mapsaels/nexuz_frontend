import { useState } from "react";
import { MapPin, Truck, AlertTriangle, Radio } from "lucide-react";
import { fleet } from "@/data/fleetData";
import fleetMap from "@/assets/fleet-map.jpg";

const statusColors: Record<string, { bg: string; dot: string }> = {
  "Dispatched": { bg: "bg-nexuz-green/20 text-nexuz-green", dot: "bg-nexuz-green" },
  "Border Arrival": { bg: "bg-nexuz-amber/20 text-nexuz-amber", dot: "bg-nexuz-amber" },
  "Clearing Agent Engaged": { bg: "bg-nexuz-amber/20 text-nexuz-amber", dot: "bg-nexuz-amber" },
  "Border Cleared": { bg: "bg-nexuz-amber/20 text-nexuz-amber", dot: "bg-nexuz-amber" },
  "In-Country Transit": { bg: "bg-nexuz-green/20 text-nexuz-green", dot: "bg-nexuz-green" },
  "Offloading Complete": { bg: "bg-nexuz-red/20 text-nexuz-red", dot: "bg-nexuz-red" },
  "Loading in Progress": { bg: "bg-nexuz-green/20 text-nexuz-green", dot: "bg-nexuz-green" },
  "Maintenance Reset": { bg: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" },
  "Returning / Empty Leg": { bg: "bg-nexuz-cyan/20 text-nexuz-cyan", dot: "bg-nexuz-cyan" },
};

const FleetOverview = () => {
  const [selected, setSelected] = useState(0);
  const activeTrucks = fleet.filter(t =>
    ["Dispatched", "Border Arrival", "Clearing Agent Engaged", "Border Cleared", "In-Country Transit", "Loading in Progress", "Moving to Loading Site", "Arrival at Offloading", "Offloading in Progress", "Offloading Complete", "Returning / Empty Leg"].includes(t.status)
  );
  const t = activeTrucks[selected] || fleet[0];
  const sc = statusColors[t.status] || { bg: "bg-primary/20 text-primary", dot: "bg-primary" };

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-primary" />
          <h3 className="font-display text-sm font-semibold text-foreground">Fleet Overview</h3>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{activeTrucks.length} Active</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[10px]">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-green" /> Loaded</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-amber" /> Border</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-red" /> Offloaded</span>
          </div>
        </div>
      </div>
      <div className="relative h-64 overflow-hidden">
        <img src={fleetMap} alt="Fleet map" className="h-full w-full object-cover opacity-60" />
        {/* Overlay grid effect */}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-card/30" />
        
        {/* Simulated truck markers */}
        {activeTrucks.slice(0, 8).map((truck, i) => {
          const positions = [
            { left: "20%", top: "30%" }, { left: "45%", top: "20%" },
            { left: "70%", top: "40%" }, { left: "35%", top: "55%" },
            { left: "60%", top: "65%" }, { left: "25%", top: "70%" },
            { left: "80%", top: "25%" }, { left: "50%", top: "45%" },
          ];
          const pos = positions[i];
          const color = statusColors[truck.status]?.dot || "bg-primary";
          return (
            <button
              key={truck.id}
              onClick={() => setSelected(i)}
              className={`absolute flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold transition-all hover:scale-110 ${i === selected ? "bg-card border border-primary shadow-lg z-10 scale-110" : "bg-card/80 border border-border backdrop-blur-sm"}`}
              style={pos}
            >
              <span className={`h-2 w-2 rounded-full ${color} ${i === selected ? "status-pulse" : ""}`} />
              <span className="text-foreground">{truck.id}</span>
            </button>
          );
        })}

        {/* Selected truck info overlay */}
        <div className="absolute left-3 bottom-3 max-w-xs rounded-lg border border-border bg-card/95 p-3 shadow-xl backdrop-blur">
          <div className="mb-1.5 flex items-center gap-2">
            <Truck size={14} className="text-primary" />
            <span className="font-display text-sm font-bold text-foreground">{t.id}</span>
            <span className="font-mono text-[10px] text-muted-foreground">{t.plate}</span>
          </div>
          <div className="space-y-0.5 text-xs text-muted-foreground">
            <p>🚛 {t.make} {t.model} · Driver: {t.driver}</p>
            <p>📦 {t.cargo} · {t.tonnage}t</p>
            <p>🗺️ {t.currentRoute}</p>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${sc.bg}`}>
              {t.status}
            </span>
            <span className="text-[10px] text-muted-foreground">ETA: {t.eta}</span>
          </div>
        </div>
      </div>

      {/* Truck strip */}
      <div className="flex gap-1 overflow-x-auto border-t border-border p-2 scrollbar-hide">
        {activeTrucks.map((truck, i) => {
          const color = statusColors[truck.status]?.dot || "bg-primary";
          return (
            <button
              key={truck.id}
              onClick={() => setSelected(i)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                i === selected ? "bg-primary/10 text-primary border border-primary/30" : "text-muted-foreground hover:bg-muted border border-transparent"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
              {truck.id}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FleetOverview;
