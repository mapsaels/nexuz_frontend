import { useState } from "react";
import { Send, Bot, X, Minimize2, Maximize2, Sparkles } from "lucide-react";
import type { UserRole } from "./DashboardLayout";
import { fleet, metrics, invoices, drivers, partsCatalog } from "@/data/fleetData";
import { useCompany } from "@/contexts/CompanyContext";

const roleHints: Record<UserRole, string[]> = {
  Director: ["What's our total profit this month?", "Fleet efficiency report", "Which trucks are most profitable?"],
  "Transport Manager": ["Which trucks are due for dispatch?", "Compliance status overview", "Border dwell times"],
  Accountant: ["Outstanding invoices breakdown", "Generate tax summary", "Which loads are missing PODs?"],
  "Workshop Staff": ["Open job cards summary", "Parts inventory for Iveco", "Labor costs this week"],
};

const generateResponse = (query: string, role: UserRole): string => {
  const q = query.toLowerCase();
  
  if (q.includes("profit") || q.includes("revenue")) {
    return `📊 **30-Day Financial Summary**\n\nGross Revenue: $${metrics.grossRevenue.toLocaleString()}\nTotal Expenses: $${metrics.totalExpenses.toLocaleString()}\nNet Profit: $${metrics.netProfit.toLocaleString()}\n\nTop earners: AF-111 ($91K rev), AF-105 ($82K rev), AF-109 ($75K rev).\nUnderperformer: AF-104 ($-4K P/L) — engine overhaul expenses.`;
  }
   if (q.includes("fleet") || q.includes("status") || q.includes("truck")) {
    const active = fleet.filter(t => ["Dispatched", "In-Country Transit", "Border Arrival", "Clearing Agent Engaged", "Border Cleared"].includes(t.status)).length;
    const garage = fleet.filter(t => ["Maintenance Reset", "Waiting for Order", "Order Received"].includes(t.status)).length;
    return `🚛 **Fleet Status (20 Trucks)**\n\n• Active/In Transit: ${active}\n• At Facility: ${fleet.filter(t => ["Loading in Progress", "Offloading Complete", "Arrival at Offloading"].includes(t.status)).length}\n• Garage/Idle: ${garage}\n• Gate Pending: ${fleet.filter(t => t.status === "Pre-Dispatch Gate").length}\n\nEfficiency: ${metrics.commandEfficiency}%\nAvg fuel level: ${Math.round(fleet.reduce((s, t) => s + t.fuel, 0) / 20)}%`;
  }
  if (q.includes("invoice") || q.includes("outstanding")) {
    return `💰 **Invoice Summary**\n\nTotal Outstanding: $${metrics.outstandingInvoices.toLocaleString()}\nLocked (No POD): $${invoices.filter(i => i.status === "Locked").reduce((s, i) => s + i.balance, 0).toLocaleString()}\nPaid This Month: $${invoices.filter(i => i.status === "Paid").reduce((s, i) => s + i.amount, 0).toLocaleString()}\n\n${invoices.filter(i => i.status === "Locked").map(i => `⚠️ ${i.id} — ${i.client}: $${i.balance.toLocaleString()} LOCKED`).join("\n")}`;
  }
  if (q.includes("pod") || q.includes("missing")) {
    const noPod = invoices.filter(i => !i.podUploaded);
    return `📋 **POD Status**\n\n${noPod.length} loads missing PODs:\n${noPod.map(i => `• ${i.id} — ${i.client} (${i.truck}): Balance $${i.balance.toLocaleString()} LOCKED`).join("\n")}\n\nBalance release requires: POD upload + all Job Cards costed.`;
  }
  if (q.includes("tax") || q.includes("napsa") || q.includes("statutory")) {
    return `📝 **Statutory Compliance**\n\n• NAPSA Returns: Current (Filed Feb 15)\n• NHIMA Returns: Due Mar 10 (15 days)\n• Tax Filing Q4 2025: Filed Jan 15\n• Estimated Q1 2026 liability: K89,500\n\nAll ${drivers.filter(d => d.fullName !== "Unassigned").length} drivers have active NAPSA contributions.`;
  }
  if (q.includes("driver") || q.includes("available")) {
    const available = drivers.filter(d => d.status === "Available");
    return `👤 **Driver Availability**\n\n${available.length} drivers available:\n${available.map(d => `• ${d.fullName} (${d.truck}) — Rating: ${d.rating}`).join("\n")}\n\nOn Route: ${drivers.filter(d => d.status === "On Route").length}\nAt Border: ${drivers.filter(d => d.status === "At Border").length}`;
  }
  if (q.includes("parts") || q.includes("inventory") || q.includes("iveco") || q.includes("volvo") || q.includes("scania")) {
    const make = q.includes("iveco") ? "Iveco" : q.includes("volvo") ? "Volvo" : q.includes("scania") ? "Scania" : q.includes("mercedes") ? "Mercedes" : null;
    const parts = make ? partsCatalog.filter(p => p.compatibleMakes.includes(make)) : partsCatalog;
    const lowStock = parts.filter(p => p.stock <= 3);
    return `🔧 **Parts Inventory${make ? ` — ${make}` : ""}**\n\n${parts.length} parts${make ? ` compatible with ${make}` : ""}\nLow stock alerts: ${lowStock.length}\n${lowStock.map(p => `⚠️ ${p.name}: ${p.stock} remaining (K${p.price.toLocaleString()})`).join("\n")}\n\nTotal inventory value: K${parts.reduce((s, p) => s + p.price * p.stock, 0).toLocaleString()}`;
  }
  if (q.includes("job") || q.includes("card") || q.includes("workshop")) {
    return `🔧 **Workshop Summary**\n\n• Active Job Cards: 3 (AF-104, AF-102, AF-114)\n• Completed: 1 (AF-107 turbo service)\n• Pending Parts: 1 (AF-112 alternator)\n\nInternal staff: 3 active, 1 available\nFreelancers engaged: 2\n\nHighest cost: AF-104 engine overhaul — $12,500`;
  }
  if (q.includes("labor") || q.includes("cost")) {
    return `👷 **Labor Costs (This Week)**\n\nInternal Staff: K22,500\nFreelancer Costs: K8,200\n\nBreakdown:\n• B. Mwanza — 40hrs (AF-104 overhaul)\n• S. Phiri — 24hrs (AF-102 brakes)\n• C. Tembo (Freelancer) — 16hrs (AF-107 turbo)\n• D. Zimba (Freelancer) — 12hrs (AF-114)`;
  }
  if (q.includes("dispatch") || q.includes("load")) {
    const dispatchable = fleet.filter(t => ["Loading in Progress", "Pre-Dispatch Gate", "Waiting for Order"].includes(t.status));
    return `📦 **Dispatch Queue**\n\n${dispatchable.length} trucks ready/pending:\n${dispatchable.map(t => `• ${t.id} (${t.make} ${t.model}) — ${t.status}${t.status === "Pre-Dispatch Gate" ? " 🔒" : ""}`).join("\n")}\n\nPre-Dispatch Gate requires: Fuel + Tolls + Dual Signatures.`;
  }

  return `I've analyzed your query across the ${role} dataset. Based on current operations:\n\n• ${metrics.activeTrucks} trucks active\n• ${metrics.tripsCompleted} trips completed\n• Command Efficiency: ${metrics.commandEfficiency}%\n\nWould you like me to drill into a specific area? I can provide detailed breakdowns on finances, fleet, workshop, or compliance.`;
};

