import { useState, useMemo, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { useTheme } from "@/hooks/useTheme";
import { getCargoTripType, TRIP_LEG_PATTERNS, type ZRAInvoice, type ZRAInvoiceType, type ZRAInvoiceStatus, type DocumentAttachment } from "@/data/fleetData";
import { useFleetData } from "@/hooks/useFleetData";
import { ChartOfAccounts } from "@/components/dashboard/AccountantWidgets";
import CreateDocumentForm from "@/components/finance/CreateDocumentForm";
import InvoiceDetailPanel from "@/components/finance/InvoiceDetailPanel";
import AttachmentViewer from "@/components/finance/AttachmentViewer";
import {
  FileText, Receipt, CreditCard, ArrowUpRight, ArrowDownRight,
  Search, CheckCircle, Clock, AlertTriangle, Shield,
  Download, ExternalLink, Calculator, Filter,
  Paperclip, File, Image, Mail, Archive, Plus,
  Package, Droplets, FlaskConical
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const TAB_CONFIG: { key: ZRAInvoiceType; label: string; icon: React.ElementType; color: string }[] = [
  { key: "SI", label: "Sales Invoices", icon: ArrowUpRight, color: "text-nexuz-green" },
  { key: "PI", label: "Purchase Invoices", icon: ArrowDownRight, color: "text-nexuz-red" },
  { key: "CN", label: "Credit Notes", icon: CreditCard, color: "text-nexuz-amber" },
  { key: "DN", label: "Debit Notes", icon: Receipt, color: "text-nexuz-purple" },
];

const STATUS_STYLES: Record<ZRAInvoiceStatus, { bg: string; text: string }> = {
  Draft: { bg: "bg-muted", text: "text-muted-foreground" },
  Submitted: { bg: "bg-nexuz-amber/15 border-nexuz-amber/20", text: "text-nexuz-amber" },
  Validated: { bg: "bg-nexuz-green/15 border-nexuz-green/20", text: "text-nexuz-green" },
  Cancelled: { bg: "bg-nexuz-red/15 border-nexuz-red/20", text: "text-nexuz-red" },
};

const Finance = () => {
  const queryClient = useQueryClient();
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { maskTruckId, config: companyConfig } = useCompany();
  const { toast } = useToast();
  const { invoices: liveInvoices } = useFleetData();

  const [activeTab, setActiveTab] = useState<ZRAInvoiceType>("SI");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ZRAInvoiceStatus | "All">("All");
  const [selectedInvoice, setSelectedInvoice] = useState<ZRAInvoice | null>(null);
  const [viewingAttachment, setViewingAttachment] = useState<DocumentAttachment | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const allInvoices = liveInvoices;

  const filtered = useMemo(() => {
    return allInvoices.filter(inv => {
      if (inv.type !== activeTab) return false;
      if (statusFilter !== "All" && inv.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return inv.invoiceNumber.toLowerCase().includes(q) || inv.counterparty.toLowerCase().includes(q) || inv.zraInvoiceId.toLowerCase().includes(q) || inv.linkedRef.toLowerCase().includes(q) || inv.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [activeTab, search, statusFilter, allInvoices]);

  const tabSummary = useMemo(() => {
    const items = allInvoices.filter(i => i.type === activeTab);
    return { total: items.length, validated: items.filter(i => i.status === "Validated").length, draft: items.filter(i => i.status === "Draft").length, submitted: items.filter(i => i.status === "Submitted").length, totalAmount: items.reduce((s, i) => s + i.totalWithVat, 0), totalVat: items.reduce((s, i) => s + i.vat, 0) };
  }, [activeTab, allInvoices]);

  const tripTypeBreakdown = useMemo(() => {
    const siInvoices = allInvoices.filter(i => i.type === "SI");
    const breakdown = { "Dry Cargo": { count: 0, total: 0 }, "Fuel Tanker": { count: 0, total: 0 }, "Acid Tanker": { count: 0, total: 0 } };
    siInvoices.forEach(inv => { const tt = getCargoTripType(inv.description.split("—")[0]?.trim() || inv.description); breakdown[tt].count++; breakdown[tt].total += inv.totalWithVat; });
    return { ...breakdown, grandTotal: siInvoices.reduce((s, i) => s + i.totalWithVat, 0) };
  }, [allInvoices]);

  const submitInvoiceMutation = useMutation({
    mutationFn: (inv: ZRAInvoice) =>
      api.updateInvoice(inv.id, {
        status: "Submitted",
        submitted_at: new Date().toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fleet_invoices"] });
    },
  });

  const createInvoiceMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => api.createInvoice(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fleet_invoices"] });
      setShowCreateForm(false);
    },
  });

  const handleSubmitToZRA = (inv: ZRAInvoice) => {
    submitInvoiceMutation.mutate(inv, {
      onSuccess: () => {
        toast({ title: "Submitted to ZRA", description: `${inv.invoiceNumber} submitted successfully.` });
      },
      onError: (error: any) => {
        toast({ title: "Submission Failed", description: error?.message || "Could not submit invoice.", variant: "destructive" });
      },
    });
  };

  const handleExportCSV = () => {
    const headers = ["Invoice Number", "Type", "Counterparty", "Amount", "VAT", "Total", "ZRA ID", "Status", "Created"];
    const rows = filtered.map(i => [i.invoiceNumber, i.type, i.counterparty, i.amount, i.vat, i.totalWithVat, i.zraInvoiceId, i.status, i.createdAt]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${companyConfig.fleetPrefix}-${activeTab}-invoices.csv`; a.click();
    URL.revokeObjectURL(url);
    toast({ title: "CSV Exported", description: `${filtered.length} ${activeTab} invoices exported.` });
  };

  const handleClickLinkedRef = (ref: string) => {
    const linked = allInvoices.find(i => i.invoiceNumber === ref);
    if (linked) setSelectedInvoice(linked);
    else toast({ title: "Reference", description: `Opening ${ref}...` });
  };

  const handleCreateDocument = (data: { counterparty: string; amount: number; description: string; linkedRef: string; supplierInvoiceNumber?: string; supplierVatNumber?: string }) => {
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, "0")} ${now.toLocaleString("en-GB", { month: "short" })} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const dateCode = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const prefix = companyConfig.fleetPrefix;
    const existingCount = allInvoices.filter(i => i.type === activeTab && i.invoiceNumber.includes(dateCode)).length;
    const invoiceNumber = `${activeTab}-${prefix}-${dateCode}-${String(existingCount + 1).padStart(3, "0")}`;
    const zraSeqBase = activeTab === "SI" ? 0 : activeTab === "PI" ? 100 : activeTab === "CN" ? 200 : 300;
    const nextZraSeq = zraSeqBase + allInvoices.filter(i => i.type === activeTab).length + 1;
    const vat = data.amount * 0.16;
    const newInv: ZRAInvoice = {
      id: `${activeTab.toLowerCase()}-new-${Date.now()}`, invoiceNumber, type: activeTab,
      linkedRef: data.linkedRef || "—", linkedRefType: activeTab === "SI" ? "Job Card" : activeTab === "PI" ? "Purchase Order" : activeTab === "CN" ? "Credit Adjustment" : "Debit Adjustment",
      counterparty: data.counterparty, amount: data.amount, vat, vatRate: 16, totalWithVat: data.amount + vat,
      zraInvoiceId: `ZRA-${1000000 + nextZraSeq}`, zraQrRef: `QR-ZM-2026-${String(nextZraSeq).padStart(6, "0")}`,
      status: "Draft", createdAt: dateStr, submittedAt: null, validatedAt: null, description: data.description, attachments: [],
      supplierInvoiceNumber: data.supplierInvoiceNumber, supplierVatNumber: data.supplierVatNumber,
    };
    setLocalInvoices(prev => [...prev, newInv]);
    setShowCreateForm(false);
    toast({ title: `${activeTab} Created`, description: `${invoiceNumber} — ${format(newInv.totalWithVat)}` });
  };

  const handleCreateDocumentPersisted = (data: { counterparty: string; amount: number; description: string; linkedRef: string; supplierInvoiceNumber?: string; supplierVatNumber?: string }) => {
    const now = new Date();
    const dateCode = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const prefix = companyConfig.fleetPrefix;
    const existingCount = allInvoices.filter(i => i.type === activeTab && i.invoiceNumber.includes(dateCode)).length;
    const invoiceNumber = `${activeTab}-${prefix}-${dateCode}-${String(existingCount + 1).padStart(3, "0")}`;
    const zraSeqBase = activeTab === "SI" ? 0 : activeTab === "PI" ? 100 : activeTab === "CN" ? 200 : 300;
    const nextZraSeq = zraSeqBase + allInvoices.filter(i => i.type === activeTab).length + 1;
    const vat = data.amount * 0.16;

    createInvoiceMutation.mutate({
      invoice_number: invoiceNumber,
      type: activeTab,
      linked_ref: data.linkedRef || "-",
      linked_ref_type: activeTab === "SI" ? "Job Card" : activeTab === "PI" ? "Purchase Order" : activeTab === "CN" ? "Credit Adjustment" : "Debit Adjustment",
      counterparty: data.counterparty,
      amount: data.amount,
      vat,
      vat_rate: 16,
      total_with_vat: data.amount + vat,
      zra_invoice_id: `ZRA-${1000000 + nextZraSeq}`,
      zra_qr_ref: `QR-ZM-2026-${String(nextZraSeq).padStart(6, "0")}`,
      status: "Draft",
      description: data.description,
      attachments: [],
      supplier_invoice_number: data.supplierInvoiceNumber || null,
      supplier_vat_number: data.supplierVatNumber || null,
      created_by: role,
    }, {
      onSuccess: () => {
        toast({ title: `${activeTab} Created`, description: `${invoiceNumber} saved to MySQL.` });
      },
      onError: (error: any) => {
        toast({ title: "Document Creation Failed", description: error?.message || "Could not save invoice.", variant: "destructive" });
      },
    });
  };

  const typeLabel = activeTab === "SI" ? "Sales Invoice" : activeTab === "PI" ? "Purchase Invoice" : activeTab === "CN" ? "Credit Note" : "Debit Note";

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      {/* Header */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <Shield size={22} className="text-primary" />Finance — ZRA Compliant
          </h1>
          <p className="text-sm text-muted-foreground">{companyConfig.companyName} · All invoices linked to ZRA Smart Invoice system</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowCreateForm(true)} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:brightness-110 transition flex items-center gap-1.5"><Plus size={12} /> New {typeLabel}</button>
          <button onClick={handleExportCSV} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted transition flex items-center gap-1.5"><Download size={12} /> Export CSV</button>
          <div className="rounded-lg bg-nexuz-green/10 border border-nexuz-green/20 px-3 py-2 flex items-center gap-1.5">
            <Shield size={12} className="text-nexuz-green" /><span className="text-[10px] font-bold text-nexuz-green uppercase tracking-wider">ZRA Certified</span>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 mb-5">
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
          <div className="flex items-center gap-2 mb-1"><FileText size={14} className="text-primary" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Total {activeTab}</span></div>
          <p className="font-display text-xl font-bold text-foreground">{tabSummary.total}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
          <div className="flex items-center gap-2 mb-1"><CheckCircle size={14} className="text-nexuz-green" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Validated</span></div>
          <p className="font-display text-xl font-bold text-nexuz-green">{tabSummary.validated}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
          <div className="flex items-center gap-2 mb-1"><Calculator size={14} className="text-nexuz-amber" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Total VAT (16%)</span></div>
          <p className="font-display text-xl font-bold text-nexuz-amber">{format(tabSummary.totalVat)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
          <div className="flex items-center gap-2 mb-1"><Receipt size={14} className="text-primary" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Gross Total</span></div>
          <p className="font-display text-xl font-bold text-primary">{format(tabSummary.totalAmount)}</p>
        </div>
      </div>

      {/* Trip Type Breakdown */}
      <div className="rounded-xl border border-border bg-card p-4 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={14} className="text-primary" />
          <span className="text-xs font-bold text-foreground uppercase tracking-wider">Revenue by Trip Type</span>
          <span className="text-[10px] text-muted-foreground ml-auto">Sales Invoices only</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 items-center">
          <div className="flex justify-center">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={[{ name: "Dry Cargo", value: tripTypeBreakdown["Dry Cargo"].total }, { name: "Fuel Tanker", value: tripTypeBreakdown["Fuel Tanker"].total }, { name: "Acid Tanker", value: tripTypeBreakdown["Acid Tanker"].total }].filter(d => d.value > 0)} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value" strokeWidth={0}>
                  <Cell fill="hsl(var(--primary))" /><Cell fill="hsl(var(--nexuz-amber))" /><Cell fill="hsl(var(--nexuz-purple))" />
                </Pie>
                <Tooltip formatter={(value: number) => format(value)} contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "11px" }} labelStyle={{ color: "hsl(var(--foreground))" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {([
              { key: "Dry Cargo" as const, icon: Package, label: "Dry Cargo", color: "text-primary", bg: "bg-primary/10", barColor: "bg-primary", dot: "bg-primary" },
              { key: "Fuel Tanker" as const, icon: Droplets, label: "Fuel Tanker", color: "text-nexuz-amber", bg: "bg-nexuz-amber/10", barColor: "bg-nexuz-amber", dot: "bg-nexuz-amber" },
              { key: "Acid Tanker" as const, icon: FlaskConical, label: "Acid Tanker", color: "text-nexuz-purple", bg: "bg-nexuz-purple/10", barColor: "bg-nexuz-purple", dot: "bg-nexuz-purple" },
            ]).map(item => {
              const data = tripTypeBreakdown[item.key];
              const pct = tripTypeBreakdown.grandTotal > 0 ? (data.total / tripTypeBreakdown.grandTotal) * 100 : 0;
              return (
                <div key={item.key} className={`rounded-lg border border-border p-3 ${item.bg}`}>
                  <div className="flex items-center gap-1.5 mb-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                    <item.icon size={14} className={item.color} />
                    <span className={`text-xs font-bold ${item.color}`}>{item.label}</span>
                    <span className="ml-auto text-[10px] font-semibold text-muted-foreground">{data.count} inv</span>
                  </div>
                  <p className={`font-display text-lg font-bold ${item.color}`}>{format(data.total)}</p>
                  <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full ${item.barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[9px] text-muted-foreground mt-1">{pct.toFixed(1)}% of total revenue</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="mb-4 flex rounded-xl border border-border bg-muted/30 p-1 overflow-x-auto">
        {TAB_CONFIG.map(t => (
          <button key={t.key} onClick={() => { setActiveTab(t.key); setStatusFilter("All"); setSearch(""); setShowCreateForm(false); }} className={`flex-1 min-w-[120px] flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold transition whitespace-nowrap ${activeTab === t.key ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            <t.icon size={13} className={activeTab === t.key ? t.color : ""} />
            <span className="hidden sm:inline">{t.label}</span><span className="sm:hidden">{t.key}</span>
          </button>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by invoice number, company, ZRA ID, or reference..." className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {(["All", "Draft", "Submitted", "Validated", "Cancelled"] as const).map(s => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${statusFilter === s ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>{s}</button>
          ))}
        </div>
      </div>

      {showCreateForm && <CreateDocumentForm type={activeTab} typeLabel={typeLabel} prefix={companyConfig.fleetPrefix} onClose={() => setShowCreateForm(false)} onCreate={handleCreateDocumentPersisted} format={format} />}

      {/* Invoice Table */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-x-auto mb-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[10px] uppercase tracking-wider text-muted-foreground bg-muted/30">
              <th className="px-3 py-2.5 font-semibold">Invoice #</th>
              <th className="px-3 py-2.5 font-semibold">Reference</th>
              <th className="px-3 py-2.5 font-semibold">{activeTab === "PI" ? "Supplier" : "Customer"}</th>
              <th className="px-3 py-2.5 font-semibold">Trip Legs</th>
              <th className="px-3 py-2.5 font-semibold">Amount</th>
              <th className="px-3 py-2.5 font-semibold">VAT</th>
              <th className="px-3 py-2.5 font-semibold">Total</th>
              <th className="px-3 py-2.5 font-semibold">Status</th>
              <th className="px-3 py-2.5 font-semibold">ZRA ID</th>
              <th className="px-3 py-2.5 font-semibold"><Paperclip size={10} /></th>
              <th className="px-3 py-2.5 font-semibold">Created</th>
              <th className="px-3 py-2.5 font-semibold"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={12} className="px-3 py-8 text-center text-muted-foreground text-xs">No invoices found</td></tr>
            ) : filtered.map(inv => {
              const ss = STATUS_STYLES[inv.status];
              return (
                <tr key={inv.id} onClick={() => setSelectedInvoice(inv)} className="border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition">
                  <td className="px-3 py-2.5 font-mono text-xs font-bold text-primary whitespace-nowrap">{inv.invoiceNumber}</td>
                  <td className="px-3 py-2.5">
                    <button onClick={e => { e.stopPropagation(); handleClickLinkedRef(inv.linkedRef); }} className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground hover:bg-primary/10 hover:text-primary transition">
                      <ExternalLink size={8} />{inv.linkedRef}
                    </button>
                    <span className="block text-[9px] text-muted-foreground">{inv.linkedRefType}</span>
                  </td>
                  <td className="px-3 py-2.5 text-foreground text-xs">{inv.counterparty}</td>
                  <td className="px-3 py-2.5">
                    {(() => {
                      const cargoName = inv.description.split("—")[0]?.trim() || inv.description;
                      const tt = getCargoTripType(cargoName);
                      const lp = TRIP_LEG_PATTERNS[tt];
                      const Icon = tt === "Fuel Tanker" ? Droplets : tt === "Acid Tanker" ? FlaskConical : Package;
                      const bg = tt === "Fuel Tanker" ? "bg-nexuz-amber/15 text-nexuz-amber" : tt === "Acid Tanker" ? "bg-nexuz-purple/15 text-nexuz-purple" : "bg-primary/10 text-primary";
                      return (
                        <div className="flex flex-col gap-0.5">
                          <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[8px] font-bold w-fit ${bg}`}><Icon size={7} />{tt === "Dry Cargo" ? "Dry" : tt === "Fuel Tanker" ? "Fuel" : "Acid"}</span>
                          <div className="flex items-center gap-1 text-[8px]">
                            <span className={`rounded px-1 py-0.5 font-bold ${lp.outbound === "Loaded" ? "bg-nexuz-green/15 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>{lp.outbound}</span>
                            <span className="text-muted-foreground">→</span>
                            <span className={`rounded px-1 py-0.5 font-bold ${lp.returnLeg === "Loaded" ? "bg-nexuz-green/15 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>{lp.returnLeg}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs font-bold text-foreground">{format(inv.amount)}</td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">{format(inv.vat)}</td>
                  <td className="px-3 py-2.5 font-mono text-xs font-bold text-primary">{format(inv.totalWithVat)}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${ss.bg} ${ss.text}`}>
                      {inv.status === "Validated" && <CheckCircle size={8} />}
                      {inv.status === "Submitted" && <Clock size={8} />}
                      {inv.status === "Draft" && <FileText size={8} />}
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground whitespace-nowrap">{inv.zraInvoiceId}</td>
                  <td className="px-3 py-2.5">
                    {inv.attachments.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary"><Paperclip size={8} />{inv.attachments.length}</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[10px] text-muted-foreground whitespace-nowrap">{inv.createdAt}</td>
                  <td className="px-3 py-2.5">
                    {inv.status === "Draft" && (
                      <button onClick={e => { e.stopPropagation(); handleSubmitToZRA(inv); }} className="rounded-lg bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary hover:bg-primary/20 transition whitespace-nowrap">Submit to ZRA</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ZRA Compliance Banner */}
      <div className="mb-5 rounded-xl border border-nexuz-green/30 bg-nexuz-green/5 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield size={14} className="text-nexuz-green" />
          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">ZRA Smart Invoice Compliance</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-muted-foreground">
          <div className="rounded-lg bg-card border border-border p-3">
            <p className="font-semibold text-foreground mb-1">✅ Sequential Numbering</p>
            <p>{activeTab}-{companyConfig.fleetPrefix}-YYYYMMDD-SEQ · Unique per company per day. No gaps.</p>
          </div>
          <div className="rounded-lg bg-card border border-border p-3">
            <p className="font-semibold text-foreground mb-1">📱 QR Reference</p>
            <p>Every invoice includes a ZRA QR code reference for mobile verification.</p>
          </div>
          <div className="rounded-lg bg-card border border-border p-3">
            <p className="font-semibold text-foreground mb-1">📎 Attachments Required</p>
            <p>{activeTab === "SI" ? "PODs mandatory on all sales invoices." : activeTab === "PI" ? "Supplier invoice + PO attached." : "Original invoice reference + reason document."}</p>
          </div>
        </div>
      </div>

      {selectedInvoice && <InvoiceDetailPanel invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} onSubmitZRA={handleSubmitToZRA} onViewAttachment={setViewingAttachment} onClickRef={handleClickLinkedRef} format={format} maskTruckId={maskTruckId} />}
      {viewingAttachment && <AttachmentViewer attachment={viewingAttachment} onClose={() => setViewingAttachment(null)} />}

      {(role === "Accountant" || role === "Director") && (
        <div className="mb-5"><ChartOfAccounts format={format} /></div>
      )}

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default Finance;
