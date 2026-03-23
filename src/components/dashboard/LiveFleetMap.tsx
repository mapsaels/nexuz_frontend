import { useState } from "react";
import { MapPin, Truck } from "lucide-react";
import fleetMap from "@/assets/fleet-map.jpg";

const statusMapColors: Record<string, { dot: string; label: string }> = {
  "Dispatched": { dot: "bg-nexuz-green", label: "In Transit" },
  "In-Country Transit": { dot: "bg-nexuz-green", label: "In Transit" },
  "Loading in Progress": { dot: "bg-nexuz-green", label: "Loading" },
  "Moving to Loading Site": { dot: "bg-nexuz-green", label: "Moving" },
  "Border Arrival": { dot: "bg-nexuz-amber", label: "Border" },
  "Clearing Agent Engaged": { dot: "bg-nexuz-amber", label: "Clearing" },
  "Border Cleared": { dot: "bg-nexuz-amber", label: "Cleared" },
  "Offloading Complete": { dot: "bg-nexuz-red", label: "Offloaded" },
  "Arrival at Offloading": { dot: "bg-nexuz-red", label: "Offloading" },
  "Offloading in Progress": { dot: "bg-nexuz-red", label: "Offloading" },
  "Returning / Empty Leg": { dot: "bg-nexuz-cyan", label: "Returning" },
};

export { statusMapColors };

interface LiveFleetMapProps {
  fleet: any[];
  maskTruckId: (id: string) => string;
}

const LiveFleetMap = ({ fleet, maskTruckId }: LiveFleetMapProps) => {
  const activeTrucks = fleet.filter(t => Object.keys(statusMapColors).includes(t.status));
  const [selectedMapTruck, setSelectedMapTruck] = useState(0);

  const selectedTruck = activeTrucks[selectedMapTruck] || fleet[0] || {
    id: "N/A", plate: "—", make: "No", model: "data", driver: "Unassigned",
    cargo: "No cargo", tonnage: 0, currentRoute: "No active route", status: "Waiting for Order", eta: "—",
  };

  return (
    <div data-tour="fleet-map" className="lg:col-span-3 rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-primary" />
          <h3 className="font-display text-sm font-semibold text-foreground">Live Fleet Map</h3>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{activeTrucks.length} Active</span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-green" /> Active</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-amber" /> Border</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-red" /> Offloaded</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-muted-foreground opacity-40" /> Muted</span>
        </div>
      </div>
      <div className="relative h-72 overflow-hidden">
        <img src={fleetMap} alt="Fleet map" className="h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-card/30" />

        {activeTrucks.slice(0, 10).map((truck, i) => {
          const positions = [
            { left: "18%", top: "28%" }, { left: "42%", top: "18%" },
            { left: "68%", top: "38%" }, { left: "32%", top: "52%" },
            { left: "58%", top: "62%" }, { left: "22%", top: "68%" },
            { left: "78%", top: "22%" }, { left: "48%", top: "42%" },
            { left: "72%", top: "55%" }, { left: "38%", top: "35%" },
          ];
          const pos = positions[i];
          const mapColor = statusMapColors[truck.status];
          const dotColor = mapColor?.dot || "bg-muted-foreground opacity-40";
          const isSelected = i === selectedMapTruck;
          return (
            <button
              key={truck.id}
              onClick={() => setSelectedMapTruck(i)}
              className={`absolute flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold transition-all hover:scale-110 ${
                isSelected ? "bg-card border border-primary shadow-lg z-10 scale-110" : "bg-card/80 border border-border backdrop-blur-sm"
              }`}
              style={pos}
              title={`${maskTruckId(truck.id)} — ${truck.status}`}
            >
              <span className={`h-2 w-2 rounded-full ${dotColor} ${isSelected ? "status-pulse" : ""}`} />
              <span className="text-foreground">{maskTruckId(truck.id)}</span>
            </button>
          );
        })}

        <div className="absolute left-3 bottom-3 max-w-xs rounded-lg border border-border bg-card/95 p-3 shadow-xl backdrop-blur">
          <div className="mb-1.5 flex items-center gap-2">
            <Truck size={14} className="text-primary" />
            <span className="font-display text-sm font-bold text-foreground">{maskTruckId(selectedTruck.id)}</span>
            <span className="font-mono text-[10px] text-muted-foreground">{selectedTruck.plate}</span>
          </div>
          <div className="space-y-0.5 text-xs text-muted-foreground">
            <p>🚛 {selectedTruck.make} {selectedTruck.model} · Driver: {selectedTruck.driver}</p>
            <p>📦 {selectedTruck.cargo} · {selectedTruck.tonnage}t</p>
            <p>🗺️ {selectedTruck.currentRoute}</p>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              statusMapColors[selectedTruck.status]?.dot === "bg-nexuz-green" ? "bg-nexuz-green/20 text-nexuz-green" :
              statusMapColors[selectedTruck.status]?.dot === "bg-nexuz-amber" ? "bg-nexuz-amber/20 text-nexuz-amber" :
              statusMapColors[selectedTruck.status]?.dot === "bg-nexuz-red" ? "bg-nexuz-red/20 text-nexuz-red" :
              "bg-primary/20 text-primary"
            }`}>
              {selectedTruck.status}
            </span>
            <span className="text-[10px] text-muted-foreground">ETA: {selectedTruck.eta}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto border-t border-border p-2 scrollbar-hide">
        {activeTrucks.map((truck, i) => {
          const mapColor = statusMapColors[truck.status];
          const dotColor = mapColor?.dot || "bg-muted-foreground";
          return (
            <button
              key={truck.id}
              onClick={() => setSelectedMapTruck(i)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                i === selectedMapTruck ? "bg-primary/10 text-primary border border-primary/30" : "text-muted-foreground hover:bg-muted border border-transparent"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
              {maskTruckId(truck.id)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LiveFleetMap;
