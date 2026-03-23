import { useState } from "react";
import { Calculator, FileText, DollarSign, BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";

// Dynamic Calculator for Accountant
export const DynamicCalculator = ({ format = (v: number) => `$${v.toLocaleString()}` }: { format?: (v: number) => string }) => {
  const [rate, setRate] = useState(300);
  const [tonnage, setTonnage] = useState(30);
  const [upfront, setUpfront] = useState(70);
  const total = rate * tonnage;
  const upfrontAmount = total * (upfront / 100);
  const balance = total - upfrontAmount;

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <Calculator size={14} className="text-primary" />
        <h4 className="font-display text-sm font-semibold text-foreground">Dynamic Calculator</h4>
      </div>
      <div className="space-y-3 p-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Rate (USD/ton)</label>
            <input type="number" value={rate} onChange={(e) => setRate(+e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Tonnage</label>
            <input type="number" value={tonnage} onChange={(e) => setTonnage(+e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Upfront Payment</label>
          <select value={upfront} onChange={(e) => setUpfront(+e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
            {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((v) => (
              <option key={v} value={v}>{v}%{v === 100 ? " (Full)" : ""}</option>
            ))}
          </select>
        </div>
        <div className="rounded-xl bg-muted/50 p-4 space-y-2.5 border border-border">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total (Rate × Tonnage)</span>
            <span className="font-mono font-bold text-foreground">{format(total)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Upfront ({upfront}%)</span>
            <span className="font-mono font-bold text-nexuz-green">{format(upfrontAmount)}</span>
          </div>
          <div className="flex justify-between text-sm border-t border-border pt-2.5">
            <span className="font-medium text-foreground">Balance Due</span>
            <span className="font-mono text-lg font-bold text-nexuz-amber">{format(balance)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Compliance Suite
export const ComplianceSuite = () => (
  <div className="rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-md">
    <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
      <FileText size={14} className="text-primary" />
      <h4 className="font-display text-sm font-semibold text-foreground">Compliance Suite</h4>
    </div>
    <div className="p-3 space-y-2">
      {[
        { label: "NAPSA Returns", status: "Current", date: "Filed: Feb 15", color: "text-nexuz-green", bg: "bg-nexuz-green/10 border-nexuz-green/20" },
        { label: "NHIMA Returns", status: "Due in 15 days", date: "Due: Mar 10", color: "text-nexuz-amber", bg: "bg-nexuz-amber/10 border-nexuz-amber/20" },
        { label: "Tax Filing Q1 2026", status: "Pending", date: "Est: K89,500", color: "text-nexuz-red", bg: "bg-nexuz-red/10 border-nexuz-red/20" },
        { label: "Vehicle Licenses", status: "Current", date: "15/15 valid", color: "text-nexuz-green", bg: "bg-nexuz-green/10 border-nexuz-green/20" },
      ].map((c, i) => (
        <div key={i} className={`flex items-center justify-between rounded-xl p-3 border transition hover:shadow-sm ${c.bg}`}>
          <div>
            <p className="text-sm font-medium text-foreground">{c.label}</p>
            <p className="text-[10px] text-muted-foreground">{c.date}</p>
          </div>
          <span className={`text-[10px] font-bold ${c.color}`}>{c.status}</span>
        </div>
      ))}
    </div>
  </div>
);

// Payroll Deductor
export const PayrollDeductor = ({ format = (v: number) => `K${v.toLocaleString()}` }: { format?: (v: number) => string }) => {
  const { maskTruckId } = useCompany();
  return (
  <div className="rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-md">
    <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
      <DollarSign size={14} className="text-primary" />
      <h4 className="font-display text-sm font-semibold text-foreground">Payroll Deductor</h4>
    </div>
    <div className="p-3 space-y-2">
      {[
        { driver: "K. Kimanta", truck: "AF-101", deduction: 1200, reason: "Brake damage — Feb trip", status: "Costed" },
        { driver: "J. Banda", truck: "AF-102", deduction: 800, reason: "Mirror replacement", status: "Costed" },
        { driver: "B. Mwanza", truck: "AF-106", deduction: 500, reason: "Tire damage", status: "Pending" },
        { driver: "E. Zimba", truck: "AF-114", deduction: 600, reason: "Turbo negligence", status: "Pending" },
        { driver: "M. Tembo", truck: "AF-103", deduction: 0, reason: "No damages", status: "Clear" },
      ].map((p, i) => (
        <div key={i} className="flex items-center justify-between rounded-xl bg-muted/50 p-3 border border-border transition hover:bg-muted">
          <div>
            <p className="text-sm font-medium text-foreground">{p.driver} <span className="font-mono text-[10px] text-primary">({maskTruckId(p.truck)})</span></p>
            <p className="text-[10px] text-muted-foreground">{p.reason}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm font-bold text-foreground">{format(p.deduction)}</p>
            <span className={`text-[9px] font-bold ${p.status === "Clear" ? "text-nexuz-green" : p.status === "Costed" ? "text-nexuz-amber" : "text-nexuz-red"}`}>{p.status}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
  );
};

// Chart of Accounts
const COA_DATA = [
  {
    category: "Assets",
    code: "1000",
    color: "text-nexuz-green",
    bg: "bg-nexuz-green/10 border-nexuz-green/20",
    accounts: [
      { code: "1010", name: "Cash at Bank", balance: 245000 },
      { code: "1020", name: "Petty Cash", balance: 8500 },
      { code: "1100", name: "Accounts Receivable", balance: 189000 },
      { code: "1200", name: "Fuel Inventory", balance: 34000 },
      { code: "1300", name: "Spare Parts Inventory", balance: 67500 },
      { code: "1500", name: "Fleet Vehicles (Net)", balance: 2150000 },
      { code: "1510", name: "Accum. Depreciation — Fleet", balance: -430000 },
      { code: "1600", name: "Office Equipment", balance: 18000 },
    ],
  },
  {
    category: "Liabilities",
    code: "2000",
    color: "text-nexuz-red",
    bg: "bg-nexuz-red/10 border-nexuz-red/20",
    accounts: [
      { code: "2010", name: "Accounts Payable", balance: 112000 },
      { code: "2020", name: "NAPSA Payable", balance: 14500 },
      { code: "2030", name: "NHIMA Payable", balance: 6200 },
      { code: "2040", name: "VAT Payable (ZRA)", balance: 28900 },
      { code: "2050", name: "PAYE Payable", balance: 19800 },
      { code: "2100", name: "Vehicle Loans", balance: 580000 },
    ],
  },
  {
    category: "Equity",
    code: "3000",
    color: "text-nexuz-purple",
    bg: "bg-nexuz-purple/10 border-nexuz-purple/20",
    accounts: [
      { code: "3010", name: "Owner's Capital", balance: 1200000 },
      { code: "3020", name: "Retained Earnings", balance: 320000 },
    ],
  },
  {
    category: "Revenue",
    code: "4000",
    color: "text-nexuz-cyan",
    bg: "bg-nexuz-cyan/10 border-nexuz-cyan/20",
    accounts: [
      { code: "4010", name: "Transport Revenue — Dry Cargo", balance: 980000 },
      { code: "4020", name: "Transport Revenue — Fuel Tanker", balance: 420000 },
      { code: "4030", name: "Transport Revenue — Acid Tanker", balance: 210000 },
      { code: "4040", name: "Backload Revenue", balance: 85000 },
    ],
  },
  {
    category: "Expenses",
    code: "5000",
    color: "text-nexuz-amber",
    bg: "bg-nexuz-amber/10 border-nexuz-amber/20",
    accounts: [
      { code: "5010", name: "Fuel & Lubricants", balance: 345000 },
      { code: "5020", name: "Driver Salaries", balance: 186000 },
      { code: "5030", name: "Vehicle Maintenance", balance: 92000 },
      { code: "5040", name: "Tyre Costs", balance: 64000 },
      { code: "5050", name: "Insurance Premiums", balance: 48000 },
      { code: "5060", name: "Border & Clearance Fees", balance: 27500 },
      { code: "5070", name: "Office & Admin", balance: 15000 },
      { code: "5080", name: "Depreciation Expense", balance: 86000 },
    ],
  },
];

export const ChartOfAccounts = ({ format = (v: number) => `K${Math.abs(v).toLocaleString()}` }: { format?: (v: number) => string }) => {
  const [expanded, setExpanded] = useState<string[]>(["Assets"]);

  const toggle = (cat: string) =>
    setExpanded((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]);

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <BookOpen size={14} className="text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Chart of Accounts</h4>
        </div>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
          {COA_DATA.reduce((s, c) => s + c.accounts.length, 0)} accounts
        </span>
      </div>
      <div className="max-h-[420px] overflow-y-auto scrollbar-hide">
        {COA_DATA.map((group) => {
          const isOpen = expanded.includes(group.category);
          const groupTotal = group.accounts.reduce((s, a) => s + a.balance, 0);
          return (
            <div key={group.category}>
              <button
                onClick={() => toggle(group.category)}
                className={`flex w-full items-center justify-between px-4 py-3 border-b border-border hover:bg-muted/30 transition`}
              >
                <div className="flex items-center gap-2.5">
                  {isOpen ? <ChevronDown size={14} className="text-muted-foreground" /> : <ChevronRight size={14} className="text-muted-foreground" />}
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-bold border ${group.bg} ${group.color}`}>
                    {group.code}
                  </span>
                  <span className="text-sm font-semibold text-foreground">{group.category}</span>
                </div>
                <span className={`font-mono text-sm font-bold ${groupTotal < 0 ? "text-nexuz-red" : group.color}`}>
                  {groupTotal < 0 ? "-" : ""}{format(groupTotal)}
                </span>
              </button>
              {isOpen && (
                <div className="bg-muted/20">
                  {group.accounts.map((acc) => (
                    <div
                      key={acc.code}
                      className="flex items-center justify-between border-b border-border/50 px-4 py-2 pl-10 hover:bg-muted/40 transition"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-muted-foreground w-8">{acc.code}</span>
                        <span className="text-xs text-foreground">{acc.name}</span>
                      </div>
                      <span className={`font-mono text-xs font-semibold ${acc.balance < 0 ? "text-nexuz-red" : "text-foreground"}`}>
                        {acc.balance < 0 ? "-" : ""}{format(acc.balance)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* Summary Footer */}
      <div className="border-t border-border px-4 py-3 bg-muted/30">
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Assets</p>
            <p className="font-mono text-sm font-bold text-nexuz-green">
              {format(COA_DATA.find(g => g.category === "Assets")!.accounts.reduce((s, a) => s + a.balance, 0))}
            </p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Liabilities</p>
            <p className="font-mono text-sm font-bold text-nexuz-red">
              {format(COA_DATA.find(g => g.category === "Liabilities")!.accounts.reduce((s, a) => s + a.balance, 0))}
            </p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Revenue</p>
            <p className="font-mono text-sm font-bold text-nexuz-cyan">
              {format(COA_DATA.find(g => g.category === "Revenue")!.accounts.reduce((s, a) => s + a.balance, 0))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
