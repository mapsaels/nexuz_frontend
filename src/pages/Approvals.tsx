import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { loadingOrders, supplierPOs, purchaseOrders } from "@/data/fleetData";
import { FileCheck, CheckCircle, XCircle, Clock, Truck, Fuel, Wrench, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type ApprovalTab = "loading" | "purchase" | "fuel";

const Approvals = () => {
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { maskTruckId } = useCompany();
  const { toast } = useToast();
  const [tab, setTab] = useState<ApprovalTab>("loading");

  // Stateful copies for approve/reject
  const [los, setLos] = useState(loadingOrders);
  const [spos, setSpos] = useState(supplierPOs);
  const [pos, setPos] = useState(purchaseOrders);

  const sortedLOs = [...los].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const pendingLOs = los.filter(l => l.status === "Draft" || l.status === "Approved").length;
  const pendingPOs = pos.filter(p => p.status === "Open").length;
  const pendingFuel = spos.filter(s => s.id.startsWith("LO") && s.status === "Pending").length;

  const approveLO = (id: string) => {
    setLos(prev => prev.map(l => l.id === id ? { ...l, status: "Active" as const } : l));
    toast({ title: "Loading Order Approved", description: `${id} is now active.` });
  };
  const rejectLO = (id: string) => {
    setLos(prev => prev.map(l => l.id === id ? { ...l, status: "Draft" as const } : l));
    toast({ title: "Loading Order Returned", description: `${id} sent back to draft.` });
  };
  const approvePO = (id: string) => {
    setPos(prev => prev.map(p => p.id === id ? { ...p, status: "Receipt Attached" as const } : p));
    toast({ title: "PO Approved", description: `${id} approved for procurement.` });
  };
  const approveFuel = (id: string) => {
    setSpos(prev => prev.map(s => s.id === id ? { ...s, status: "Approved" as const } : s));
    toast({ title: "Fuel Voucher Approved", description: `${id} approved.` });
  };
  const rejectFuel = (id: string) => {
    setSpos(prev => prev.map(s => s.id === id ? { ...s, status: "Completed" as const } : s));
    toast({ title: "Fuel Voucher Rejected", description: `${id} rejected.` });
  };

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <FileCheck size={22} className="text-primary" />
            Authorize Orders
          </h1>
          <p className="text-sm text-muted-foreground">
            {role === "Workshop Staff" ? "No authorization access" : `Review and approve Loading Orders, Purchase Orders & Fuel Vouchers`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
          <div className="flex items-center gap-2 mb-1"><Truck size={14} className="text-primary" /><span className="text-[10px] font-semibold text-muted-foreground uppercase">Pending LOs</span></div>
          <p className="font-display text-xl font-bold text-primary">{pendingLOs}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
          <div className="flex items-center gap-2 mb-1"><Wrench size={14} className="text-nexuz-amber" /><span className="text-[10px] font-semibold text-muted-foreground uppercase">Pending POs</span></div>
          <p className="font-display text-xl font-bold text-nexuz-amber">{pendingPOs}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
          <div className="flex items-center gap-2 mb-1"><Fuel size={14} className="text-nexuz-cyan" /><span className="text-[10px] font-semibold text-muted-foreground uppercase">Pending Fuel</span></div>
          <p className="font-display text-xl font-bold text-nexuz-cyan">{pendingFuel}</p>
        </div>
      </div>

      <div className="mb-4 flex rounded-xl border border-border bg-muted/30 p-1">
        {([
          { key: "loading" as const, label: "Loading Orders", icon: Truck },
          { key: "purchase" as const, label: "Purchase Orders", icon: Wrench },
          { key: "fuel" as const, label: "Fuel Vouchers", icon: Fuel },
        ]).map(tb => (
          <button key={tb.key} onClick={() => setTab(tb.key)} className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${tab === tb.key ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            <tb.icon size={12} />{tb.label}
          </button>
        ))}
      </div>

      {/* Loading Orders — newest first */}
      {tab === "loading" && (
        <div className="space-y-3">
          {sortedLOs.map(lo => (
            <div key={lo.id} className="rounded-xl border border-border bg-card p-4 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-primary">{lo.id}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    lo.status === "Active" ? "bg-nexuz-green/20 text-nexuz-green" :
                    lo.status === "Completed" ? "bg-muted text-muted-foreground" :
                    lo.status === "Approved" ? "bg-nexuz-amber/20 text-nexuz-amber" :
                    "bg-nexuz-red/20 text-nexuz-red"
                  }`}>{lo.status}</span>
                </div>
                <span className="text-xs text-muted-foreground">{lo.date}</span>
              </div>
              <p className="text-sm font-medium text-foreground">{lo.client} — {lo.cargo}</p>
              <p className="text-xs text-muted-foreground mt-1">{lo.route} · {lo.tonnage}MT</p>
              <div className="flex items-center gap-2 mt-2">
                {lo.trucks.map(t => (
                  <span key={t} className="font-mono text-[10px] font-bold text-primary bg-primary/10 rounded px-1.5 py-0.5">{maskTruckId(t)}</span>
                ))}
              </div>
              {(lo.status === "Draft" || lo.status === "Approved") && role !== "Workshop Staff" && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => approveLO(lo.id)} className="flex items-center gap-1 rounded-lg bg-nexuz-green/10 px-3 py-1.5 text-[10px] font-bold text-nexuz-green hover:bg-nexuz-green/20 transition">
                    <CheckCircle size={10} /> Authorize
                  </button>
                  <button onClick={() => rejectLO(lo.id)} className="flex items-center gap-1 rounded-lg bg-nexuz-red/10 px-3 py-1.5 text-[10px] font-bold text-nexuz-red hover:bg-nexuz-red/20 transition">
                    <XCircle size={10} /> Return to Draft
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Purchase Orders */}
      {tab === "purchase" && (
        <div className="space-y-3">
          {pos.map(po => (
            <div key={po.id} className="rounded-xl border border-border bg-card p-4 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-primary">{po.id}</span>
                  <span className="font-mono text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5">{maskTruckId(po.truck)}</span>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  po.status === "Closed" ? "bg-nexuz-green/20 text-nexuz-green" :
                  po.status === "Costed" ? "bg-nexuz-amber/20 text-nexuz-amber" :
                  po.status === "Receipt Attached" ? "bg-primary/20 text-primary" :
                  "bg-nexuz-red/20 text-nexuz-red"
                }`}>{po.status}</span>
              </div>
              <p className="text-sm font-medium text-foreground">{po.description}</p>
              <div className="mt-2 text-xs text-muted-foreground">
                {po.items.map((item, i) => (
                  <span key={i} className="mr-3">{item.name} x{item.qty} ({format(item.price)})</span>
                ))}
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-muted-foreground">{po.date} · By: {po.initiatedBy}</span>
                <span className="font-mono text-sm font-bold text-foreground">{format(po.total)}</span>
              </div>
              {po.status === "Open" && role !== "Workshop Staff" && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => approvePO(po.id)} className="flex items-center gap-1 rounded-lg bg-nexuz-green/10 px-3 py-1.5 text-[10px] font-bold text-nexuz-green hover:bg-nexuz-green/20 transition">
                    <CheckCircle size={10} /> Approve PO
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Fuel Vouchers */}
      {tab === "fuel" && (
        <div className="space-y-3">
          <div className="rounded-xl border border-nexuz-cyan/30 bg-nexuz-cyan/5 p-3 mb-2">
            <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Fuel size={12} className="text-nexuz-cyan" />Fuel vouchers — trucks load at supplier stations. No tonnage required.</p>
          </div>
          {spos.filter(s => s.id.startsWith("LO")).map(v => (
            <div key={v.id} className="rounded-xl border border-border bg-card p-4 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-sm font-bold text-nexuz-cyan">{v.id}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  v.status === "Approved" ? "bg-nexuz-green/20 text-nexuz-green" :
                  v.status === "Completed" ? "bg-muted text-muted-foreground" :
                  "bg-nexuz-amber/20 text-nexuz-amber"
                }`}>{v.status}</span>
              </div>
              <p className="text-sm font-medium text-foreground">{v.supplier}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-muted-foreground">{v.date}</span>
                <span className="font-mono text-sm font-bold text-foreground">{format(v.amount)}</span>
              </div>
              {v.status === "Pending" && role !== "Workshop Staff" && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => approveFuel(v.id)} className="flex items-center gap-1 rounded-lg bg-nexuz-green/10 px-3 py-1.5 text-[10px] font-bold text-nexuz-green hover:bg-nexuz-green/20 transition">
                    <CheckCircle size={10} /> Approve
                  </button>
                  <button onClick={() => rejectFuel(v.id)} className="flex items-center gap-1 rounded-lg bg-nexuz-red/10 px-3 py-1.5 text-[10px] font-bold text-nexuz-red hover:bg-nexuz-red/20 transition">
                    <XCircle size={10} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default Approvals;
