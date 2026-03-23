import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { STATUS_LOOP, TRIP_LEG_PATTERNS, getCargoTripType, type TruckType, clients as clientsData } from "@/data/fleetData";
import { useFleetData } from "@/hooks/useFleetData";
import { ChevronRight, Lock, CheckCircle, AlertTriangle, Fuel, PenLine, MapPin, Plus, FileText, X, Truck, Users, Package, Droplets, FlaskConical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import POLPODSelector from "@/components/dashboard/POLPODSelector";
import { api } from "@/lib/api";

const Trips = () => {
  const queryClient = useQueryClient();
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { maskTruckId, config } = useCompany();
  const { fleet, loadingOrders } = useFleetData();
  const [filter, setFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState<TruckType | "All">("All");
  const [selectedTruck, setSelectedTruck] = useState<string | null>(null);
  const { toast } = useToast();

  // Pre-dispatch gate modal state
  const [gateModal, setGateModal] = useState<string | null>(null);
  const [fuelLiters, setFuelLiters] = useState("");
  const [fuelSupplier, setFuelSupplier] = useState("");
  const [fuelPrice, setFuelPrice] = useState("");
  const [tolls, setTolls] = useState("");
  const [sig1, setSig1] = useState(false);
  const [sig2, setSig2] = useState(false);

  // LO Creation modal
  const [loModal, setLoModal] = useState(false);
  const [loClient, setLoClient] = useState("");
  const [loCargo, setLoCargo] = useState("");
  const [loTonnage, setLoTonnage] = useState("");
  const [loRoute, setLoRoute] = useState("");
  const [loCountry, setLoCountry] = useState("");
  const [loCities, setLoCities] = useState<string[]>([]);
  const [loTrucks, setLoTrucks] = useState<string[]>([]);
  const [loTypeOverride, setLoTypeOverride] = useState<TruckType | "auto">("auto");
  const [loReturnEmpty, setLoReturnEmpty] = useState(false);

  // LO List modal
  const [loListModal, setLoListModal] = useState(false);

  const statusGroups = ["All", "Active (On Route)", "At Facility", "Garage / Idle", "Gate Pending"];
  const filtered = fleet.filter(t => {
    // Type filter
    if (typeFilter !== "All" && getCargoTripType(t.cargo) !== typeFilter) return false;
    // Status filter
    if (filter === "All") return true;
    if (filter === "Active (On Route)") return ["Dispatched", "Border Arrival", "Clearing Agent Engaged", "Border Cleared", "In-Country Transit", "Moving to Loading Site", "Returning / Empty Leg"].includes(t.status);
    if (filter === "At Facility") return ["Loading in Progress", "Offloading in Progress", "Offloading Complete", "Arrival at Offloading"].includes(t.status);
    if (filter === "Garage / Idle") return ["Maintenance Reset", "Waiting for Order", "Order Received", "Trip Reconciliation"].includes(t.status);
    if (filter === "Gate Pending") return ["Pre-Dispatch Gate", "POD Uploaded", "Invoicing Gate", "LO Created", "Truck Assigned", "Driver Assigned"].includes(t.status);
    return true;
  });

  const selected = selectedTruck ? fleet.find(t => t.id === selectedTruck) : null;

  const stepColor = (step: number, currentStep: number) => {
    if (step < currentStep) return "bg-nexuz-green text-primary-foreground";
    if (step === currentStep) return "bg-primary text-primary-foreground animate-pulse";
    return "bg-muted text-muted-foreground";
  };

  const generateLONumber = () => {
    const d = new Date();
    const num = String(loadingOrders.length + 1).padStart(4, "0");
    return `${config.fleetPrefix}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}-${d.getFullYear()}-${num}`;
  };

  const createLoadingOrderMutation = useMutation({
    mutationFn: (orderNumber: string) =>
      api.createLoadingOrder({
        order_number: orderNumber,
        order_date: new Date().toISOString(),
        truck_ids: loTrucks,
        client_name: loClient,
        cargo: loCargo,
        tonnage: Number(loTonnage || 0),
        route: loRoute,
        status: "Draft",
        created_by: role,
      }),
    onSuccess: (_, orderNumber) => {
      queryClient.invalidateQueries({ queryKey: ["fleet_loading_orders"] });
      toast({ title: "Loading Order Created", description: `${orderNumber} saved to MySQL.` });
      setLoModal(false);
      setLoClient("");
      setLoCargo("");
      setLoTonnage("");
      setLoRoute("");
      setLoCountry("");
      setLoCities([]);
      setLoTrucks([]);
      setLoTypeOverride("auto");
      setLoReturnEmpty(false);
    },
    onError: (error: any) => {
      toast({ title: "Loading Order Failed", description: error?.message || "Could not save loading order.", variant: "destructive" });
    },
  });

  const handleCreateLO = () => {
    if (!loClient || !loCargo || !loTonnage || !loRoute || loTrucks.length === 0) return;
    toast({
      title: "Loading Order Created",
      description: `${generateLONumber()} — ${loClient} · ${loCargo} · ${loTonnage}t · ${loCountry} · ${loCities.join(", ")} · ${loTrucks.map(t => maskTruckId(t)).join(", ")}`,
    });
    setLoModal(false);
    setLoClient(""); setLoCargo(""); setLoTonnage(""); setLoRoute(""); setLoCountry(""); setLoCities([]); setLoTrucks([]);
  };

  const handleCreateLOPersisted = () => {
    if (!loClient || !loCargo || !loTonnage || !loRoute || loTrucks.length === 0) return;
    createLoadingOrderMutation.mutate(generateLONumber());
  };

  const availableTrucks = fleet.filter(t => ["Waiting for Order", "Order Received", "Maintenance Reset"].includes(t.status));

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Trip Matrix</h1>
          <p className="text-sm text-muted-foreground">{fleet.length} trucks · 21-Step Pipeline · {filter}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setLoListModal(true)} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted transition flex items-center gap-1.5">
            <FileText size={12} /> View LOs ({loadingOrders.length})
          </button>
          <button onClick={() => setLoModal(true)} className="rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 transition-all flex items-center gap-1.5">
            <Plus size={12} /> Create LO
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {statusGroups.map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${filter === s ? "bg-primary text-primary-foreground shadow-sm" : "border border-border text-muted-foreground hover:bg-muted"}`}>{s}</button>
        ))}
        <span className="w-px h-6 bg-border mx-1" />
        {([["All", "All Types", "text-foreground"], ["Dry Cargo", "📦 Dry", "text-primary"], ["Fuel Tanker", "💧 Fuel", "text-nexuz-amber"], ["Acid Tanker", "🧪 Acid", "text-nexuz-purple"]] as const).map(([val, label]) => (
          <button key={val} onClick={() => setTypeFilter(val as any)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${typeFilter === val ? "bg-primary text-primary-foreground shadow-sm" : "border border-border text-muted-foreground hover:bg-muted"}`}>{label}</button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm overflow-x-auto mb-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[10px] uppercase tracking-wider text-muted-foreground bg-muted/30">
              {["Truck ID", "Type", "Plate", "Driver", "Route", "Cargo", "Trip Legs", "Status", "Step", ""].map(h => (
                <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => {
              const isGate = t.status === "Pre-Dispatch Gate";
               const truckType = getCargoTripType(t.cargo);
               const legPattern = TRIP_LEG_PATTERNS[truckType];
               // For dry cargo, check the returnEmpty override
               const effectiveReturn = (truckType === "Dry Cargo" && t.returnEmpty) ? "Empty" : legPattern.returnLeg;
               const typeIcon = truckType === "Fuel Tanker" ? Droplets : truckType === "Acid Tanker" ? FlaskConical : Package;
               const TypeIcon = typeIcon;
               const typeBg = truckType === "Fuel Tanker" ? "bg-nexuz-amber/15 text-nexuz-amber" : truckType === "Acid Tanker" ? "bg-nexuz-purple/15 text-nexuz-purple" : "bg-primary/10 text-primary";
              return (
                <tr key={t.id} onClick={() => setSelectedTruck(t.id)} className={`border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition ${selectedTruck === t.id ? "bg-primary/5" : ""}`}>
                  <td className="px-3 py-2.5 font-mono text-xs font-bold text-primary">{maskTruckId(t.id)}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${typeBg}`}>
                      <TypeIcon size={9} />{truckType === "Dry Cargo" ? "Dry" : truckType === "Fuel Tanker" ? "Fuel" : "Acid"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">{t.plate}</td>
                  <td className="px-3 py-2.5 text-foreground text-xs">{t.driver}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs"><MapPin size={10} className="inline mr-1 text-nexuz-green" />{t.currentRoute}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{t.cargo} {t.tonnage > 0 ? `· ${t.tonnage}t` : ""}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1 text-[9px]">
                      <span className={`rounded px-1 py-0.5 font-bold ${legPattern.outbound === "Loaded" ? "bg-nexuz-green/15 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>OUT: {legPattern.outbound}</span>
                      <span>→</span>
                      <span className={`rounded px-1 py-0.5 font-bold ${effectiveReturn === "Loaded" ? "bg-nexuz-green/15 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>RET: {effectiveReturn}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isGate ? "bg-nexuz-amber/20 text-nexuz-amber" :
                      t.stepIndex <= 2 ? "bg-muted text-muted-foreground" :
                      t.stepIndex >= 10 ? "bg-nexuz-green/20 text-nexuz-green" :
                      "bg-primary/20 text-primary"
                    }`}>
                      {isGate && <Lock size={8} />}
                      {t.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">{t.stepIndex + 1}/21</td>
                  <td className="px-3 py-2.5">
                    {isGate && (
                      <button onClick={(e) => { e.stopPropagation(); setGateModal(t.id); }} className="rounded-lg bg-nexuz-amber/20 px-2 py-1 text-[10px] font-bold text-nexuz-amber hover:bg-nexuz-amber/30 transition">
                        UNLOCK
                      </button>
                    )}
                    <ChevronRight size={14} className="inline text-muted-foreground" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 21-Step Pipeline */}
      {selected && (
        <div className="rounded-xl border border-border bg-card shadow-sm p-4 mb-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-foreground">{maskTruckId(selected.id)} — Status Pipeline</h3>
              <p className="text-xs text-muted-foreground">{selected.make} {selected.model} · {selected.driver}</p>
            </div>
            <button onClick={() => setSelectedTruck(null)} className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition">Close</button>
          </div>
          <div className="flex flex-wrap gap-1">
            {STATUS_LOOP.map((step, i) => (
              <div key={i} className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition-all ${stepColor(i, selected.stepIndex)}`}>
                {i < selected.stepIndex && <CheckCircle size={10} />}
                {i === selected.stepIndex && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground status-pulse" />}
                {(i === 7 || i === 17 || i === 20) && <Lock size={10} />}
                <span>{i + 1}. {step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pre-Dispatch Gate Modal */}
      {gateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setGateModal(null)}>
          <div className="mx-4 w-full max-w-lg rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-4">
              <Lock size={18} className="text-nexuz-amber" />
              <h2 className="font-display text-lg font-bold text-foreground">Pre-Dispatch Gate — {maskTruckId(gateModal)}</h2>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Dispatch is <strong>LOCKED</strong> until fuel, tolls, and dual signatures are recorded.</p>
            <div className="space-y-3 mb-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider"><Fuel size={10} className="inline mr-1" />Liters</label>
                  <input value={fuelLiters} onChange={e => setFuelLiters(e.target.value)} placeholder="500L" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Supplier</label>
                  <input value={fuelSupplier} onChange={e => setFuelSupplier(e.target.value)} placeholder="Puma Energy" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Price</label>
                  <input value={fuelPrice} onChange={e => setFuelPrice(e.target.value)} placeholder="$4,250" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Tolls Recorded</label>
                <input value={tolls} onChange={e => setTolls(e.target.value)} placeholder="$320 — Nacala Corridor x3" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>
              <div className="border-t border-border pt-3 space-y-2">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider"><PenLine size={10} className="inline mr-1" />Digital Signatures</p>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={sig1} onChange={() => setSig1(!sig1)} className="rounded border-border" />
                  <span className="text-sm text-foreground">Transport Manager / Fleet Manager</span>
                  {sig1 && <CheckCircle size={14} className="text-nexuz-green" />}
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={sig2} onChange={() => setSig2(!sig2)} className="rounded border-border" />
                  <span className="text-sm text-foreground">Driver</span>
                  {sig2 && <CheckCircle size={14} className="text-nexuz-green" />}
                </label>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                disabled={!fuelLiters || !fuelSupplier || !fuelPrice || !tolls || !sig1 || !sig2}
                onClick={() => {
                  toast({ title: "✅ Truck Dispatched", description: `${maskTruckId(gateModal)} has been unlocked and dispatched. Fuel: ${fuelLiters}L · Tolls: ${tolls}` });
                  setGateModal(null); setFuelLiters(""); setFuelSupplier(""); setFuelPrice(""); setTolls(""); setSig1(false); setSig2(false);
                }}
                className="flex-1 rounded-xl bg-nexuz-green px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ✅ UNLOCK & DISPATCH
              </button>
              <button onClick={() => setGateModal(null)} className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* LO Creation Modal */}
      {loModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setLoModal(false)}>
           <div className="mx-4 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-primary" />
                <h2 className="font-display text-lg font-bold text-foreground">Create Loading Order</h2>
              </div>
              <button onClick={() => setLoModal(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>
            <p className="text-xs text-muted-foreground mb-1">LO Number: <span className="font-mono font-bold text-primary">{generateLONumber()}</span></p>
            <div className="space-y-3 mt-3">
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Client</label>
                <select value={loClient} onChange={e => setLoClient(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                  <option value="">Select client...</option>
                  {clientsData.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Cargo</label>
                  <input value={loCargo} onChange={e => setLoCargo(e.target.value)} placeholder="Copper Cathodes" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Trip Type</label>
                  <select value={loTypeOverride} onChange={e => setLoTypeOverride(e.target.value as TruckType | "auto")} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                    <option value="auto">Auto-detect from cargo</option>
                    <option value="Dry Cargo">📦 Dry Cargo</option>
                    <option value="Fuel Tanker">💧 Fuel Tanker</option>
                    <option value="Acid Tanker">🧪 Acid Tanker</option>
                  </select>
                  {(() => {
                    const tt = loTypeOverride === "auto" ? getCargoTripType(loCargo) : loTypeOverride;
                    const lp = TRIP_LEG_PATTERNS[tt];
                    const effectiveReturn = (tt === "Dry Cargo" && loReturnEmpty) ? "Empty" : lp.returnLeg;
                    const bg = tt === "Fuel Tanker" ? "bg-nexuz-amber/15 text-nexuz-amber" : tt === "Acid Tanker" ? "bg-nexuz-purple/15 text-nexuz-purple" : "bg-primary/10 text-primary";
                    return (
                      <div className="mt-1.5">
                        <div className="flex items-center gap-1 text-[9px]">
                          <span className={`rounded px-1.5 py-0.5 font-bold ${lp.outbound === "Loaded" ? "bg-nexuz-green/15 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>OUT: {lp.outbound}</span>
                          <span className="text-muted-foreground">→</span>
                          <span className={`rounded px-1.5 py-0.5 font-bold ${effectiveReturn === "Loaded" ? "bg-nexuz-green/15 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>RET: {effectiveReturn}</span>
                        </div>
                        {tt === "Dry Cargo" && (
                          <label className="flex items-center gap-1.5 mt-1.5 cursor-pointer">
                            <input type="checkbox" checked={loReturnEmpty} onChange={e => setLoReturnEmpty(e.target.checked)} className="rounded border-border" />
                            <span className="text-[9px] text-muted-foreground font-semibold">Return empty (no backhaul)</span>
                          </label>
                        )}
                      </div>
                    );
                  })()}
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Tonnage</label>
                  <input value={loTonnage} onChange={e => setLoTonnage(e.target.value)} placeholder="30" type="number" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Route (POL → POD)</label>
                <POLPODSelector
                  currentRoute={loRoute}
                  onRouteSelect={(route, country, cities) => {
                    setLoRoute(route);
                    setLoCountry(country);
                    setLoCities(cities);
                  }}
                />
                {loRoute && (
                  <div className="mt-1.5 flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5">
                    <MapPin size={10} className="text-primary" />
                    <span className="text-[10px] font-semibold text-foreground">{loRoute}</span>
                    <button onClick={() => setLoRoute("")} className="ml-auto text-muted-foreground hover:text-foreground"><X size={10} /></button>
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Assign Trucks ({availableTrucks.length} available)</label>
                <div className="flex flex-wrap gap-1.5">
                  {availableTrucks.map(t => (
                    <button key={t.id} onClick={() => setLoTrucks(prev => prev.includes(t.id) ? prev.filter(x => x !== t.id) : [...prev, t.id])} className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${loTrucks.includes(t.id) ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground hover:bg-muted"}`}>
                      {maskTruckId(t.id)} <span className="text-[9px] text-muted-foreground">{t.make}</span>
                    </button>
                  ))}
                  {availableTrucks.length === 0 && <p className="text-xs text-muted-foreground">No trucks currently idle</p>}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleCreateLOPersisted} disabled={!loClient || !loCargo || !loTonnage || !loRoute || loTrucks.length === 0 || createLoadingOrderMutation.isPending} className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed">
                {createLoadingOrderMutation.isPending ? "Saving..." : "Create Loading Order"}
              </button>
              <button onClick={() => setLoModal(false)} className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* LO List Modal */}
      {loListModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setLoListModal(false)}>
          <div className="mx-4 w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-foreground">Loading Orders</h2>
              <button onClick={() => setLoListModal(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>
            <div className="space-y-3">
              {loadingOrders.map(lo => (
                <div key={lo.id} className="rounded-xl border border-border bg-muted/30 p-4 hover:bg-muted/50 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-primary">{lo.id}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${lo.status === "Active" ? "bg-nexuz-green/20 text-nexuz-green" : lo.status === "Approved" ? "bg-primary/20 text-primary" : lo.status === "Completed" ? "bg-muted text-muted-foreground" : "bg-nexuz-amber/20 text-nexuz-amber"}`}>{lo.status}</span>
                  </div>
                  <p className="text-sm font-semibold text-foreground">{lo.client}</p>
                  <p className="text-xs text-muted-foreground">{lo.cargo} · {lo.tonnage}t · {lo.route}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Truck size={10} className="text-muted-foreground" />
                    {lo.trucks.map(t => <span key={t} className="font-mono text-[10px] font-bold text-primary bg-primary/10 rounded px-1.5 py-0.5">{maskTruckId(t)}</span>)}
                    <span className="text-[10px] text-muted-foreground ml-auto">{lo.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default Trips;
