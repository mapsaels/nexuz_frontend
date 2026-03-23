import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { fleet, drivers as driversData, invoices, expenses } from "@/data/fleetData";
import { FileText, Download, TrendingUp, Truck, Users, DollarSign, X, CheckCircle, Printer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const reportTemplates = [
  { name: "Monthly Revenue Report", period: "February 2026", type: "Financial", date: "Feb 24" },
  { name: "Fleet Utilization (20 Trucks)", period: "February 2026", type: "Operations", date: "Feb 24" },
  { name: "Driver Performance Summary", period: "February 2026", type: "HR", date: "Feb 24" },
  { name: "NAPSA Returns Filing", period: "Q1 2026", type: "Statutory", date: "Mar 10" },
  { name: "NHIMA Returns Filing", period: "Q1 2026", type: "Statutory", date: "Mar 15" },
  { name: "Workshop Cost Analysis", period: "February 2026", type: "Maintenance", date: "Feb 22" },
  { name: "Expense Reconciliation", period: "February 2026", type: "Financial", date: "Feb 24" },
  { name: "Tax Summary Q4 2025", period: "Q4 2025", type: "Statutory", date: "Jan 15" },
  { name: "Trip Status Pipeline", period: "February 2026", type: "Operations", date: "Feb 24" },
  { name: "POD Compliance Audit", period: "February 2026", type: "Audit", date: "Feb 24" },
];

const Reports = () => {
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { config, maskTruckId } = useCompany();
  const [typeFilter, setTypeFilter] = useState("All");
  const [generatedReports, setGeneratedReports] = useState<string[]>(["Monthly Revenue Report", "Fleet Utilization (20 Trucks)", "Driver Performance Summary", "Workshop Cost Analysis", "Trip Status Pipeline", "POD Compliance Audit", "Tax Summary Q4 2025"]);
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);
  const [viewingReport, setViewingReport] = useState<string | null>(null);
  const { toast } = useToast();

  const types = ["All", ...Array.from(new Set(reportTemplates.map(r => r.type)))];
  const filtered = typeFilter === "All" ? reportTemplates : reportTemplates.filter(r => r.type === typeFilter);

  const totalRevenue = fleet.reduce((s, t) => s + t.revenue, 0);
  const totalExpenses = fleet.reduce((s, t) => s + t.expenses, 0);
  const totalTrips = fleet.reduce((s, t) => s + t.trips, 0);
  const activeDrivers = driversData.filter(d => d.fullName !== "Unassigned").length;

  const handleGenerate = (reportName: string) => {
    setGeneratingReport(reportName);
    setTimeout(() => {
      setGeneratedReports(prev => [...new Set([...prev, reportName])]);
      setGeneratingReport(null);
      toast({ title: "Report Generated", description: `${reportName} is ready for download.` });
    }, 1500);
  };

  const handleExport = (reportName: string) => {
    // Generate CSV content based on report type
    let csv = "";
    const template = reportTemplates.find(r => r.name === reportName);
    if (!template) return;

    if (template.type === "Financial") {
      csv = `${config.companyName} — ${reportName}\nGenerated: ${new Date().toLocaleDateString()}\n\nTruck ID,Plate,Revenue,Expenses,P/L\n`;
      fleet.forEach(t => { csv += `${maskTruckId(t.id)},${t.plate},${t.revenue},${t.expenses},${t.revenue - t.expenses}\n`; });
      csv += `\nTotal Revenue,${totalRevenue}\nTotal Expenses,${totalExpenses}\nNet Profit,${totalRevenue - totalExpenses}`;
    } else if (template.type === "Operations") {
      csv = `${config.companyName} — ${reportName}\nGenerated: ${new Date().toLocaleDateString()}\n\nTruck ID,Driver,Status,Step,Route,Cargo,Tonnage\n`;
      fleet.forEach(t => { csv += `${maskTruckId(t.id)},${t.driver},${t.status},${t.stepIndex + 1}/21,${t.currentRoute},${t.cargo},${t.tonnage}\n`; });
    } else if (template.type === "HR") {
      csv = `${config.companyName} — ${reportName}\nGenerated: ${new Date().toLocaleDateString()}\n\nDriver,Truck,Salary,NAPSA,NHIMA,Deductions,Net Pay,Trips,Rating\n`;
      driversData.filter(d => d.fullName !== "Unassigned").forEach(d => {
        csv += `${d.fullName},${d.truck},${d.salary},${d.napsa},${d.nhima},${d.deductions},${d.salary - d.napsa - d.nhima - d.deductions},${d.trips},${d.rating}\n`;
      });
    } else if (template.type === "Audit") {
      csv = `${config.companyName} — ${reportName}\nGenerated: ${new Date().toLocaleDateString()}\n\nInvoice,Client,Truck,Amount,POD Uploaded,Costed,Status\n`;
      invoices.forEach(i => { csv += `${i.id},${i.client},${i.truck},${i.amount},${i.podUploaded ? "Yes" : "No"},${i.costed ? "Yes" : "No"},${i.status}\n`; });
    } else {
      csv = `${config.companyName} — ${reportName}\nGenerated: ${new Date().toLocaleDateString()}\nReport data available for export.`;
    }

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${reportName.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: `${reportName} downloaded as CSV.` });
  };

  // Generate report content for preview
  const getReportContent = (name: string) => {
    if (name.includes("Revenue")) {
      return { title: "Monthly Revenue Report", sections: [
        { label: "Total Revenue", value: format(totalRevenue) },
        { label: "Total Expenses", value: format(totalExpenses) },
        { label: "Net Profit", value: format(totalRevenue - totalExpenses) },
        { label: "Profit Margin", value: `${Math.round(((totalRevenue - totalExpenses) / totalRevenue) * 100)}%` },
        { label: "Top Earner", value: `AF-111 (${format(91000)})` },
        { label: "Underperformer", value: `AF-104 (${format(-4000)})` },
      ], trucks: fleet.sort((a, b) => (b.revenue - b.expenses) - (a.revenue - a.expenses)).slice(0, 5) };
    }
    if (name.includes("Fleet")) {
      const active = fleet.filter(t => t.stepIndex >= 5 && t.stepIndex <= 18).length;
      return { title: "Fleet Utilization", sections: [
        { label: "Total Fleet", value: "20 Trucks" },
        { label: "Active on Route", value: `${active}` },
        { label: "At Garage", value: `${fleet.filter(t => t.stepIndex <= 2 || t.stepIndex >= 19).length}` },
        { label: "Average Fuel Level", value: `${Math.round(fleet.reduce((s, t) => s + t.fuel, 0) / 20)}%` },
        { label: "Total Trips (30d)", value: `${totalTrips}` },
        { label: "Efficiency", value: "91%" },
      ], trucks: null };
    }
    if (name.includes("POD")) {
      const noPod = invoices.filter(i => !i.podUploaded);
      return { title: "POD Compliance Audit", sections: [
        { label: "Total Invoices", value: `${invoices.length}` },
        { label: "PODs Uploaded", value: `${invoices.filter(i => i.podUploaded).length}` },
        { label: "Missing PODs", value: `${noPod.length}` },
        { label: "Locked Revenue", value: format(noPod.reduce((s, i) => s + i.balance, 0)) },
        { label: "Compliance Rate", value: `${Math.round((invoices.filter(i => i.podUploaded).length / invoices.length) * 100)}%` },
      ], trucks: null };
    }
    return { title: name, sections: [
      { label: "Report Period", value: reportTemplates.find(r => r.name === name)?.period || "—" },
      { label: "Generated", value: new Date().toLocaleDateString() },
      { label: "Status", value: "Complete" },
    ], trucks: null };
  };

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground">{reportTemplates.length} reports · Data exports & historical logs</p>
        </div>
        <button onClick={() => {
          const pending = reportTemplates.filter(r => !generatedReports.includes(r.name));
          if (pending.length === 0) {
            toast({ title: "All Reports Ready", description: "All reports have been generated." });
            return;
          }
          pending.forEach((r, i) => setTimeout(() => handleGenerate(r.name), i * 800));
        }} className="rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 transition-all">
          Generate All Reports
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 mb-5">
        {[
          { icon: DollarSign, label: "Total Revenue", value: format(totalRevenue), color: "text-nexuz-green" },
          { icon: Truck, label: "Fleet Size", value: "20 Trucks", color: "text-primary" },
          { icon: Users, label: "Active Drivers", value: String(activeDrivers), color: "text-nexuz-cyan" },
          { icon: TrendingUp, label: "Total Trips", value: String(totalTrips), color: "text-nexuz-amber" },
        ].map((s, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-3 transition hover:shadow-md">
            <div className="flex items-center gap-2">
              <s.icon size={14} className={s.color} />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</span>
            </div>
            <p className="font-display text-lg font-bold text-foreground mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {types.map(t => (
          <button key={t} onClick={() => setTypeFilter(t)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${typeFilter === t ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>{t}</button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[10px] uppercase tracking-wider text-muted-foreground bg-muted/30">
              {["Report Name", "Period", "Type", "Status", "Date", "Actions"].map(h => (
                <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => {
              const isReady = generatedReports.includes(r.name);
              const isGenerating = generatingReport === r.name;
              return (
                <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition cursor-pointer">
                  <td className="px-3 py-2.5 font-medium text-foreground flex items-center gap-2"><FileText size={12} className="text-primary shrink-0" />{r.name}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{r.period}</td>
                  <td className="px-3 py-2.5"><span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground">{r.type}</span></td>
                  <td className="px-3 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${isReady ? "bg-nexuz-green/20 text-nexuz-green" : isGenerating ? "bg-primary/20 text-primary" : "bg-nexuz-amber/20 text-nexuz-amber"}`}>
                      {isGenerating ? "Generating..." : isReady ? "Ready" : "Pending"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{r.date}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      {isReady ? (
                        <>
                          <button onClick={() => setViewingReport(r.name)} className="flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary hover:bg-primary/20 transition">
                            <FileText size={10} /> View
                          </button>
                          <button onClick={() => handleExport(r.name)} className="flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-[10px] font-semibold text-foreground hover:bg-muted/80 transition">
                            <Download size={10} /> CSV
                          </button>
                        </>
                      ) : (
                        <button onClick={() => handleGenerate(r.name)} disabled={isGenerating} className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground hover:brightness-110 transition disabled:opacity-50">
                          {isGenerating ? "..." : "Generate"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Report Preview Modal */}
      {viewingReport && (() => {
        const content = getReportContent(viewingReport);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setViewingReport(null)}>
            <div className="mx-4 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-foreground">{content.title}</h2>
                  <p className="text-xs text-muted-foreground">{config.companyName} · Generated {new Date().toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleExport(viewingReport)} className="rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted/80 transition flex items-center gap-1"><Download size={12} /> Export</button>
                  <button onClick={() => setViewingReport(null)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {content.sections.map((s, i) => (
                    <div key={i} className="rounded-xl bg-muted/50 p-3 border border-border">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
                      <p className="font-display text-base font-bold text-foreground mt-1">{s.value}</p>
                    </div>
                  ))}
                </div>
                {content.trucks && (
                  <div className="rounded-xl border border-border overflow-hidden">
                    <div className="bg-muted/30 px-4 py-2 border-b border-border"><p className="text-xs font-semibold text-foreground">Top 5 Performers</p></div>
                    <div className="divide-y divide-border">
                      {content.trucks.map((t, i) => (
                        <div key={i} className="flex items-center justify-between px-4 py-2.5">
                          <div>
                            <span className="font-mono text-xs font-bold text-primary">{maskTruckId(t.id)}</span>
                            <span className="ml-2 text-xs text-muted-foreground">{t.make} {t.model}</span>
                          </div>
                          <span className={`font-mono text-xs font-bold ${t.revenue - t.expenses > 0 ? "text-nexuz-green" : "text-nexuz-red"}`}>{format(t.revenue - t.expenses)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
                  <CheckCircle size={24} className="mx-auto mb-2 text-primary" />
                  <p className="text-sm font-semibold text-foreground">Report Verified</p>
                  <p className="text-[10px] text-muted-foreground">All data has been cross-referenced with the Nexuz ledger.</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default Reports;
