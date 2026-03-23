// ─── Mock data for Admin Dashboard ───

export const platformKPIs = {
  totalCompanies: 147,
  activeTrucks: 3_842,
  activeTrips: 312,
  mrr: 68_450,
  newCompaniesThisMonth: 12,
  totalDrivers: 5_218,
};

export const activityFeed = [
  { id: 1, type: "company", message: "Zambia Freight Ltd registered", time: "2 min ago", icon: "🏢" },
  { id: 2, type: "fleet", message: "TransAfrica added 8 trucks", time: "15 min ago", icon: "🚛" },
  { id: 3, type: "billing", message: "CopperBelt Logistics upgraded to Tier 3", time: "1 hr ago", icon: "💳" },
  { id: 4, type: "tracking", message: "Malawi Express upgraded tracking tier", time: "1.5 hr ago", icon: "📡" },
  { id: 5, type: "document", message: "NorthBound uploaded COF certificates", time: "2 hr ago", icon: "📄" },
  { id: 6, type: "company", message: "Malawi Express registered", time: "3 hr ago", icon: "🏢" },
  { id: 7, type: "billing", message: "SouthFreight payment retry failed", time: "4 hr ago", icon: "⚠️" },
  { id: 8, type: "fleet", message: "SafeHaul removed 2 decommissioned trucks", time: "5 hr ago", icon: "🔧" },
];

export const systemAlerts = [
  { id: 1, severity: "high", message: "3 failed payments pending retry", time: "10 min ago" },
  { id: 2, severity: "medium", message: "Tracking API latency > 2s", time: "25 min ago" },
  { id: 3, severity: "low", message: "2 companies approaching fleet limit", time: "1 hr ago" },
  { id: 4, severity: "high", message: "SouthFreight account suspended — overdue", time: "3 hr ago" },
];

export type ClientCompany = {
  id: string;
  name: string;
  country: string;
  fleetSize: number;
  activeUsers: number;
  plan: string;
  trackingTier: string;
  status: "active" | "suspended" | "trial";
  dateJoined: string;
  trips: number;
  drivers: number;
  billingStatus: string;
  trackingDevices: number;
  trackingStatus: "active" | "inactive" | "pending";
};

export const clientCompanies: ClientCompany[] = [
  { id: "c1", name: "Zambia Freight Ltd", country: "Zambia", fleetSize: 45, activeUsers: 12, plan: "Tier 3", trackingTier: "Tier 3", status: "active", dateJoined: "2025-03-15", trips: 1240, drivers: 52, billingStatus: "Current", trackingDevices: 42, trackingStatus: "active" },
  { id: "c2", name: "TransAfrica Logistics", country: "Tanzania", fleetSize: 120, activeUsers: 28, plan: "Tier 4", trackingTier: "Tier 4", status: "active", dateJoined: "2024-11-02", trips: 4520, drivers: 145, billingStatus: "Current", trackingDevices: 118, trackingStatus: "active" },
  { id: "c3", name: "CopperBelt Transport", country: "DRC", fleetSize: 32, activeUsers: 8, plan: "Tier 3", trackingTier: "Tier 2", status: "active", dateJoined: "2025-01-20", trips: 890, drivers: 38, billingStatus: "Current", trackingDevices: 28, trackingStatus: "active" },
  { id: "c4", name: "Malawi Express", country: "Malawi", fleetSize: 15, activeUsers: 4, plan: "Tier 1", trackingTier: "Tier 1", status: "trial", dateJoined: "2026-02-28", trips: 45, drivers: 18, billingStatus: "Trial", trackingDevices: 12, trackingStatus: "pending" },
  { id: "c5", name: "SafeHaul Mozambique", country: "Mozambique", fleetSize: 67, activeUsers: 15, plan: "Tier 3", trackingTier: "Tier 3", status: "active", dateJoined: "2024-08-10", trips: 2100, drivers: 78, billingStatus: "Current", trackingDevices: 65, trackingStatus: "active" },
  { id: "c6", name: "NorthBound Carriers", country: "Zimbabwe", fleetSize: 25, activeUsers: 6, plan: "Tier 2", trackingTier: "Tier 2", status: "active", dateJoined: "2025-06-05", trips: 620, drivers: 30, billingStatus: "Overdue", trackingDevices: 22, trackingStatus: "active" },
  { id: "c7", name: "SouthFreight", country: "South Africa", fleetSize: 88, activeUsers: 20, plan: "Tier 4", trackingTier: "Tier 4", status: "suspended", dateJoined: "2024-05-18", trips: 3400, drivers: 95, billingStatus: "Suspended", trackingDevices: 0, trackingStatus: "inactive" },
  { id: "c8", name: "Botswana Bulk", country: "Botswana", fleetSize: 18, activeUsers: 5, plan: "Tier 2", trackingTier: "Tier 1", status: "active", dateJoined: "2025-09-12", trips: 310, drivers: 22, billingStatus: "Current", trackingDevices: 15, trackingStatus: "active" },
  { id: "c9", name: "Namibia Cargo Co", country: "Namibia", fleetSize: 22, activeUsers: 7, plan: "Tier 2", trackingTier: "Tier 2", status: "active", dateJoined: "2025-07-01", trips: 480, drivers: 26, billingStatus: "Current", trackingDevices: 20, trackingStatus: "active" },
  { id: "c10", name: "Angola Freight Services", country: "Angola", fleetSize: 10, activeUsers: 3, plan: "Tier 1", trackingTier: "Tier 1", status: "trial", dateJoined: "2026-03-01", trips: 12, drivers: 12, billingStatus: "Trial", trackingDevices: 8, trackingStatus: "pending" },
];

