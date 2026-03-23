import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Truck, MapPin, BarChart3, AlertTriangle, ArrowRight, Lock, CheckCircle, Activity, Wrench, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const tabs = [
  { id: "fleet", label: "Fleet Overview", icon: Truck },
  { id: "jobcards", label: "Job Cards & Hardlock", icon: Lock },
  { id: "workshop", label: "Virtual Workshop", icon: Wrench },
  { id: "analytics", label: "Trip Analytics", icon: BarChart3 },
];

const mockFleet = [
  { plate: "ABZ 1020 ZM", status: "Moving", route: "Lusaka → Ndola", progress: 72, color: "text-nexuz-green" },
  { plate: "ABZ 1035 ZM", status: "At Border", route: "Kasumbalesa", progress: 45, color: "text-nexuz-amber" },
  { plate: "ABZ 1042 ZM", status: "Loading", route: "Kitwe Depot", progress: 15, color: "text-primary" },
  { plate: "ABZ 1058 ZM", status: "Workshop", route: "Service Bay 2", progress: 0, color: "text-destructive" },
];

const mockAlerts = [
  { icon: AlertTriangle, text: "Fuel anomaly detected — ABZ 1020 ZM", time: "2 min ago", severity: "high" },
  { icon: Lock, text: "Hardlock: POD enforced — ABZ 1035 ZM", time: "12 min ago", severity: "info" },
  { icon: CheckCircle, text: "Trip completed — ABZ 1048 ZM", time: "28 min ago", severity: "success" },
];

const mockJobCards = [
  { id: "NXZ-260308-001", truck: "ABZ 1020 ZM", type: "Scheduled Service", status: "In Progress", priority: "high" },
  { id: "NXZ-260308-002", truck: "ABZ 1058 ZM", type: "Brake Replacement", status: "Pending Parts", priority: "critical" },
  { id: "NXZ-260307-003", truck: "ABZ 1042 ZM", type: "Oil Change", status: "Completed", priority: "low" },
];

const mockWorkshopData = {
  serviceHistory: [
    { date: "08 Mar 2026", type: "Full Service", cost: "$1,240", truck: "ABZ 1020 ZM" },
    { date: "01 Mar 2026", type: "Brake Pads", cost: "$380", truck: "ABZ 1035 ZM" },
    { date: "25 Feb 2026", type: "Tyre Rotation", cost: "$520", truck: "ABZ 1042 ZM" },
  ],
  profitLoss: { revenue: "$142,800", expenses: "$38,200", profit: "$104,600", margin: "73.2%" },
};

const mockAnalytics = [
  { route: "Lusaka → Ndola", trips: 48, revenue: "$34,200", avgTime: "6.2h" },
  { route: "Kasumbalesa → Lubumbashi", trips: 32, revenue: "$52,100", avgTime: "8.4h" },
  { route: "Kitwe → Dar es Salaam", trips: 18, revenue: "$41,800", avgTime: "14.1h" },
];

