import { CheckCircle, AlertTriangle, Shield, FileText } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { openTasks } from "@/data/fleetData";

interface DirectorWidgetsProps {
  revenueData: { month: string; revenue: number; expenses: number }[];
  complianceIssues: any[];
  format: (n: number) => string;
  maskTruckId: (id: string) => string;
}

const DirectorWidgets = ({ revenueData, complianceIssues, format, maskTruckId }: DirectorWidgetsProps) => (
  <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 mb-5">
    {/* Revenue Chart */}
    <div className="lg:col-span-2 rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h4 className="font-display text-sm font-semibold text-foreground">📊 Revenue vs Expenses</h4>
      </div>
      <div className="p-4">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "11px" }} formatter={(value: number) => format(value)} />
            <Bar dataKey="revenue" fill="hsl(152, 69%, 45%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expenses" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* Compliance + Open Tasks */}
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-primary" />
            <h4 className="font-display text-sm font-semibold text-foreground">Compliance</h4>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${complianceIssues.length > 0 ? "bg-nexuz-red/20 text-nexuz-red" : "bg-nexuz-green/20 text-nexuz-green"}`}>
            {complianceIssues.length > 0 ? `${complianceIssues.length} issues` : "All Clear"}
          </span>
        </div>
        <div className="p-3 space-y-1.5 max-h-40 overflow-y-auto scrollbar-hide">
          {complianceIssues.length > 0 ? complianceIssues.map(t => (
            <div key={t.id} className="flex items-center justify-between rounded-lg bg-nexuz-red/5 px-3 py-2 border border-nexuz-red/10">
              <div className="flex items-center gap-2">
                <AlertTriangle size={10} className="text-nexuz-red" />
                <span className="font-mono text-[10px] font-bold text-primary">{maskTruckId(t.id)}</span>
              </div>
              <span className="text-[9px] text-nexuz-red font-bold">{t.compliance.find((c: any) => c.status !== "Valid")?.type} {t.compliance.find((c: any) => c.status !== "Valid")?.status}</span>
            </div>
          )) : (
            <div className="flex items-center gap-2 p-3 text-center">
              <CheckCircle size={14} className="text-nexuz-green" />
              <span className="text-xs text-muted-foreground">All vehicles compliant</span>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <FileText size={14} className="text-nexuz-amber" />
            <h4 className="font-display text-sm font-semibold text-foreground">Open Tasks</h4>
          </div>
          <span className="rounded-full bg-nexuz-amber/10 px-2 py-0.5 text-[10px] font-bold text-nexuz-amber">{openTasks.length}</span>
        </div>
        <div className="max-h-40 overflow-y-auto scrollbar-hide">
          {openTasks.map((t, i) => (
            <div key={i} className="flex items-center justify-between border-b border-border px-4 py-2 last:border-0 hover:bg-muted/30 transition cursor-pointer">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                  t.priority === "Critical" ? "bg-nexuz-red/20 text-nexuz-red" :
                  t.priority === "High" ? "bg-nexuz-amber/20 text-nexuz-amber" :
                  "bg-primary/20 text-primary"
                }`}>{t.priority}</span>
                <span className="text-xs text-foreground truncate">{t.description}</span>
              </div>
              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-primary ml-2">{maskTruckId(t.truck)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default DirectorWidgets;
