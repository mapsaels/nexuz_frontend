import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { fleet, getCargoTripType, TRIP_LEG_PATTERNS } from "@/data/fleetData";
import fleetMap from "@/assets/fleet-map.jpg";
import {
  MapPin, Truck, AlertTriangle, Radio, Fuel, Clock, Activity,
  ChevronRight, Eye, Zap, Gauge, Navigation, Bell, Shield, Package, Droplets, FlaskConical
} from "lucide-react";

// ── Tracking-specific types & helpers ──────────────────
interface TrackingAlert {
  id: number;
  truckId: string;
  type: "fuel" | "delay" | "geofence" | "speed" | "idle";
  message: string;
  severity: "critical" | "warning" | "info";
  time: string;
}

const alerts: TrackingAlert[] = [
  { id: 1, truckId: "AF-102", type: "delay", message: "Border dwell exceeded 6h at Nakonde. Average: 4h 15m.", severity: "critical", time: "28m ago" },
  { id: 2, truckId: "AF-110", type: "geofence", message: "Route deviation detected — 12km off optimal corridor.", severity: "warning", time: "14m ago" },
  { id: 3, truckId: "AF-119", type: "fuel", message: "Fuel consumption 18% above Iveco fleet average (last 3 trips).", severity: "warning", time: "1h ago" },
  { id: 4, truckId: "AF-107", type: "idle", message: "Stationary at Kapiri Mposhi for 2h 10m after offloading.", severity: "info", time: "45m ago" },
  { id: 5, truckId: "AF-105", type: "speed", message: "Speed alert: 112 km/h on Lusaka-Chirundu stretch (limit: 100).", severity: "warning", time: "2h ago" },
];

const statusColors: Record<string, { dot: string; label: string }> = {
  "Dispatched": { dot: "bg-nexuz-green", label: "Moving" },
  "In-Country Transit": { dot: "bg-nexuz-green", label: "Transit" },
  "Loading in Progress": { dot: "bg-nexuz-green", label: "Loading" },
  "Moving to Loading Site": { dot: "bg-nexuz-green", label: "En Route" },
  "Border Arrival": { dot: "bg-nexuz-amber", label: "Border" },
  "Clearing Agent Engaged": { dot: "bg-nexuz-amber", label: "Clearing" },
  "Border Cleared": { dot: "bg-nexuz-amber", label: "Cleared" },
  "Offloading Complete": { dot: "bg-nexuz-red", label: "Offloaded" },
  "Arrival at Offloading": { dot: "bg-nexuz-red", label: "Arriving" },
  "Offloading in Progress": { dot: "bg-nexuz-red", label: "Offloading" },
  "Returning / Empty Leg": { dot: "bg-nexuz-cyan", label: "Returning" },
};

const driverBehavior = [
  { truckId: "AF-101", driver: "Kenneth Kimanta", speed: 82, idle: "0h 12m", fuel: "Normal", score: 94 },
  { truckId: "AF-105", driver: "Stephen Mulenga", speed: 88, idle: "0h 05m", fuel: "Normal", score: 91 },
  { truckId: "AF-110", driver: "Andrew Mutale", speed: 76, idle: "1h 20m", fuel: "High", score: 72 },
  { truckId: "AF-102", driver: "Joseph Banda", speed: 0, idle: "6h 42m", fuel: "Idle", score: 65 },
  { truckId: "AF-111", driver: "Charity Banda", speed: 68, idle: "0h 30m", fuel: "Normal", score: 88 },
];