export const subscriptionStats = {
  mrr: 68_450,
  totalSubscriptions: 147,
  failedPayments: 3,
  pendingInvoices: 8,
};

export const pricingTiers = [
  { tier: "Tier 1", range: "1–15 trucks", price: "$17/truck", companies: 34 },
  { tier: "Tier 2", range: "16–30 trucks", price: "$15/truck", companies: 48 },
  { tier: "Tier 3", range: "31–75 trucks", price: "$13/truck", companies: 42 },
  { tier: "Tier 4", range: "76+ trucks", price: "Contact Sales", companies: 23 },
];

export const trackingTiers = [
  { tier: "Tier 1", range: "1–15 trucks", price: "$5/truck/mo", companies: 34 },
  { tier: "Tier 2", range: "16–30 trucks", price: "$4/truck/mo", companies: 48 },
  { tier: "Tier 3", range: "31–75 trucks", price: "$3/truck/mo", companies: 42 },
  { tier: "Tier 4", range: "76+ trucks", price: "Contact Sales", companies: 23 },
];

export const fleetByCountry = [
  { country: "Zambia", trucks: 680 },
  { country: "Tanzania", trucks: 520 },
  { country: "South Africa", trucks: 890 },
  { country: "DRC", trucks: 340 },
  { country: "Mozambique", trucks: 420 },
  { country: "Zimbabwe", trucks: 290 },
  { country: "Malawi", trucks: 180 },
  { country: "Botswana", trucks: 150 },
  { country: "Namibia", trucks: 210 },
  { country: "Angola", trucks: 162 },
];

export const fleetGrowth = [
  { month: "Sep", trucks: 2800 },
  { month: "Oct", trucks: 3050 },
  { month: "Nov", trucks: 3200 },
  { month: "Dec", trucks: 3380 },
  { month: "Jan", trucks: 3520 },
  { month: "Feb", trucks: 3680 },
  { month: "Mar", trucks: 3842 },
];

export const mrrGrowth = [
  { month: "Sep", revenue: 42000 },
  { month: "Oct", revenue: 47500 },
  { month: "Nov", revenue: 51200 },
  { month: "Dec", revenue: 55800 },
  { month: "Jan", revenue: 59400 },
  { month: "Feb", revenue: 64200 },
  { month: "Mar", revenue: 68450 },
];