const NexyAI = ({ role }: { role: UserRole }) => {
  const { config } = useCompany();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    { role: "ai", text: `Hi, ${config.userName || "John"}! I am Nexy. I have analyzed ${config.companyName || "your company"}'s fleet for you. As **${role}**, I have access to ${role === "Director" ? "all company data" : role === "Transport Manager" ? "fleet, logistics & compliance data" : role === "Accountant" ? "financial & payroll data" : "maintenance & workshop data"}. What would you like to know?` },
  ]);
  const [input, setInput] = useState("");
  const [queryCount] = useState(28); // remaining

  const send = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setTimeout(() => {
      setMessages(prev => [...prev, { role: "ai", text: generateResponse(userMsg, role) }]);
    }, 600);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg transition hover:brightness-110 hover:scale-105 animate-pulse-glow"
      >
        <Sparkles size={20} className="text-primary-foreground" />
      </button>
    );
  }

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex flex-col rounded-xl border border-border bg-card shadow-2xl transition-all ${minimized ? "h-12 w-72" : "h-[480px] w-[380px]"}`}>
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
            <Sparkles size={13} className="text-primary-foreground" />
          </div>
          <div>
            <span className="font-display text-xs font-bold text-foreground">Nexy AI</span>
            <span className="ml-1.5 rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary">{role}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-muted-foreground mr-1">{queryCount}/35</span>
          <button onClick={() => setMinimized(!minimized)} className="rounded p-1 text-muted-foreground hover:bg-muted transition">
            {minimized ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
          </button>
          <button onClick={() => setOpen(false)} className="rounded p-1 text-muted-foreground hover:bg-muted transition">
            <X size={12} />
          </button>
        </div>
      </div>
      {!minimized && (
        <>
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 scrollbar-hide">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[88%] rounded-lg px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-border p-2.5">
            <div className="mb-2 flex flex-wrap gap-1">
              {roleHints[role].slice(0, 2).map((h, i) => (
                <button key={i} onClick={() => setInput(h)} className="rounded-full border border-border px-2 py-0.5 text-[9px] text-muted-foreground transition hover:bg-muted hover:text-foreground">
                  {h}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && send()}
                placeholder="Ask Nexy anything..."
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button onClick={send} className="rounded-lg bg-primary p-2 text-primary-foreground transition hover:brightness-110">
                <Send size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NexyAI;
