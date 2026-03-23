import { useState } from "react";
import { Truck, User, Phone, CreditCard, CheckCircle, Lock, Fuel } from "lucide-react";
import { fleet } from "@/data/fleetData";

export const DispatchTool = () => {
  const [selectedTruck, setSelectedTruck] = useState<string | null>(null);
  const [driverName, setDriverName] = useState("");
  const [phone, setPhone] = useState("");
  const [nrc, setNrc] = useState("");
  const [dispatched, setDispatched] = useState<string[]>([]);

  // Show trucks that can be dispatched
  const dispatchableTrucks = fleet.filter(t =>
    ["Loading in Progress", "Pre-Dispatch Gate", "Waiting for Order", "Order Received", "Maintenance Reset"].includes(t.status)
  );

  const handleDispatch = (type: "loaded" | "offloaded") => {
    if (selectedTruck && driverName && phone && nrc) {
      setDispatched(prev => [...prev, selectedTruck]);
      setSelectedTruck(null);
      setDriverName("");
      setPhone("");
      setNrc("");
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Truck size={14} className="text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Dispatch Tool</h4>
        </div>
        <span className="text-[10px] text-muted-foreground">{dispatchableTrucks.length} available</span>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <label className="mb-1.5 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Select Truck ID</label>
          <div className="flex flex-wrap gap-1.5">
            {dispatchableTrucks.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTruck(t.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  selectedTruck === t.id ? "border-primary bg-primary/10 text-primary" :
                  dispatched.includes(t.id) ? "border-nexuz-green bg-nexuz-green/10 text-nexuz-green" :
                  "border-border text-foreground hover:bg-muted"
                }`}
              >
                {dispatched.includes(t.id) && <CheckCircle size={10} className="mr-1 inline" />}
                {t.id}
                <span className="ml-1 text-[9px] text-muted-foreground">{t.make}</span>
              </button>
            ))}
          </div>
        </div>
        {selectedTruck && (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <label className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider"><User size={9} /> Full Name</label>
                <input value={driverName} onChange={e => setDriverName(e.target.value)} placeholder="Driver full name" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider"><Phone size={9} /> Phone</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+260..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider"><CreditCard size={9} /> NRC / Passport</label>
                <input value={nrc} onChange={e => setNrc(e.target.value)} placeholder="NRC or Passport #" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleDispatch("loaded")} disabled={!driverName || !phone || !nrc} className="flex-1 rounded-xl bg-nexuz-green px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed nexuz-glow-green">
                🟢 LOADED
              </button>
              <button onClick={() => handleDispatch("offloaded")} disabled={!driverName || !phone || !nrc} className="flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed nexuz-glow-sm">
                🔵 OFFLOADED
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
