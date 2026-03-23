import { useState } from "react";
import { Wrench, Search, Users, Plus, X } from "lucide-react";
import { fleet, partsCatalog, purchaseOrders } from "@/data/fleetData";
import { useCompany } from "@/contexts/CompanyContext";
import { useToast } from "@/hooks/use-toast";

// Job Cards - linked to truck IDs
export const JobCards = () => {
  const { maskTruckId, maskText, config } = useCompany();
  const dateCode = new Date().toISOString().slice(2, 10).replace(/-/g, "").slice(0, 6);
  const cards = [
    { id: `${config.fleetPrefix}-${dateCode}-001`, truck: "AF-104", type: "Engine Overhaul", status: "In Progress", mechanic: "B. Mwanza", hours: 12, make: "Scania R460" },
    { id: `${config.fleetPrefix}-${dateCode}-002`, truck: "AF-102", type: "Brake Pad Replacement", status: "In Progress", mechanic: "S. Phiri", hours: 3, make: "Volvo FH13" },
    { id: `${config.fleetPrefix}-${dateCode}-003`, truck: "AF-107", type: "Turbo Service", status: "Completed", mechanic: "C. Tembo", hours: 8, make: "Iveco Trakker" },
    { id: `${config.fleetPrefix}-${dateCode}-004`, truck: "AF-112", type: "Alternator Repair", status: "Pending Parts", mechanic: "—", hours: 0, make: "Scania R460" },
    { id: `${config.fleetPrefix}-${dateCode}-005`, truck: "AF-114", type: "Cursor 13 Turbo", status: "In Progress", mechanic: "D. Zimba", hours: 6, make: "Iveco Trakker" },
  ];
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Wrench size={14} className="text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Digital Job Cards</h4>
        </div>
        <span className="rounded-full bg-nexuz-amber/10 px-2 py-0.5 text-[10px] font-bold text-nexuz-amber">{cards.filter(c => c.status !== "Completed").length} active</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2">Job Card</th>
              <th className="px-3 py-2">Truck</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Mechanic</th>
              <th className="px-3 py-2">Hours</th>
            </tr>
          </thead>
          <tbody>
            {cards.map((c, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition cursor-pointer">
                <td className="px-3 py-2.5 font-mono text-xs font-bold text-foreground">{c.id}</td>
                <td className="px-3 py-2.5"><span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono font-bold text-primary">{maskTruckId(c.truck)}</span></td>
                <td className="px-3 py-2.5 text-foreground text-xs">{c.type}</td>
                <td className="px-3 py-2.5">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.status === "Completed" ? "bg-nexuz-green/20 text-nexuz-green" : c.status === "In Progress" ? "bg-primary/20 text-primary" : "bg-nexuz-amber/20 text-nexuz-amber"}`}>
                    {c.status}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-muted-foreground text-xs">{c.mechanic}</td>
                <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">{c.hours}h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Technical Catalog — make-specific
export const TechnicalCatalog = () => {
  const [search, setSearch] = useState("");
  const [makeFilter, setMakeFilter] = useState("All");
  const makes = ["All", "Volvo", "Scania", "Mercedes", "Iveco"];

  const filtered = partsCatalog.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
    const matchMake = makeFilter === "All" || p.compatibleMakes.includes(makeFilter);
    return matchSearch && matchMake;
  });

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Search size={14} className="text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Serial ID Vault</h4>
        </div>
        <span className="text-[10px] text-muted-foreground">{partsCatalog.length} parts</span>
      </div>
      <div className="p-3 space-y-2">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search spares..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
        <div className="flex flex-wrap gap-1">
          {makes.map(m => (
            <button key={m} onClick={() => setMakeFilter(m)} className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${makeFilter === m ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{m}</button>
          ))}
        </div>
        <div className="space-y-1.5 max-h-64 overflow-y-auto scrollbar-hide">
          {filtered.map((p, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5 border border-border hover:bg-muted transition">
              <div>
                <p className="text-sm font-medium text-foreground">{p.name}</p>
                <p className="text-[10px] text-muted-foreground">{p.category} · {p.compatibleMakes.join(", ")}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs font-bold text-foreground">K{p.price.toLocaleString()}</p>
                <span className={`text-[10px] font-bold ${p.stock <= 3 ? "text-nexuz-red" : p.stock <= 6 ? "text-nexuz-amber" : "text-nexuz-green"}`}>
                  {p.stock} in stock{p.stock <= 3 ? " ⚠️" : ""}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// PO Creation Widget
export const POCreator = () => {
  const { maskTruckId } = useCompany();
  const { toast } = useToast();
  const [poModal, setPoModal] = useState(false);
  const [poTruck, setPoTruck] = useState("");
  const [poDesc, setPoDesc] = useState("");
  const [poItems, setPoItems] = useState([{ name: "", qty: 1, price: 0 }]);

  const handleCreatePO = () => {
    if (!poTruck || !poDesc || poItems.some(i => !i.name)) return;
    const total = poItems.reduce((s, i) => s + i.qty * i.price, 0);
    toast({ title: "Purchase Order Created", description: `PO for ${maskTruckId(poTruck)} — ${poDesc} · Total: K${total.toLocaleString()}` });
    setPoModal(false); setPoTruck(""); setPoDesc(""); setPoItems([{ name: "", qty: 1, price: 0 }]);
  };

  return (
    <>
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Wrench size={14} className="text-primary" />
            <h4 className="font-display text-sm font-semibold text-foreground">Purchase Orders</h4>
          </div>
          <button onClick={() => setPoModal(true)} className="rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary hover:bg-primary/20 transition flex items-center gap-1">
            <Plus size={10} /> New PO
          </button>
        </div>
        <div className="p-3 space-y-2 max-h-64 overflow-y-auto scrollbar-hide">
          {purchaseOrders.map(po => (
            <div key={po.id} className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5 border border-border hover:bg-muted transition">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-foreground">{po.id}</span>
                  <span className="font-mono text-[9px] text-primary bg-primary/10 rounded px-1 py-0.5">{maskTruckId(po.truck)}</span>
                </div>
                <p className="text-[10px] text-muted-foreground">{po.description}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs font-bold text-foreground">K{po.total.toLocaleString()}</p>
                <span className={`text-[9px] font-bold ${po.status === "Costed" ? "text-nexuz-green" : po.status === "Receipt Attached" ? "text-nexuz-amber" : "text-nexuz-red"}`}>{po.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {poModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setPoModal(false)}>
          <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-foreground">Create Purchase Order</h2>
              <button onClick={() => setPoModal(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Truck</label>
                <select value={poTruck} onChange={e => setPoTruck(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                  <option value="">Select truck...</option>
                  {fleet.map(t => <option key={t.id} value={t.id}>{maskTruckId(t.id)} — {t.make} {t.model}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
                <input value={poDesc} onChange={e => setPoDesc(e.target.value)} placeholder="Brake system repair" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>
              {poItems.map((item, i) => (
                <div key={i} className="grid grid-cols-5 gap-2">
                  <div className="col-span-2">
                    <input value={item.name} onChange={e => { const ni = [...poItems]; ni[i].name = e.target.value; setPoItems(ni); }} placeholder="Part name" className="w-full rounded-lg border border-border bg-background px-2 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                  </div>
                  <input type="number" value={item.qty} onChange={e => { const ni = [...poItems]; ni[i].qty = +e.target.value; setPoItems(ni); }} className="w-full rounded-lg border border-border bg-background px-2 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                  <input type="number" value={item.price} onChange={e => { const ni = [...poItems]; ni[i].price = +e.target.value; setPoItems(ni); }} placeholder="Price" className="w-full rounded-lg border border-border bg-background px-2 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                  <span className="flex items-center text-xs font-mono font-bold text-foreground">K{(item.qty * item.price).toLocaleString()}</span>
                </div>
              ))}
              <button onClick={() => setPoItems(prev => [...prev, { name: "", qty: 1, price: 0 }])} className="text-[10px] text-primary font-bold hover:underline">+ Add Item</button>
              <div className="rounded-lg bg-muted/50 p-3 border border-border flex justify-between">
                <span className="text-sm font-semibold text-foreground">Total</span>
                <span className="font-mono text-sm font-bold text-primary">K{poItems.reduce((s, i) => s + i.qty * i.price, 0).toLocaleString()}</span>
              </div>
            </div>
            <button onClick={handleCreatePO} disabled={!poTruck || !poDesc} className="w-full mt-4 rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed">
              Submit Purchase Order
            </button>
          </div>
        </div>
      )}
    </>
  );
};

// Labor Toggle
export const LaborToggle = () => {
  const [mode, setMode] = useState<"internal" | "freelancer">("internal");
  const { toast } = useToast();
  const { maskTruckId } = useCompany();
  const internal = [
    { name: "B. Mwanza", role: "Mechanical", status: "Busy", truck: "AF-104" },
    { name: "S. Phiri", role: "Electrical", status: "Available", truck: "—" },
    { name: "T. Mbewe", role: "Mechanical", status: "Busy", truck: "AF-102" },
  ];
  const freelancers = [
    { name: "C. Tembo", role: "Mechanical", rate: "K 250/hr", available: true },
    { name: "D. Zimba", role: "Airman", rate: "K 200/hr", available: true },
    { name: "E. Banda", role: "Panel Beater", rate: "K 300/hr", available: false },
    { name: "R. Ngoma", role: "Electrical", rate: "K 280/hr", available: true },
  ];

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <Users size={14} className="text-primary" />
        <h4 className="font-display text-sm font-semibold text-foreground">Labor Assignment</h4>
      </div>
      <div className="p-3">
        <div className="mb-3 flex rounded-lg border border-border p-0.5">
          <button onClick={() => setMode("internal")} className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition ${mode === "internal" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Internal Staff</button>
          <button onClick={() => setMode("freelancer")} className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition ${mode === "freelancer" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Freelancer</button>
        </div>
        <div className="space-y-1.5">
          {mode === "internal" ? internal.map((s, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5 border border-border hover:bg-muted transition">
              <div>
                <p className="text-sm font-medium text-foreground">{s.name}</p>
                <p className="text-[10px] text-muted-foreground">{s.role} · <span className="font-mono text-primary">{s.truck === "—" ? "—" : maskTruckId(s.truck)}</span></p>
              </div>
              <span className={`text-[10px] font-bold ${s.status === "Available" ? "text-nexuz-green" : "text-nexuz-amber"}`}>{s.status}</span>
            </div>
          )) : freelancers.map((f, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5 border border-border hover:bg-muted transition">
              <div>
                <p className="text-sm font-medium text-foreground">{f.name}</p>
                <p className="text-[10px] text-muted-foreground">{f.role}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[11px] font-bold text-foreground">{f.rate}</p>
                <button
                  disabled={!f.available}
                  onClick={() => toast({ title: "Freelancer Hired", description: `${f.name} has been assigned to the current job.` })}
                  className="mt-0.5 rounded bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary disabled:opacity-40 hover:bg-primary/20 transition"
                >
                  {f.available ? "Hire" : "Busy"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
