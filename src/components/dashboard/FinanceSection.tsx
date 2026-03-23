import { DollarSign } from "lucide-react";
import { invoices, expenses as expenseData } from "@/data/fleetData";

interface FinanceSectionProps {
  format: (n: number) => string;
}

const FinanceSection = ({ format }: FinanceSectionProps) => {
  const dailyExpenses = expenseData.slice(0, 6);
  const outstandingInvoices = invoices.filter(i => i.status !== "Paid").reduce((s, i) => s + i.balance, 0);
  const outstandingExpenses = expenseData.filter(e => e.status !== "Costed").reduce((s, e) => s + e.amount, 0);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 mb-5">
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <DollarSign size={14} className="text-nexuz-amber" />
            <h4 className="font-display text-sm font-semibold text-foreground">Daily Expenses</h4>
          </div>
        </div>
        <div className="max-h-52 overflow-y-auto scrollbar-hide">
          {dailyExpenses.map((e, i) => (
            <div key={i} className="flex items-center justify-between border-b border-border px-4 py-2.5 last:border-0 hover:bg-muted/30 transition">
              <div className="flex items-center gap-2 min-w-0">
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground">{e.category}</span>
                <span className="text-xs text-foreground truncate">{e.description}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-xs font-bold text-foreground">{format(e.amount)}</span>
                <span className={`text-[9px] font-bold ${e.status === "Costed" ? "text-nexuz-green" : e.status === "Pending" ? "text-nexuz-amber" : "text-nexuz-red"}`}>{e.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <h4 className="font-display text-sm font-semibold text-foreground">💰 Finance Pulse</h4>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Outstanding Invoices</span>
            <span className="font-display text-lg font-bold text-nexuz-amber">{format(outstandingInvoices)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Outstanding Expenses</span>
            <span className="font-display text-lg font-bold text-nexuz-red">{format(outstandingExpenses)}</span>
          </div>
          <div className="border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Net Position</span>
              <span className={`font-display text-lg font-bold ${outstandingInvoices > outstandingExpenses ? "text-nexuz-green" : "text-nexuz-red"}`}>
                {format(Math.abs(outstandingInvoices - outstandingExpenses))}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg bg-nexuz-green/10 border border-nexuz-green/20 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground">Paid Invoices</p>
              <p className="font-display text-sm font-bold text-nexuz-green">{format(invoices.filter(i => i.status === "Paid").reduce((s, i) => s + i.amount, 0))}</p>
            </div>
            <div className="rounded-lg bg-nexuz-red/10 border border-nexuz-red/20 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground">Locked (No POD)</p>
              <p className="font-display text-sm font-bold text-nexuz-red">{format(invoices.filter(i => i.status === "Locked").reduce((s, i) => s + i.balance, 0))}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceSection;
