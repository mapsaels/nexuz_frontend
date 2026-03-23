import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { useFleetData } from "@/hooks/useFleetData";
import { useAuth } from "@/contexts/AuthContext";
import { Radio } from "lucide-react";
import DailyAIReport from "@/components/dashboard/DailyAIReport";
import WelcomeEmptyState from "@/components/dashboard/WelcomeEmptyState";
import ProductTour from "@/components/dashboard/ProductTour";
import { ChartOfAccounts } from "@/components/dashboard/AccountantWidgets";
import FleetStatusCards from "@/components/dashboard/FleetStatusCards";
import AIInsightsPanel from "@/components/dashboard/AIInsightsPanel";
import LiveFleetMap from "@/components/dashboard/LiveFleetMap";
import TripHistoryChart from "@/components/dashboard/TripHistoryChart";
import DirectorWidgets from "@/components/dashboard/DirectorWidgets";
import FinanceSection from "@/components/dashboard/FinanceSection";
import WorkshopActivitySection from "@/components/dashboard/WorkshopActivitySection";

// Fleet status categorization
const categorizeFleet = (fleet: any[]) => {
  const onTrack = fleet.filter(t =>
    ["Dispatched", "In-Country Transit", "Loading in Progress", "Moving to Loading Site",
     "Border Cleared", "Returning / Empty Leg", "Offloading in Progress", "Arrival at Offloading",
     "Driver Assigned", "Truck Assigned", "Order Received"].includes(t.status)
  );
  const needsAttention = fleet.filter(t =>
    ["Pre-Dispatch Gate", "Border Arrival", "Clearing Agent Engaged", "POD Uploaded",
     "Invoicing Gate", "Trip Reconciliation", "LO Created"].includes(t.status)
  );
  const actionRequired = fleet.filter(t =>
    ["Maintenance Reset", "Waiting for Order", "Offloading Complete"].includes(t.status) ||
    t.compliance.some((c: any) => c.status === "Expired") ||
    t.openPOs > 0
  );
  return { onTrack, needsAttention, actionRequired };
};

// AI Insights generation
const generateInsights = () => [
  { id: 1, type: "deviation" as const, title: "Route Deviation Detected", description: "AF-110 deviated 12km from optimal route on Lusaka → Livingstone corridor. Historical comparison shows 8% longer transit time vs. fleet average.", severity: "warning" as const, truck: "AF-110", metric: "12km deviation", timestamp: "14 min ago" },
  { id: 2, type: "stop" as const, title: "Extended Stop Detected", description: "AF-102 has been stationary at Nakonde Border for 6h 42m. Average border dwell time for this crossing: 4h 15m. Pattern suggests potential clearing delay.", severity: "alert" as const, truck: "AF-102", metric: "6h 42m idle", timestamp: "28 min ago" },
  { id: 3, type: "efficiency" as const, title: "Fuel Efficiency Anomaly", description: "AF-119 showing 18% higher fuel consumption than Iveco Trakker fleet average over last 3 trips. Recommended: Schedule injector inspection.", severity: "info" as const, truck: "AF-119", metric: "18% above avg", timestamp: "1h ago" },
  { id: 4, type: "compliance" as const, title: "Compliance Expiry Warning", description: "AF-104 Fitness certificate expired. Vehicle is currently frozen — cannot be assigned to any load until renewed. Road Tax expiring in 16 days.", severity: "critical" as const, truck: "AF-104", metric: "EXPIRED", timestamp: "2h ago" },
  { id: 5, type: "financial" as const, title: "Invoice Recovery Opportunity", description: "3 invoices totaling $8,360 are outstanding with PODs already uploaded. Immediate follow-up could recover cash within 7 days.", severity: "info" as const, truck: "Multiple", metric: "$8,360 recoverable", timestamp: "3h ago" },
];

