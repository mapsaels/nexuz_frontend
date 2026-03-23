import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { clients as clientsData } from "@/data/fleetData";
import { Building, Phone, Mail, TrendingUp, X, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Clients = () => {
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const [selectedClient, setSelectedClient] = useState<number | null>(null);
  const [typeFilter, setTypeFilter] = useState("All");
  const [showAddClient, setShowAddClient] = useState(false);
  const { toast } = useToast();

  const filtered = typeFilter === "All" ? clientsData : clientsData.filter(c => c.type === typeFilter);

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Clients CRM</h1>
          <p className="text-sm text-muted-foreground">{clientsData.length} clients · {typeFilter}</p>
        </div>
        <button onClick={() => setShowAddClient(true)} className="rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 transition-all flex items-center gap-1.5"><Plus size={12} />Add Client</button>
      </div>

      <div className="mb-4 flex gap-2">
        {["All", "Primary Contractor", "Direct Client"].map(t => (
          <button key={t} onClick={() => setTypeFilter(t)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${typeFilter === t ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>{t}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c, i) => (
          <div key={i} onClick={() => setSelectedClient(i)} className="group rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5 cursor-pointer">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 text-primary"><Building size={14} /></div>
                <span className="font-display text-sm font-bold text-foreground">{c.name}</span>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${c.type === "Primary Contractor" ? "bg-primary/10 text-primary" : "bg-nexuz-cyan/10 text-nexuz-cyan"}`}>{c.type}</span>
            </div>
            <p className="text-xs font-medium text-foreground">{c.contact}</p>
            <div className="mt-2 space-y-1">
              <p className="flex items-center gap-1 text-[10px] text-muted-foreground"><Phone size={9} />{c.phone}</p>
              <p className="flex items-center gap-1 text-[10px] text-muted-foreground"><Mail size={9} />{c.email}</p>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3">
              <div className="text-center"><p className="text-[9px] text-muted-foreground">Outstanding</p><p className={`font-mono text-xs font-bold ${c.outstanding === 0 ? "text-nexuz-green" : "text-nexuz-amber"}`}>{format(c.outstanding)}</p></div>
              <div className="text-center"><p className="text-[9px] text-muted-foreground">Paid</p><p className="font-mono text-xs font-bold text-nexuz-green">{format(c.paid)}</p></div>
              <div className="text-center"><p className="text-[9px] text-muted-foreground">Trips</p><p className="font-mono text-xs font-bold text-foreground">{c.trips}</p></div>
            </div>
          </div>
        ))}
      </div>

      {/* Client Detail Modal */}
      {selectedClient !== null && (() => {
        const c = filtered[selectedClient];
        if (!c) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setSelectedClient(null)}>
            <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 text-primary"><Building size={18} /></div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-foreground">{c.name}</h2>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.type === "Primary Contractor" ? "bg-primary/10 text-primary" : "bg-nexuz-cyan/10 text-nexuz-cyan"}`}>{c.type}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedClient(null)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
              </div>
              <div className="space-y-3">
                <div className="rounded-xl bg-muted/50 p-3 border border-border">
                  <p className="text-xs font-semibold text-foreground">{c.contact}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{c.phone} · {c.email}</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-nexuz-green/10 p-3 border border-nexuz-green/20 text-center"><p className="text-[9px] text-muted-foreground">Paid</p><p className="font-display text-base font-bold text-nexuz-green">{format(c.paid)}</p></div>
                  <div className={`rounded-xl p-3 border text-center ${c.outstanding > 0 ? "bg-nexuz-amber/10 border-nexuz-amber/20" : "bg-nexuz-green/10 border-nexuz-green/20"}`}><p className="text-[9px] text-muted-foreground">Outstanding</p><p className={`font-display text-base font-bold ${c.outstanding > 0 ? "text-nexuz-amber" : "text-nexuz-green"}`}>{format(c.outstanding)}</p></div>
                  <div className="rounded-xl bg-muted/50 p-3 border border-border text-center"><p className="text-[9px] text-muted-foreground">Trips</p><p className="font-display text-base font-bold text-foreground">{c.trips}</p></div>
                </div>
                <div className="rounded-xl bg-muted/50 p-3 border border-border flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Last Trip</span>
                  <span className="text-xs font-bold text-foreground">{c.lastTrip}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add Client Modal */}
      {showAddClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setShowAddClient(false)}>
          <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-foreground">Add New Client</h2>
              <button onClick={() => setShowAddClient(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>
            <div className="space-y-3">
              {[
                { label: "Company Name", placeholder: "ZamCopper Mining" },
                { label: "Contact Person", placeholder: "David Mulenga" },
                { label: "Phone", placeholder: "+260 97 1234567" },
                { label: "Email", placeholder: "david@zamcopper.zm" },
                { label: "Client Type", placeholder: "Primary Contractor / Direct Client" },
              ].map((f, i) => (
                <div key={i}>
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{f.label}</label>
                  <input placeholder={f.placeholder} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
              ))}
            </div>
            <button onClick={() => { setShowAddClient(false); toast({ title: "Client Added", description: "New client has been added to the CRM." }); }} className="mt-4 w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110">Add Client</button>
          </div>
        </div>
      )}

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default Clients;