const Tracking = () => {
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { maskTruckId } = useCompany();
  const { t } = useLanguage();

  const [selectedTruck, setSelectedTruck] = useState(0);
  const [alertFilter, setAlertFilter] = useState<string | null>(null);

  const activeTrucks = fleet.filter(tr => Object.keys(statusColors).includes(tr.status));
  const selected = activeTrucks[selectedTruck] || fleet[0];
  const sc = statusColors[selected.status] || { dot: "bg-muted-foreground", label: "—" };

  const filteredAlerts = alertFilter
    ? alerts.filter(a => a.truckId === alertFilter)
    : alerts;

  const tripTimeline = [
    { time: "06:00", event: "Departed Lusaka depot", icon: "🚛" },
    { time: "08:45", event: "Fuel stop — Kapiri Mposhi", icon: "⛽" },
    { time: "10:30", event: "Speed alert — 108 km/h", icon: "⚡" },
    { time: "12:15", event: "Arrived Serenje checkpoint", icon: "📍" },
    { time: "14:00", event: "Border arrival — Nakonde", icon: "🛃" },
    { time: "14:30", event: "Clearing agent engaged", icon: "📋" },
  ];

  const markerPositions = [
    { left: "15%", top: "25%" }, { left: "40%", top: "15%" },
    { left: "65%", top: "35%" }, { left: "30%", top: "50%" },
    { left: "55%", top: "60%" }, { left: "20%", top: "65%" },
    { left: "75%", top: "20%" }, { left: "45%", top: "40%" },
    { left: "70%", top: "52%" }, { left: "35%", top: "32%" },
    { left: "82%", top: "45%" }, { left: "25%", top: "42%" },
  ];

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <Navigation size={22} className="text-primary" />
            {t("liveTracking")}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Powered by Core Track · {activeTrucks.length} active trucks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-nexuz-green/20 bg-nexuz-green/5 px-2.5 py-1">
            <Radio size={10} className="text-nexuz-green status-pulse" />
            <span className="text-[10px] font-semibold text-nexuz-green">CORE TRACK</span>
          </div>
        </div>
      </div>

      {/* ═══ MAIN: Map (central) + Truck List (side) ═══ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 mb-5">
        {/* Live Map — 3 cols */}
        <div className="lg:col-span-3 rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="flex items-center gap-2">
              <MapPin size={14} className="text-primary" />
              <h3 className="font-display text-sm font-semibold text-foreground">Live Map</h3>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{activeTrucks.length} Tracked</span>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-green" /> Moving</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-amber" /> Border</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-red" /> Stopped</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-cyan" /> Returning</span>
            </div>
          </div>
          <div className="relative h-[420px] overflow-hidden">
            <img src={fleetMap} alt="Fleet tracking map" className="h-full w-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-card/20" />

            {/* Truck markers */}
            {activeTrucks.slice(0, 12).map((truck, i) => {
              const pos = markerPositions[i] || { left: "50%", top: "50%" };
              const color = statusColors[truck.status]?.dot || "bg-muted-foreground";
              const isSelected = i === selectedTruck;
              return (
                <button
                  key={truck.id}
                  onClick={() => { setSelectedTruck(i); setAlertFilter(null); }}
                  className={`absolute flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold transition-all hover:scale-110 ${
                    isSelected ? "bg-card border-2 border-primary shadow-lg z-20 scale-110" : "bg-card/80 border border-border backdrop-blur-sm"
                  }`}
                  style={pos}
                  title={`${maskTruckId(truck.id)} — ${truck.driver} — ${truck.status}`}
                >
                  <span className={`h-2 w-2 rounded-full ${color} ${isSelected ? "status-pulse" : ""}`} />
                  <span className="text-foreground">{maskTruckId(truck.id)}</span>
                </button>
              );
            })}

            {/* Selected truck overlay */}
            <div className="absolute left-3 bottom-3 max-w-sm rounded-xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur">
              <div className="mb-2 flex items-center gap-2">
                <Truck size={16} className="text-primary" />
                <span className="font-display text-base font-bold text-foreground">{maskTruckId(selected.id)}</span>
                <span className="font-mono text-[10px] text-muted-foreground">{selected.plate}</span>
                {(() => {
                  const tt = getCargoTripType(selected.cargo);
                  const Icon = tt === "Fuel Tanker" ? Droplets : tt === "Acid Tanker" ? FlaskConical : Package;
                  const bg = tt === "Fuel Tanker" ? "bg-nexuz-amber/15 text-nexuz-amber" : tt === "Acid Tanker" ? "bg-nexuz-purple/15 text-nexuz-purple" : "bg-primary/10 text-primary";
                  return <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${bg}`}><Icon size={8} />{tt === "Dry Cargo" ? "Dry" : tt === "Fuel Tanker" ? "Fuel" : "Acid"}</span>;
                })()}
                <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  sc.dot === "bg-nexuz-green" ? "bg-nexuz-green/20 text-nexuz-green" :
                  sc.dot === "bg-nexuz-amber" ? "bg-nexuz-amber/20 text-nexuz-amber" :
                  sc.dot === "bg-nexuz-red" ? "bg-nexuz-red/20 text-nexuz-red" :
                  "bg-nexuz-cyan/20 text-nexuz-cyan"
                }`}>{selected.status}</span>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <p>🚛 {selected.make} {selected.model}</p>
                <p>👤 {selected.driver}</p>
                <p>📦 {selected.cargo} · {selected.tonnage}t</p>
                <p>🗺️ {selected.currentRoute}</p>
                <p>⛽ Fuel: {selected.fuel}%</p>
                <p>⏱️ ETA: {selected.eta}</p>
              </div>
              {(() => {
                const tt = getCargoTripType(selected.cargo);
                const lp = TRIP_LEG_PATTERNS[tt];
                return (
                  <div className="flex items-center gap-1.5 mt-2 text-[9px]">
                    <span className={`rounded px-1 py-0.5 font-bold ${lp.outbound === "Loaded" ? "bg-nexuz-green/15 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>OUT: {lp.outbound}</span>
                    <span className="text-muted-foreground">→</span>
                    <span className={`rounded px-1 py-0.5 font-bold ${lp.returnLeg === "Loaded" ? "bg-nexuz-green/15 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>RET: {lp.returnLeg}</span>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Truck strip */}
          <div className="flex gap-1 overflow-x-auto border-t border-border p-2 scrollbar-hide">
            {activeTrucks.map((truck, i) => {
              const color = statusColors[truck.status]?.dot || "bg-muted-foreground";
              return (
                <button
                  key={truck.id}
                  onClick={() => setSelectedTruck(i)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                    i === selectedTruck ? "bg-primary/10 text-primary border border-primary/30" : "text-muted-foreground hover:bg-muted border border-transparent"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
                  {maskTruckId(truck.id)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Truck List / Summary Panel — 1 col */}
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Truck size={14} className="text-primary" />
              <h3 className="font-display text-sm font-semibold text-foreground">Active Trucks</h3>
            </div>
            <span className="text-[10px] text-muted-foreground">{activeTrucks.length} total</span>
          </div>
          <div className="max-h-[420px] overflow-y-auto scrollbar-hide">
            {activeTrucks.map((truck, i) => {
              const color = statusColors[truck.status]?.dot || "bg-muted-foreground";
              const label = statusColors[truck.status]?.label || truck.status;
              const isSelected = i === selectedTruck;
              return (
                <button
                  key={truck.id}
                  onClick={() => setSelectedTruck(i)}
                  className={`w-full flex items-center gap-3 border-b border-border px-3 py-2.5 text-left transition-all hover:bg-muted/50 ${
                    isSelected ? "bg-primary/5 border-l-2 border-l-primary" : ""
                  }`}
                >
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${color} ${isSelected ? "status-pulse" : ""}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-primary">{maskTruckId(truck.id)}</span>
                      {(() => {
                        const tt = getCargoTripType(truck.cargo);
                        const Icon = tt === "Fuel Tanker" ? Droplets : tt === "Acid Tanker" ? FlaskConical : Package;
                        const bg = tt === "Fuel Tanker" ? "bg-nexuz-amber/15 text-nexuz-amber" : tt === "Acid Tanker" ? "bg-nexuz-purple/15 text-nexuz-purple" : "bg-primary/10 text-primary";
                        return <span className={`inline-flex items-center gap-0.5 rounded-full px-1 py-0.5 text-[8px] font-bold ${bg}`}><Icon size={7} />{tt === "Dry Cargo" ? "Dry" : tt === "Fuel Tanker" ? "Fuel" : "Acid"}</span>;
                      })()}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-muted-foreground truncate">{truck.driver} · {truck.currentRoute}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-semibold text-foreground">{label}</span>
                    <p className="text-[9px] text-muted-foreground">ETA: {truck.eta}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══ BOTTOM GRID: Alerts + Driver Behavior + Trip Timeline ═══ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mb-5">
        {/* Alerts Panel */}
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Bell size={14} className="text-nexuz-red" />
              <h3 className="font-display text-sm font-semibold text-foreground">{t("alerts")}</h3>
              <span className="rounded-full bg-nexuz-red/10 px-2 py-0.5 text-[10px] font-bold text-nexuz-red">{filteredAlerts.length}</span>
            </div>
            {alertFilter && (
              <button onClick={() => setAlertFilter(null)} className="text-[10px] text-primary hover:underline">Clear filter</button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto scrollbar-hide">
            {filteredAlerts.map(alert => {
              const colors = {
                critical: { bg: "bg-nexuz-red/5 border-nexuz-red/20", icon: "text-nexuz-red" },
                warning: { bg: "bg-nexuz-amber/5 border-nexuz-amber/20", icon: "text-nexuz-amber" },
                info: { bg: "bg-accent/5 border-accent/20", icon: "text-accent" },
              };
              const c = colors[alert.severity];
              return (
                <button
                  key={alert.id}
                  onClick={() => {
                    const idx = activeTrucks.findIndex(t => t.id === alert.truckId);
                    if (idx >= 0) setSelectedTruck(idx);
                    setAlertFilter(alert.truckId);
                  }}
                  className={`w-full flex items-start gap-2.5 border-b border-border px-3 py-2.5 text-left transition-all hover:bg-muted/30 ${c.bg}`}
                >
                  <AlertTriangle size={12} className={`mt-0.5 shrink-0 ${c.icon}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="font-mono text-[10px] font-bold text-primary">{maskTruckId(alert.truckId)}</span>
                      <span className={`rounded px-1 py-0.5 text-[8px] font-bold uppercase ${c.bg} ${c.icon}`}>{alert.type}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{alert.message}</p>
                  </div>
                  <span className="text-[9px] text-muted-foreground shrink-0">{alert.time}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Driver Behavior */}
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Gauge size={14} className="text-nexuz-amber" />
              <h3 className="font-display text-sm font-semibold text-foreground">{t("driverBehavior")}</h3>
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto scrollbar-hide">
            {driverBehavior.map((d, i) => (
              <div key={i} className="flex items-center gap-3 border-b border-border px-3 py-2.5 last:border-0 hover:bg-muted/30 transition">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-bold text-primary">{maskTruckId(d.truckId)}</span>
                    <span className="text-xs text-foreground">{d.driver}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                    <span>🏎️ {d.speed} km/h</span>
                    <span>⏸️ {d.idle}</span>
                    <span className={d.fuel === "High" ? "text-nexuz-red font-bold" : ""}>⛽ {d.fuel}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`font-display text-lg font-bold ${
                    d.score >= 85 ? "text-nexuz-green" : d.score >= 70 ? "text-nexuz-amber" : "text-nexuz-red"
                  }`}>
                    {d.score}
                  </div>
                  <p className="text-[9px] text-muted-foreground">Score</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trip Timeline */}
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-primary" />
              <h3 className="font-display text-sm font-semibold text-foreground">{t("tripTimeline")}</h3>
            </div>
            <span className="font-mono text-[10px] text-primary">{maskTruckId(selected.id)}</span>
          </div>
          <div className="p-3 max-h-72 overflow-y-auto scrollbar-hide">
            <div className="relative pl-6">
              <div className="absolute left-2 top-1 bottom-1 w-px bg-border" />
              {tripTimeline.map((event, i) => (
                <div key={i} className="relative mb-3 last:mb-0">
                  <div className="absolute -left-4 top-1 h-2.5 w-2.5 rounded-full border-2 border-primary bg-card" />
                  <div className="rounded-lg bg-muted/30 border border-border px-3 py-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">{event.icon} {event.event}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{event.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </DashboardLayout>
  );
};

export default Tracking;