const Dashboard = () => {
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { config, maskTruckId, maskText } = useCompany();
  const { user } = useAuth();
  const { fleet, metrics } = useFleetData();

  // Demo tour state
  const isDemoSession = !user && localStorage.getItem("nexuz-demo") === "true";
  const [showTour, setShowTour] = useState(() => {
    if (!isDemoSession) return false;
    return !sessionStorage.getItem("nexuz-tour-completed");
  });

  const isEmptyWorkspace = user && fleet.length === 0;

  const { onTrack, needsAttention, actionRequired } = categorizeFleet(fleet);
  const insights = generateInsights();

  const revenueData = [
    { month: "Sep", revenue: 52000, expenses: 34000 },
    { month: "Oct", revenue: 58000, expenses: 36000 },
    { month: "Nov", revenue: 62000, expenses: 38000 },
    { month: "Dec", revenue: 68000, expenses: 42000 },
    { month: "Jan", revenue: 71000, expenses: 40000 },
    { month: "Feb", revenue: Math.round(metrics.grossRevenue / 6), expenses: Math.round(metrics.totalExpenses / 6) },
  ];

  const complianceIssues = fleet.filter(t => t.compliance.some((c: any) => c.status !== "Valid"));

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      {isEmptyWorkspace ? (
        <WelcomeEmptyState />
      ) : (
        <>
      {/* Welcome */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Welcome Back, {config.userName || "John"}!
          </h1>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="rounded-lg bg-gradient-to-r from-primary/20 to-accent/10 px-2.5 py-0.5 text-xs font-bold text-primary border border-primary/20">{role}</span>
            <span className="text-sm text-muted-foreground">{new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
            <span className="hidden md:inline rounded-lg bg-muted px-2 py-0.5 text-xs font-mono font-medium text-muted-foreground">
              {currency === "USD" ? "US Dollars ($)" : "Kwacha (K)"}
            </span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 rounded-lg border border-nexuz-green/20 bg-nexuz-green/5 px-2.5 py-1">
            <Radio size={10} className="text-nexuz-green status-pulse" />
            <span className="text-[10px] font-semibold text-nexuz-green">CORE TRACK LIVE</span>
          </div>
        </div>
      </div>

      {/* Fleet Status Cards */}
      <FleetStatusCards onTrack={onTrack} needsAttention={needsAttention} actionRequired={actionRequired} maskTruckId={maskTruckId} />

      {/* AI Insights + Live Fleet Map (Director/Transport Manager only) */}
      {(role === "Director" || role === "Transport Manager") && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5 mb-5">
          <AIInsightsPanel insights={insights} maskTruckId={maskTruckId} maskText={maskText} />
          <LiveFleetMap fleet={fleet} maskTruckId={maskTruckId} />
        </div>
      )}

      {/* Trip History + Metrics */}
      <TripHistoryChart metrics={metrics} format={format} role={role} />

      {/* Director: Revenue + Compliance + Tasks */}
      {role === "Director" && (
        <DirectorWidgets revenueData={revenueData} complianceIssues={complianceIssues} format={format} maskTruckId={maskTruckId} />
      )}

      {/* Chart of Accounts (Accountant + Director) */}
      {(role === "Accountant" || role === "Director") && (
        <div className="mb-5">
          <ChartOfAccounts format={format} />
        </div>
      )}

      {/* Daily Expenses + Finance Pulse (Director + Accountant) */}
      {(role === "Director" || role === "Accountant") && (
        <FinanceSection format={format} />
      )}

      {/* Workshop + Staff Activity */}
      {(role === "Director" || role === "Workshop Staff" || role === "Transport Manager") && (
        <WorkshopActivitySection fleet={fleet} maskTruckId={maskTruckId} />
      )}

      {/* End-of-Day Report (Director) */}
      {role === "Director" && <DailyAIReport />}

      <NexyAI role={role} />
      </>
      )}

      {/* Product Tour - demo mode only */}
      {showTour && (
        <ProductTour onComplete={() => {
          setShowTour(false);
          sessionStorage.setItem("nexuz-tour-completed", "true");
        }} />
      )}
    </DashboardLayout>
  );
};

export default Dashboard;
