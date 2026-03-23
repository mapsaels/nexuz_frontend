import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { nexuzSuppliers, supplierPOs, purchaseLineItems, fleet, type SupplierPO } from "@/data/fleetData";
import { Package, Phone, User, CheckCircle, Clock, AlertTriangle, Fuel, Wrench, X, Plus, ShoppingCart, TrendingDown, Calendar, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const categoryIcons: Record<string, React.ElementType> = { Spares: Wrench, "Tyres & Batteries": Package, Fuel: Fuel };

const formatTimestamp = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString("en-ZM", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
};

const nowISO = () => new Date().toISOString();

const Suppliers = () => {
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { maskTruckId } = useCompany();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [tab, setTab] = useState<"suppliers" | "purchases" | "pos" | "vouchers">("suppliers");
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null);
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [localPOs, setLocalPOs] = useState<SupplierPO[]>([]);
  const [showCreatePO, setShowCreatePO] = useState(false);

  // PO creation form state
  const [newPOType, setNewPOType] = useState<"po" | "voucher">("po");
  const [newPOPurpose, setNewPOPurpose] = useState("");
  const [newPOTruck, setNewPOTruck] = useState("");
  const [newPOAmount, setNewPOAmount] = useState("");

  const allPOs = [...supplierPOs, ...localPOs];
  const categories = ["All", "Spares", "Tyres & Batteries", "Fuel"];
  const filteredSuppliers = categoryFilter === "All" ? nexuzSuppliers : nexuzSuppliers.filter(s => s.category === categoryFilter);
  const sparePOs = allPOs.filter(po => !po.id.startsWith("LO"));
  const fuelVouchers = allPOs.filter(po => po.id.startsWith("LO"));
  const totalAging = nexuzSuppliers.reduce((s, sup) => s + sup.aging.current + sup.aging.thirtyDay + sup.aging.sixtyPlus, 0);
  const selected = selectedSupplier ? nexuzSuppliers.find(s => s.name === selectedSupplier) : null;

  const truckPlates = fleet.map(t => t.plate);

  const handleCreatePO = () => {
    if (!selected || !newPOPurpose || !newPOAmount) return;
    const isFuel = selected.category === "Fuel" || newPOType === "voucher";
    const prefix = isFuel ? "LO" : "PO";
    const nextNum = allPOs.filter(p => p.id.startsWith(prefix)).length + 1;
    const newId = `${prefix}${String(nextNum).padStart(3, "0")}`;
    
    const newPO: SupplierPO = {
      id: newId,
      supplier: selected.name,
      purpose: newPOPurpose,
      truckId: newPOTruck || undefined,
      status: "Pending",
      amount: parseFloat(newPOAmount) || 0,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      createdAt: nowISO(),
    };
    
    setLocalPOs(prev => [...prev, newPO]);
    setShowCreatePO(false);
    setNewPOPurpose("");
    setNewPOTruck("");
    setNewPOAmount("");
    toast({ title: `${isFuel ? "Fuel Voucher" : "Purchase Order"} Created`, description: `${newId} for ${selected.name} — ${format(newPO.amount)}` });
  };

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2"><Package size={22} className="text-primary" />{t("suppliers")} & PO Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{nexuzSuppliers.length} suppliers · {allPOs.length} active POs/vouchers</p>
        </div>
        <button onClick={() => setShowAddSupplier(true)} className="rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 transition-all flex items-center gap-1.5"><Plus size={12} /> Add Supplier</button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 mb-5">
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md"><div className="flex items-center gap-2 mb-1"><Package size={14} className="text-primary" /><span className="text-[10px] font-semibold text-muted-foreground uppercase">Suppliers</span></div><p className="font-display text-xl font-bold text-primary">{nexuzSuppliers.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md"><div className="flex items-center gap-2 mb-1"><Wrench size={14} className="text-nexuz-amber" /><span className="text-[10px] font-semibold text-muted-foreground uppercase">Parts POs</span></div><p className="font-display text-xl font-bold text-nexuz-amber">{sparePOs.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md"><div className="flex items-center gap-2 mb-1"><Fuel size={14} className="text-nexuz-cyan" /><span className="text-[10px] font-semibold text-muted-foreground uppercase">Fuel Vouchers</span></div><p className="font-display text-xl font-bold text-nexuz-cyan">{fuelVouchers.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md"><div className="flex items-center gap-2 mb-1"><AlertTriangle size={14} className="text-nexuz-red" /><span className="text-[10px] font-semibold text-muted-foreground uppercase">Total Aging</span></div><p className="font-display text-xl font-bold text-nexuz-red">{format(totalAging)}</p></div>
      </div>

      <div className="mb-4 flex rounded-xl border border-border bg-muted/30 p-1 overflow-x-auto">
        {([
          { key: "suppliers" as const, label: t("suppliers"), icon: Package },
          { key: "purchases" as const, label: "Purchases 30-60-90", icon: ShoppingCart },
          { key: "pos" as const, label: t("supplierPOs"), icon: Wrench },
          { key: "vouchers" as const, label: t("fuelVouchers"), icon: Fuel },
        ]).map(tb => (
          <button key={tb.key} onClick={() => setTab(tb.key)} className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition whitespace-nowrap px-2 ${tab === tb.key ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}><tb.icon size={12} />{tb.label}</button>
        ))}
      </div>

      {tab === "suppliers" && (
        <>
          <div className="mb-4 flex gap-2">
            {categories.map(c => (
              <button key={c} onClick={() => setCategoryFilter(c)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${categoryFilter === c ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>{c}</button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredSuppliers.map(sup => {
              const Icon = categoryIcons[sup.category] || Package;
              const totalOwed = sup.aging.current + sup.aging.thirtyDay + sup.aging.sixtyPlus;
              return (
                <div key={sup.name} onClick={() => setSelectedSupplier(sup.name)} className="group rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5 cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 text-primary"><Icon size={14} /></div>
                      <div><h3 className="font-display text-sm font-bold text-foreground">{sup.name}</h3><p className="text-[10px] text-muted-foreground">{sup.category}</p></div>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${sup.status === "Active" ? "bg-nexuz-green/20 text-nexuz-green" : sup.status === "On Hold" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>{sup.status}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground mb-2"><User size={9} />{sup.contact}<Phone size={9} className="ml-2" />{sup.phone}</div>
                  <div className="rounded-lg bg-muted/50 p-2.5 border border-border">
                    <p className="text-[9px] font-semibold text-muted-foreground uppercase mb-1.5">Aging Balance</p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div><p className="text-[9px] text-muted-foreground">0-30d</p><p className="font-mono text-[11px] font-bold text-foreground">{format(sup.aging.current)}</p></div>
                      <div><p className="text-[9px] text-muted-foreground">31-60d</p><p className={`font-mono text-[11px] font-bold ${sup.aging.thirtyDay > 0 ? "text-nexuz-amber" : "text-foreground"}`}>{format(sup.aging.thirtyDay)}</p></div>
                      <div><p className="text-[9px] text-muted-foreground">60+d</p><p className={`font-mono text-[11px] font-bold ${sup.aging.sixtyPlus > 0 ? "text-nexuz-red" : "text-foreground"}`}>{format(sup.aging.sixtyPlus)}</p></div>
                    </div>
                    <div className="flex justify-between text-[10px] border-t border-border pt-1.5 mt-1.5"><span className="text-muted-foreground">Total Owed</span><span className="font-mono font-bold text-foreground">{format(totalOwed)}</span></div>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">Terms: {sup.paymentTerms}</p>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* PURCHASES 30-60-90 TAB */}
      {tab === "purchases" && (() => {
        const aging0_30 = nexuzSuppliers.reduce((s, sup) => s + sup.aging.current, 0);
        const aging31_60 = nexuzSuppliers.reduce((s, sup) => s + sup.aging.thirtyDay, 0);
        const aging60Plus = nexuzSuppliers.reduce((s, sup) => s + sup.aging.sixtyPlus, 0);
        const grandTotal = aging0_30 + aging31_60 + aging60Plus;
        const suppliersWithBalance = nexuzSuppliers.filter(s => s.aging.current + s.aging.thirtyDay + s.aging.sixtyPlus > 0);

        return (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="rounded-xl border border-nexuz-green/30 bg-nexuz-green/5 p-4 text-center">
                <Calendar size={16} className="mx-auto mb-1.5 text-nexuz-green" />
                <p className="text-[10px] font-semibold text-muted-foreground uppercase">0 – 30 Days</p>
                <p className="font-display text-xl font-bold text-nexuz-green mt-1">{format(aging0_30)}</p>
              </div>
              <div className="rounded-xl border border-nexuz-amber/30 bg-nexuz-amber/5 p-4 text-center">
                <Clock size={16} className="mx-auto mb-1.5 text-nexuz-amber" />
                <p className="text-[10px] font-semibold text-muted-foreground uppercase">31 – 60 Days</p>
                <p className="font-display text-xl font-bold text-nexuz-amber mt-1">{format(aging31_60)}</p>
              </div>
              <div className="rounded-xl border border-nexuz-red/30 bg-nexuz-red/5 p-4 text-center">
                <AlertTriangle size={16} className="mx-auto mb-1.5 text-nexuz-red" />
                <p className="text-[10px] font-semibold text-muted-foreground uppercase">60+ Days</p>
                <p className="font-display text-xl font-bold text-nexuz-red mt-1">{format(aging60Plus)}</p>
              </div>
              <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-center">
                <TrendingDown size={16} className="mx-auto mb-1.5 text-primary" />
                <p className="text-[10px] font-semibold text-muted-foreground uppercase">Grand Total</p>
                <p className="font-display text-xl font-bold text-primary mt-1">{format(grandTotal)}</p>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-bold text-foreground mb-3">Aging Distribution</p>
              <div className="flex h-4 rounded-full overflow-hidden bg-muted">
                {grandTotal > 0 && (<>
                  <div className="bg-nexuz-green transition-all" style={{ width: `${(aging0_30 / grandTotal) * 100}%` }} />
                  <div className="bg-nexuz-amber transition-all" style={{ width: `${(aging31_60 / grandTotal) * 100}%` }} />
                  <div className="bg-nexuz-red transition-all" style={{ width: `${(aging60Plus / grandTotal) * 100}%` }} />
                </>)}
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-green" />0-30d ({grandTotal > 0 ? Math.round((aging0_30 / grandTotal) * 100) : 0}%)</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-amber" />31-60d ({grandTotal > 0 ? Math.round((aging31_60 / grandTotal) * 100) : 0}%)</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-nexuz-red" />60+d ({grandTotal > 0 ? Math.round((aging60Plus / grandTotal) * 100) : 0}%)</span>
              </div>
            </div>
            <div className="rounded-xl border border-border overflow-hidden">
              <div className="bg-muted/30 px-4 py-3 border-b border-border flex items-center justify-between">
                <p className="text-xs font-bold text-foreground">Supplier Aging — Click to view purchases</p>
                <span className="text-[10px] text-muted-foreground">{suppliersWithBalance.length} suppliers</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border bg-muted/20">
                    <th className="text-left px-4 py-2.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Supplier</th>
                    <th className="text-left px-4 py-2.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Category</th>
                    <th className="text-right px-4 py-2.5 text-[10px] font-semibold text-nexuz-green uppercase tracking-wider">0-30 Days</th>
                    <th className="text-right px-4 py-2.5 text-[10px] font-semibold text-nexuz-amber uppercase tracking-wider">31-60 Days</th>
                    <th className="text-right px-4 py-2.5 text-[10px] font-semibold text-nexuz-red uppercase tracking-wider">60+ Days</th>
                    <th className="text-right px-4 py-2.5 text-[10px] font-semibold text-foreground uppercase tracking-wider">Total</th>
                  </tr></thead>
                  <tbody className="divide-y divide-border">
                    {suppliersWithBalance.map(sup => {
                      const total = sup.aging.current + sup.aging.thirtyDay + sup.aging.sixtyPlus;
                      return (
                        <tr key={sup.name} className="hover:bg-muted/30 transition cursor-pointer" onClick={() => setSelectedSupplier(sup.name)}>
                          <td className="px-4 py-3"><div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${sup.status === "Active" ? "bg-nexuz-green" : sup.status === "On Hold" ? "bg-nexuz-amber" : "bg-nexuz-red"}`} /><span className="font-medium text-foreground text-sm">{sup.name}</span></div></td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">{sup.category}</td>
                          <td className="px-4 py-3 text-right font-mono text-xs font-bold text-foreground">{format(sup.aging.current)}</td>
                          <td className="px-4 py-3 text-right font-mono text-xs font-bold">{sup.aging.thirtyDay > 0 ? <span className="text-nexuz-amber">{format(sup.aging.thirtyDay)}</span> : <span className="text-muted-foreground">—</span>}</td>
                          <td className="px-4 py-3 text-right font-mono text-xs font-bold">{sup.aging.sixtyPlus > 0 ? <span className="text-nexuz-red">{format(sup.aging.sixtyPlus)}</span> : <span className="text-muted-foreground">—</span>}</td>
                          <td className="px-4 py-3 text-right font-mono text-sm font-bold text-primary">{format(total)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot><tr className="border-t-2 border-border bg-muted/30">
                    <td colSpan={2} className="px-4 py-3 text-xs font-bold text-foreground">TOTALS</td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-nexuz-green">{format(aging0_30)}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-nexuz-amber">{format(aging31_60)}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-nexuz-red">{format(aging60Plus)}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-bold text-primary">{format(grandTotal)}</td>
                  </tr></tfoot>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {tab === "pos" && (
        <div className="space-y-3">
          {sparePOs.map(po => (
            <div key={po.id} className="rounded-xl border border-border bg-card p-4 hover:shadow-md transition cursor-pointer" onClick={() => setSelectedSupplier(po.supplier)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-primary">{po.id}</span>
                  {po.truckId && <span className="font-mono text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5">{po.truckId}</span>}
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${po.status === "Completed" ? "bg-nexuz-green/20 text-nexuz-green" : po.status === "Approved" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>{po.status}</span>
              </div>
              <p className="text-sm font-medium text-foreground">{po.purpose}</p>
              <div className="flex items-center justify-between mt-2 text-[10px] text-muted-foreground"><span>Supplier: {po.supplier}</span><span className="font-mono font-bold text-foreground">{format(po.amount)}</span></div>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-[9px] text-muted-foreground flex items-center gap-1"><Clock size={8} />{formatTimestamp(po.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "vouchers" && (
        <>
          <div className="rounded-xl border border-nexuz-cyan/30 bg-nexuz-cyan/5 p-4 mb-4">
            <div className="flex items-center gap-2 mb-2"><Fuel size={14} className="text-nexuz-cyan" /><h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Fuel PO / Voucher System</h4></div>
            <p className="text-xs text-muted-foreground">Trucks load fuel at supplier stations using PO vouchers. No tonnage required.</p>
          </div>
          <div className="space-y-3">
            {fuelVouchers.map(v => (
              <div key={v.id} className="rounded-xl border border-border bg-card p-4 hover:shadow-md transition cursor-pointer" onClick={() => setSelectedSupplier(v.supplier)}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3"><span className="font-mono text-sm font-bold text-nexuz-cyan">{v.id}</span><Fuel size={12} className="text-nexuz-cyan" />{v.truckId && <span className="font-mono text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5">{v.truckId}</span>}</div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${v.status === "Completed" ? "bg-nexuz-green/20 text-nexuz-green" : v.status === "Approved" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>{v.status}</span>
                </div>
                <p className="text-sm font-medium text-foreground">{v.supplier}</p>
                <p className="text-xs text-muted-foreground">{v.purpose}</p>
                <div className="flex items-center justify-between mt-2"><span className="text-[9px] text-muted-foreground flex items-center gap-1"><Clock size={8} />{formatTimestamp(v.createdAt)}</span><span className="font-mono text-sm font-bold text-foreground">{format(v.amount)}</span></div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Supplier Detail Modal */}
      {selected && (() => {
        const supplierItems = purchaseLineItems.filter(i => i.supplier === selected.name);
        const supplierPOsList = allPOs.filter(p => p.supplier === selected.name);
        const items0_30 = supplierItems.filter(i => i.agingBucket === "0-30");
        const items31_60 = supplierItems.filter(i => i.agingBucket === "31-60");
        const items60Plus = supplierItems.filter(i => i.agingBucket === "60+");
        const isFuelSupplier = selected.category === "Fuel";

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => { setSelectedSupplier(null); setShowCreatePO(false); }}>
            <div className="mx-4 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl p-6 scrollbar-hide" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 text-primary"><Package size={18} /></div>
                  <div><h2 className="font-display text-lg font-bold text-foreground">{selected.name}</h2><div className="flex items-center gap-2"><span className="text-[10px] text-muted-foreground">{selected.category}</span><span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${selected.status === "Active" ? "bg-nexuz-green/20 text-nexuz-green" : selected.status === "On Hold" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>{selected.status}</span></div></div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setShowCreatePO(true); setNewPOType(isFuelSupplier ? "voucher" : "po"); }} className="rounded-lg bg-primary/10 px-3 py-1.5 text-[10px] font-bold text-primary hover:bg-primary/20 transition flex items-center gap-1"><Plus size={10} />{isFuelSupplier ? "New Voucher" : "New PO"}</button>
                  <button onClick={() => { setSelectedSupplier(null); setShowCreatePO(false); }} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-xl bg-muted/50 p-3 border border-border"><p className="text-xs font-semibold text-foreground">{selected.contact}</p><p className="text-[10px] text-muted-foreground mt-1">{selected.phone}</p><p className="text-[10px] text-muted-foreground">Payment Terms: {selected.paymentTerms}</p></div>

                {/* Create PO/Voucher Form */}
                {showCreatePO && (
                  <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5"><FileText size={12} className="text-primary" />{isFuelSupplier ? "Create Fuel Voucher" : "Create Purchase Order"}</h3>
                      <button onClick={() => setShowCreatePO(false)} className="text-muted-foreground hover:text-foreground"><X size={12} /></button>
                    </div>
                    
                    {!isFuelSupplier && (
                      <div className="flex gap-2">
                        <button onClick={() => setNewPOType("po")} className={`flex-1 rounded-lg py-1.5 text-[10px] font-bold transition ${newPOType === "po" ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground"}`}>Parts PO</button>
                        <button onClick={() => setNewPOType("voucher")} className={`flex-1 rounded-lg py-1.5 text-[10px] font-bold transition ${newPOType === "voucher" ? "bg-nexuz-cyan text-white" : "border border-border text-muted-foreground"}`}>Fuel Voucher</button>
                      </div>
                    )}

                    <div>
                      <label className="text-[9px] font-semibold text-muted-foreground uppercase">Truck (Plate Number)</label>
                      <select value={newPOTruck} onChange={e => setNewPOTruck(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                        <option value="">Select truck...</option>
                        {truckPlates.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-semibold text-muted-foreground uppercase">Purpose / Description</label>
                      <input value={newPOPurpose} onChange={e => setNewPOPurpose(e.target.value)} placeholder={isFuelSupplier ? "Fuel voucher for truck refill" : "Brake pads for Job J005"} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
                    </div>
                    <div>
                      <label className="text-[9px] font-semibold text-muted-foreground uppercase">Amount</label>
                      <input type="number" value={newPOAmount} onChange={e => setNewPOAmount(e.target.value)} placeholder="0.00" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono" />
                    </div>
                    <button onClick={handleCreatePO} disabled={!newPOPurpose || !newPOAmount} className="w-full rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed">{isFuelSupplier || newPOType === "voucher" ? "Create Fuel Voucher" : "Create Purchase Order"}</button>
                  </div>
                )}

                {/* Active POs for this supplier */}
                {supplierPOsList.length > 0 && (
                  <div className="rounded-xl border border-border overflow-hidden">
                    <div className="bg-muted/30 px-3 py-2 border-b border-border">
                      <p className="text-xs font-bold text-foreground">Active POs & Vouchers</p>
                    </div>
                    <div className="divide-y divide-border">
                      {supplierPOsList.map(po => (
                        <div key={po.id} className="px-3 py-2.5 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`font-mono text-[10px] font-bold ${po.id.startsWith("LO") ? "text-nexuz-cyan" : "text-primary"}`}>{po.id}</span>
                            {po.truckId && <span className="font-mono text-[9px] text-muted-foreground bg-muted rounded px-1 py-0.5">{po.truckId}</span>}
                            <span className="text-[10px] text-foreground truncate max-w-[180px]">{po.purpose}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-muted-foreground">{formatTimestamp(po.createdAt)}</span>
                            <span className="font-mono text-[10px] font-bold text-foreground">{format(po.amount)}</span>
                            <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold ${po.status === "Completed" ? "bg-nexuz-green/20 text-nexuz-green" : po.status === "Approved" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>{po.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Aging Summary */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-nexuz-green/30 bg-nexuz-green/5 p-2.5 text-center">
                    <p className="text-[9px] font-semibold text-muted-foreground uppercase">0-30d</p>
                    <p className="font-mono text-sm font-bold text-nexuz-green">{format(selected.aging.current)}</p>
                    <p className="text-[9px] text-muted-foreground">{items0_30.length} items</p>
                  </div>
                  <div className="rounded-lg border border-nexuz-amber/30 bg-nexuz-amber/5 p-2.5 text-center">
                    <p className="text-[9px] font-semibold text-muted-foreground uppercase">31-60d</p>
                    <p className={`font-mono text-sm font-bold ${selected.aging.thirtyDay > 0 ? "text-nexuz-amber" : "text-muted-foreground"}`}>{format(selected.aging.thirtyDay)}</p>
                    <p className="text-[9px] text-muted-foreground">{items31_60.length} items</p>
                  </div>
                  <div className="rounded-lg border border-nexuz-red/30 bg-nexuz-red/5 p-2.5 text-center">
                    <p className="text-[9px] font-semibold text-muted-foreground uppercase">60+d</p>
                    <p className={`font-mono text-sm font-bold ${selected.aging.sixtyPlus > 0 ? "text-nexuz-red" : "text-muted-foreground"}`}>{format(selected.aging.sixtyPlus)}</p>
                    <p className="text-[9px] text-muted-foreground">{items60Plus.length} items</p>
                  </div>
                </div>

                {/* Purchase Line Items Table */}
                {supplierItems.length > 0 ? (
                  <div className="rounded-xl border border-border overflow-hidden">
                    <div className="bg-muted/30 px-3 py-2 border-b border-border flex items-center justify-between">
                      <p className="text-xs font-bold text-foreground">Items Purchased</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">{supplierItems.length} items</span>
                        <button
                          onClick={() => {
                            const headers = ["Truck,Part Name,Serial #,Qty,Cost,Aging,PO Ref,Date"];
                            const rows = supplierItems.map(i => `${i.truckId},${i.partName},${i.serialNumber},${i.qty},${i.cost},${i.agingBucket},${i.poRef},${i.date}`);
                            const csv = [...headers, ...rows].join("\n");
                            const blob = new Blob([csv], { type: "text/csv" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${selected.name.replace(/\s+/g, "_")}_purchases.csv`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="rounded-lg bg-primary/10 px-2 py-1 text-[9px] font-bold text-primary hover:bg-primary/20 transition"
                        >
                          ↓ CSV
                        </button>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead><tr className="border-b border-border bg-muted/20">
                          <th className="text-left px-3 py-2 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">Truck</th>
                          <th className="text-left px-3 py-2 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">Part Name</th>
                          <th className="text-left px-3 py-2 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">Serial #</th>
                          <th className="text-center px-3 py-2 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">Qty</th>
                          <th className="text-right px-3 py-2 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">Cost</th>
                          <th className="text-left px-3 py-2 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                          <th className="text-center px-3 py-2 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">Aging</th>
                        </tr></thead>
                        <tbody className="divide-y divide-border">
                          {supplierItems.map(item => (
                            <tr key={item.id} className="hover:bg-muted/30 transition">
                              <td className="px-3 py-2"><span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-mono font-bold text-primary">{item.truckId}</span></td>
                              <td className="px-3 py-2 text-xs font-medium text-foreground">{item.partName}</td>
                              <td className="px-3 py-2 font-mono text-[10px] text-muted-foreground">{item.serialNumber}</td>
                              <td className="px-3 py-2 text-center font-mono text-xs font-bold text-foreground">{item.qty}</td>
                              <td className="px-3 py-2 text-right font-mono text-xs font-bold text-foreground">{format(item.cost)}</td>
                              <td className="px-3 py-2 text-[10px] text-muted-foreground whitespace-nowrap">{item.date}</td>
                              <td className="px-3 py-2 text-center">
                                <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold ${item.agingBucket === "0-30" ? "bg-nexuz-green/20 text-nexuz-green" : item.agingBucket === "31-60" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>{item.agingBucket}d</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot><tr className="border-t-2 border-border bg-muted/30">
                          <td colSpan={3} className="px-3 py-2.5 text-[10px] font-bold text-foreground">TOTAL</td>
                          <td className="px-3 py-2.5 text-center font-mono text-xs font-bold text-foreground">{supplierItems.reduce((s, i) => s + i.qty, 0)}</td>
                          <td className="px-3 py-2.5 text-right font-mono text-xs font-bold text-primary">{format(supplierItems.reduce((s, i) => s + i.cost, 0))}</td>
                          <td colSpan={2}></td>
                        </tr></tfoot>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border bg-muted/30 p-6 text-center">
                    <ShoppingCart size={20} className="mx-auto mb-2 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">No purchase records for this supplier</p>
                  </div>
                )}

                <div className="flex justify-between text-sm border-t border-border pt-3">
                  <span className="font-medium text-foreground">Total Outstanding</span>
                  <span className="font-display text-lg font-bold text-primary">{format(selected.aging.current + selected.aging.thirtyDay + selected.aging.sixtyPlus)}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add Supplier Modal */}
      {showAddSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setShowAddSupplier(false)}>
          <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-foreground">Add New Supplier</h2>
              <button onClick={() => setShowAddSupplier(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>
            <div className="space-y-3">
              {[
                { label: "Supplier Name", placeholder: "Mega Spares" },
                { label: "Category", placeholder: "Spares / Tyres & Batteries / Fuel" },
                { label: "Contact Person", placeholder: "James Mutale" },
                { label: "Phone", placeholder: "+260 97 111 2222" },
                { label: "Payment Terms", placeholder: "30 Days / PO/Voucher" },
              ].map((f, i) => (
                <div key={i}>
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{f.label}</label>
                  <input placeholder={f.placeholder} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
              ))}
            </div>
            <button onClick={() => { setShowAddSupplier(false); toast({ title: "Supplier Added", description: "New supplier has been registered." }); }} className="mt-4 w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110">Add Supplier</button>
          </div>
        </div>
      )}

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default Suppliers;