export const integrations = [
  { name: "Google Maps API", category: "Maps", status: "connected", usage: "12,400 calls/day" },
  { name: "Stripe", category: "Payments", status: "connected", usage: "$68,450 processed" },
  { name: "PayPal", category: "Payments", status: "disconnected", usage: "—" },
  { name: "Flespi Tracking", category: "Tracking", status: "connected", usage: "3,842 devices" },
  { name: "Twilio SMS", category: "Communication", status: "connected", usage: "2,100 msgs/day" },
  { name: "SendGrid Email", category: "Communication", status: "connected", usage: "850 emails/day" },
  { name: "WhatsApp Business", category: "Communication", status: "pending", usage: "—" },
];

export const sadcCountries = [
  "Angola", "Botswana", "Comoros", "DRC", "Eswatini", "Lesotho", "Madagascar",
  "Malawi", "Mauritius", "Mozambique", "Namibia", "Seychelles", "South Africa",
  "Tanzania", "Zambia", "Zimbabwe",
];

export const aiFeatures = [
  { name: "Predictive Maintenance", status: true, alerts: 23, description: "Predict vehicle breakdowns before they happen", accuracy: 94.2, predictions: 1240 },
  { name: "Driver Risk Scoring", status: true, alerts: 8, description: "Score drivers based on driving behavior and incident history", accuracy: 89.7, predictions: 5218 },
  { name: "Fuel Anomaly Detection", status: true, alerts: 15, description: "Detect unusual fuel consumption patterns", accuracy: 91.3, predictions: 3420 },
  { name: "Trip Cost Optimization", status: false, alerts: 0, description: "AI-powered trip cost optimization recommendations", accuracy: 0, predictions: 0 },
  { name: "Route Optimization", status: true, alerts: 5, description: "Suggest optimal routes based on conditions and cost", accuracy: 87.5, predictions: 2890 },
  { name: "Load Matching", status: false, alerts: 0, description: "Match available trucks with cargo requests", accuracy: 0, predictions: 0 },
];

export const errorLogs = [
  { id: 1, level: "error", message: "Payment gateway timeout — Stripe webhook failed", timestamp: "2026-03-08 14:23:01", source: "billing-service" },
  { id: 2, level: "warning", message: "Tracking API response > 2000ms", timestamp: "2026-03-08 14:10:45", source: "tracking-service" },
  { id: 3, level: "error", message: "Database connection pool exhausted", timestamp: "2026-03-08 13:55:12", source: "db-service" },
  { id: 4, level: "info", message: "Scheduled backup completed successfully", timestamp: "2026-03-08 13:00:00", source: "system" },
  { id: 5, level: "warning", message: "Rate limit approaching for Maps API", timestamp: "2026-03-08 12:30:22", source: "maps-service" },
  { id: 6, level: "error", message: "Failed to send notification — Twilio error 429", timestamp: "2026-03-08 11:45:33", source: "notification-service" },
];

export const loginHistory = [
  { user: "admin@nexuz.ai", ip: "41.72.105.23", location: "Lusaka, Zambia", time: "2026-03-08 14:20", status: "success" },
  { user: "john@zambiafreight.com", ip: "41.72.108.44", location: "Lusaka, Zambia", time: "2026-03-08 14:15", status: "success" },
  { user: "ops@transafrica.co.tz", ip: "196.41.23.88", location: "Dar es Salaam, Tanzania", time: "2026-03-08 14:10", status: "success" },
  { user: "admin@southfreight.co.za", ip: "197.234.12.55", location: "Johannesburg, SA", time: "2026-03-08 13:50", status: "failed" },
  { user: "fleet@copperbelt.cd", ip: "154.72.34.19", location: "Lubumbashi, DRC", time: "2026-03-08 13:40", status: "success" },
];

export const trackingStats = {
  totalDevices: 3_842,
  activeDevices: 3_412,
  offlineDevices: 430,
  trackingRevenue: 15_680,
};

export const performanceMetrics = {
  uptime: 99.97,
  avgApiResponse: "142ms",
  dbConnections: 84,
  storageUsed: "2.4 TB",
};