const FleetPanel = () => (
  <div className="grid lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-nexuz-dark-border">
    <div className="lg:col-span-3 p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-primary-foreground mb-3 flex items-center gap-2">
        <Lock size={13} className="text-primary" aria-hidden="true" />
        Fleet Overview — Hardlock Enforced
      </h3>
      <div className="space-y-2">
        <div className="grid grid-cols-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-3 pb-1">
          <span>Truck</span><span>Status</span><span>Route</span><span>Progress</span>
        </div>
        {mockFleet.map((t, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.08 }}
            className="grid grid-cols-4 items-center rounded-lg bg-nexuz-dark/50 px-3 py-2.5 text-sm hover:bg-nexuz-dark/80 transition">
            <span className="font-mono text-xs font-bold text-primary-foreground">{t.plate}</span>
            <span className={`text-xs font-semibold ${t.color}`}>{t.status}</span>
            <span className="text-xs text-muted-foreground truncate">{t.route}</span>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-nexuz-dark-border overflow-hidden" role="progressbar" aria-valuenow={t.progress} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${t.progress}%` }} />
              </div>
              <span className="text-[10px] text-muted-foreground w-7 text-right">{t.progress}%</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
    <div className="lg:col-span-2 p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-primary-foreground mb-3">AI Alerts</h3>
      <div className="space-y-2.5">
        {mockAlerts.map((a, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: 10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.1 }}
            className={`flex items-start gap-3 rounded-lg px-3 py-2.5 border ${a.severity === "high" ? "border-destructive/20 bg-destructive/5" : a.severity === "info" ? "border-primary/20 bg-primary/5" : "border-nexuz-green/20 bg-nexuz-green/5"}`}>
            <a.icon size={14} className={`mt-0.5 ${a.severity === "high" ? "text-destructive" : a.severity === "info" ? "text-primary" : "text-nexuz-green"}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-primary-foreground leading-snug">{a.text}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{a.time}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </div>
);

const JobCardsPanel = () => (
  <div className="p-4 sm:p-5">
    <h3 className="text-sm font-semibold text-primary-foreground mb-4 flex items-center gap-2">
      <Lock size={13} className="text-primary" aria-hidden="true" /> Active Job Cards — Hardlock Enforced
    </h3>
    <div className="space-y-2">
      <div className="grid grid-cols-5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-3 pb-1">
        <span>Job Card</span><span>Truck</span><span>Service Type</span><span>Status</span><span>Priority</span>
      </div>
      {mockJobCards.map((jc, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
          className="grid grid-cols-5 items-center rounded-lg bg-nexuz-dark/50 px-3 py-3 text-sm hover:bg-nexuz-dark/80 transition">
          <span className="font-mono text-xs font-bold text-primary">{jc.id}</span>
          <span className="font-mono text-xs text-primary-foreground">{jc.truck}</span>
          <span className="text-xs text-muted-foreground">{jc.type}</span>
          <span className={`text-xs font-semibold ${jc.status === "Completed" ? "text-nexuz-green" : jc.status === "In Progress" ? "text-primary" : "text-nexuz-amber"}`}>{jc.status}</span>
          <span className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${jc.priority === "critical" ? "bg-destructive/20 text-destructive" : jc.priority === "high" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-green/20 text-nexuz-green"}`}>{jc.priority}</span>
        </motion.div>
      ))}
    </div>
    <div className="mt-4 rounded-lg border border-nexuz-amber/20 bg-nexuz-amber/5 px-4 py-3">
      <p className="text-xs text-nexuz-amber font-semibold flex items-center gap-2">
        <Lock size={12} aria-hidden="true" /> Hardlock: Cannot create job card without valid Truck ID. Cannot invoice without POD upload.
      </p>
    </div>
  </div>
);

const WorkshopPanel = () => (
  <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-nexuz-dark-border">
    <div className="p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-primary-foreground mb-3 flex items-center gap-2">
        <Wrench size={13} className="text-nexuz-cyan" aria-hidden="true" /> Service History
      </h3>
      <div className="space-y-2">
        {mockWorkshopData.serviceHistory.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="flex items-center justify-between rounded-lg bg-nexuz-dark/50 px-3 py-2.5 hover:bg-nexuz-dark/80 transition">
            <div>
              <p className="text-xs font-semibold text-primary-foreground">{s.type}</p>
              <p className="text-[10px] text-muted-foreground">{s.truck} · {s.date}</p>
            </div>
            <span className="font-mono text-xs font-bold text-primary">{s.cost}</span>
          </motion.div>
        ))}
      </div>
    </div>
    <div className="p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-primary-foreground mb-3 flex items-center gap-2">
        <BarChart3 size={13} className="text-nexuz-green" aria-hidden="true" /> Workshop P/L Summary
      </h3>
      <div className="space-y-3">
        {[
          { label: "Revenue (MTD)", value: mockWorkshopData.profitLoss.revenue, color: "text-nexuz-green" },
          { label: "Expenses (MTD)", value: mockWorkshopData.profitLoss.expenses, color: "text-destructive" },
          { label: "Net Profit", value: mockWorkshopData.profitLoss.profit, color: "text-primary" },
          { label: "Margin", value: mockWorkshopData.profitLoss.margin, color: "text-nexuz-amber" },
        ].map((item, i) => (
          <div key={i} className="flex items-center justify-between rounded-lg bg-nexuz-dark/50 px-3 py-2.5">
            <span className="text-xs text-muted-foreground">{item.label}</span>
            <span className={`font-mono text-sm font-bold ${item.color}`}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AnalyticsPanel = () => (
  <div className="p-4 sm:p-5">
    <h3 className="text-sm font-semibold text-primary-foreground mb-4 flex items-center gap-2">
      <BarChart3 size={13} className="text-nexuz-amber" aria-hidden="true" /> Route Performance Analytics
    </h3>
    <div className="space-y-2">
      <div className="grid grid-cols-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-3 pb-1">
        <span>Route</span><span>Trips</span><span>Revenue</span><span>Avg Time</span>
      </div>
      {mockAnalytics.map((r, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
          className="grid grid-cols-4 items-center rounded-lg bg-nexuz-dark/50 px-3 py-3 text-sm hover:bg-nexuz-dark/80 transition">
          <span className="text-xs font-semibold text-primary-foreground truncate">{r.route}</span>
          <span className="font-mono text-xs text-primary">{r.trips}</span>
          <span className="font-mono text-xs font-bold text-nexuz-green">{r.revenue}</span>
          <span className="text-xs text-muted-foreground">{r.avgTime}</span>
        </motion.div>
      ))}
    </div>
    <div className="mt-4 grid grid-cols-3 gap-3">
      {[
        { label: "Total Revenue", value: "$128,100", color: "text-nexuz-green" },
        { label: "Total Trips", value: "98", color: "text-primary" },
        { label: "Avg Efficiency", value: "91.3%", color: "text-nexuz-amber" },
      ].map((s, i) => (
        <div key={i} className="rounded-lg border border-nexuz-dark-border bg-nexuz-dark-card/40 px-3 py-3 text-center">
          <p className={`font-display text-lg font-bold ${s.color}`}>{s.value}</p>
          <p className="text-[10px] text-muted-foreground">{s.label}</p>
        </div>
      ))}
    </div>
  </div>
);

const panels: Record<string, React.FC> = {
  fleet: FleetPanel,
  jobcards: JobCardsPanel,
  workshop: WorkshopPanel,
  analytics: AnalyticsPanel,
};

const DashboardPreview = () => {
  const [activeTab, setActiveTab] = useState("fleet");
  const ActivePanel = panels[activeTab];
  const activeIdx = tabs.findIndex(t => t.id === activeTab);

  const navigate = (dir: -1 | 1) => {
    const nextIdx = (activeIdx + dir + tabs.length) % tabs.length;
    setActiveTab(tabs[nextIdx].id);
  };

  return (
    <section className="border-t border-nexuz-dark-border bg-nexuz-dark py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-10 sm:mb-14 text-center">
          <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">Your Command Center</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground lg:text-5xl">
            See <span className="nexuz-gradient-text">everything</span> at a glance
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
            Fleet overview, trip analytics, staff activity, and AI alerts — all in one powerful dashboard.
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <div className="mb-5 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="rounded-lg p-2 text-muted-foreground hover:bg-nexuz-dark-card hover:text-primary-foreground transition lg:hidden" aria-label="Previous tab">
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide mx-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${activeTab === tab.id ? "bg-primary/10 text-primary border border-primary/30" : "text-muted-foreground hover:text-primary-foreground hover:bg-nexuz-dark-card border border-transparent"}`}
                aria-selected={activeTab === tab.id}
                role="tab"
              >
                <tab.icon size={14} aria-hidden="true" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
          <button onClick={() => navigate(1)} className="rounded-lg p-2 text-muted-foreground hover:bg-nexuz-dark-card hover:text-primary-foreground transition lg:hidden" aria-label="Next tab">
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Dashboard Panel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-nexuz-dark-border bg-nexuz-dark-card/50 backdrop-blur-sm overflow-hidden shadow-2xl shadow-primary/5"
        >
          {/* Top Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-nexuz-dark-border">
            {[
              { icon: Truck, label: "Active Trucks", value: "24", color: "text-primary" },
              { icon: MapPin, label: "In Transit", value: "18", color: "text-nexuz-green" },
              { icon: Activity, label: "Trips Today", value: "12", color: "text-nexuz-cyan" },
              { icon: BarChart3, label: "Revenue (MTD)", value: "$142K", color: "text-nexuz-amber" },
            ].map((m, i) => (
              <div key={i} className="flex items-center gap-3 px-4 sm:px-5 py-4 border-r border-nexuz-dark-border last:border-r-0">
                <m.icon size={18} className={m.color} aria-hidden="true" />
                <div>
                  <p className="font-display text-lg font-bold text-primary-foreground">{m.value}</p>
                  <p className="text-[10px] text-muted-foreground">{m.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Active Panel with Animation */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <ActivePanel />
            </motion.div>
          </AnimatePresence>

          {/* Caption */}
          <div className="border-t border-nexuz-dark-border px-4 sm:px-5 py-3 bg-nexuz-dark/30">
            <p className="text-[10px] text-muted-foreground text-center">
              {activeTab === "fleet" && "Live fleet tracking with real-time status, route progress, and AI-powered alerts."}
              {activeTab === "jobcards" && "Digital job cards enforced by Hardlock — no service without Truck ID, no invoice without POD."}
              {activeTab === "workshop" && "Complete service history, repair tracking, and per-truck P/L analysis in the Virtual Workshop."}
              {activeTab === "analytics" && "Route performance analytics with revenue tracking, trip counts, and efficiency metrics."}
            </p>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-8 text-center">
          <Link
            to="/onboarding"
            className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-6 py-3 text-sm font-bold text-primary transition hover:bg-primary/20 hover:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            See Hardlock in Action <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default DashboardPreview;