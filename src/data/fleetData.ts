// ============================================================
// NEXUZ AI — TIER 3 LIVE DEMO DATA ENGINE
// 20 Trucks · 21-Step Status Loop · 30-Day Financials
// ============================================================

export const STATUS_LOOP = [
  "Waiting for Order",
  "Order Received",
  "LO Created",
  "Truck Assigned",
  "Driver Assigned",
  "Moving to Loading Site",
  "Loading in Progress",
  "Pre-Dispatch Gate",        // HARD-LOCK: Fuel/Tolls/Signatures
  "Dispatched",
  "Border Arrival",           // Nexy 48h Monitor Start
  "Clearing Agent Engaged",
  "Border Cleared",
  "In-Country Transit",
  "Arrival at Offloading",
  "Offloading in Progress",
  "Offloading Complete",
  "POD Uploaded",
  "Invoicing Gate",           // HARD-LOCK: No POD = No Invoice
  "Returning / Empty Leg",
  "Trip Reconciliation",
  "Maintenance Reset",        // HARD-LOCK: Open POs = No Reset
] as const;

export type TripStatus = typeof STATUS_LOOP[number];

export interface ServiceRecord {
  date: string;
  type: string;
  description: string;
  cost: number;
  mechanic: string;
  status: "Completed" | "In Progress" | "Scheduled";
}

export interface ComplianceDoc {
  type: "Road Tax" | "Insurance" | "Fitness" | "COMESA";
  expiry: string;
  status: "Valid" | "Expiring" | "Expired";
  daysLeft: number;
}

export type TruckType = "Dry Cargo" | "Fuel Tanker" | "Acid Tanker";

export interface TruckProfile {
  id: string;
  plate: string;
  make: string;
  model: string;
  year: number;
  imageIndex: number;
  status: TripStatus;
  stepIndex: number;
  driver: string;
  driverIndex: number;
  mileage: string;
  fuel: number;
  condition: "Excellent" | "Good" | "Fair" | "Service Due";
  nextService: string;
  revenue: number;
  expenses: number;
  trips: number;
  currentRoute: string;
  cargo: string;
  tonnage: number;
  client: string;
  eta: string;
  jobCards: number;
  openPOs: number;
  lastRepair: string;
  tyreSerial: string;
  turboSerial: string;
  injectorSerial: string;
  alternatorSerial: string;
  serviceHistory: ServiceRecord[];
  compliance: ComplianceDoc[];
  returnEmpty?: boolean; // Dry cargo override: true = return leg is empty
}

// Trip leg patterns by cargo/truck type
export type ReturnLegOption = "Loaded" | "Empty";
export const TRIP_LEG_PATTERNS: Record<TruckType, { outbound: string; returnLeg: string; description: string; returnOptions?: ReturnLegOption[] }> = {
  "Dry Cargo": { outbound: "Loaded", returnLeg: "Loaded", description: "Load both legs — outbound cargo + return cargo", returnOptions: ["Loaded", "Empty"] },
  "Fuel Tanker": { outbound: "Empty", returnLeg: "Loaded", description: "Go empty to depot → Load fuel → Return loaded" },
  "Acid Tanker": { outbound: "Empty", returnLeg: "Loaded", description: "Go empty to plant → Load acid → Return loaded" },
};

// Cargo type is determined by the loading order, not the truck
// These are common cargo categories that map to trip leg patterns
export const CARGO_TYPE_MAP: Record<string, TruckType> = {
  "Copper Cathodes": "Dry Cargo",
  "Cobalt": "Dry Cargo",
  "Gold Ore": "Dry Cargo",
  "Mining Equipment": "Dry Cargo",
  "Cement": "Dry Cargo",
  "Gravel": "Dry Cargo",
  "Steel Coils": "Dry Cargo",
  "Consumer Goods": "Dry Cargo",
  "Manganese": "Dry Cargo",
  "Chrome Ore": "Dry Cargo",
  "Copper Wire": "Dry Cargo",
  "Fertilizer": "Dry Cargo",
  "Equipment": "Dry Cargo",
  "Aggregate": "Dry Cargo",
  "Drilling Parts": "Dry Cargo",
  "Fuel": "Fuel Tanker",
  "Diesel": "Fuel Tanker",
  "Petrol": "Fuel Tanker",
  "Jet Fuel": "Fuel Tanker",
  "Sulphuric Acid": "Acid Tanker",
  "Hydrochloric Acid": "Acid Tanker",
  "Phosphoric Acid": "Acid Tanker",
};

// Get trip type from cargo — all trucks are general purpose, the LO determines the trip pattern
export function getCargoTripType(cargo: string): TruckType {
  return CARGO_TYPE_MAP[cargo] || "Dry Cargo";
}

export interface DriverProfile {
  name: string;
  fullName: string;
  phone: string;
  email: string;
  nrc: string;
  imageIndex: number;
  truck: string;
  rating: number;
  status: "On Route" | "Available" | "Off Duty" | "At Border";
  salary: number;
  napsa: number;
  nhima: number;
  deductions: number;
  trips: number;
  license: string;
  licenseExpiry: string;
  joined: string;
}

export interface ClientProfile {
  name: string;
  contact: string;
  phone: string;
  email: string;
  type: "Primary Contractor" | "Direct Client";
  outstanding: number;
  paid: number;
  trips: number;
  lastTrip: string;
}

export interface LoadingOrder {
  id: string;
  date: string;
  trucks: string[];
  client: string;
  cargo: string;
  tonnage: number;
  route: string;
  status: "Draft" | "Approved" | "Active" | "Completed";
  createdBy: string;
}

export interface PurchaseOrder {
  id: string;
  truck: string;
  date: string;
  description: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: "Open" | "Receipt Attached" | "Costed" | "Closed";
  initiatedBy: string;
  receiptUploaded: boolean;
}

// Helper: generate service history for a truck
const generateServiceHistory = (id: string, make: string): ServiceRecord[] => {
  const histories: Record<string, ServiceRecord[]> = {
    "AF-101": [
      { date: "Feb 10, 2026", type: "Scheduled Service", description: "Full oil change — D13 engine. Filters replaced.", cost: 850, mechanic: "B. Mwanza", status: "Completed" },
      { date: "Jan 22, 2026", type: "Tyre Rotation", description: "Front axle tyres rotated. Tread depth: 8mm.", cost: 200, mechanic: "S. Phiri", status: "Completed" },
      { date: "Dec 15, 2025", type: "Brake Inspection", description: "Brake pads at 60%. No replacement needed.", cost: 0, mechanic: "B. Mwanza", status: "Completed" },
      { date: "Nov 5, 2025", type: "Major Service", description: "50,000km service. All fluids, belts, hoses checked.", cost: 2400, mechanic: "B. Mwanza", status: "Completed" },
    ],
    "AF-102": [
      { date: "Feb 18, 2026", type: "Brake Repair", description: "Front brake pads replaced. Rotors resurfaced.", cost: 1800, mechanic: "S. Phiri", status: "Completed" },
      { date: "Jan 30, 2026", type: "Fuel System", description: "Fuel filter replaced. Injector nozzles cleaned.", cost: 650, mechanic: "B. Mwanza", status: "Completed" },
      { date: "Dec 20, 2025", type: "Electrical", description: "Alternator output low — replaced unit.", cost: 1500, mechanic: "T. Mbewe", status: "Completed" },
    ],
    "AF-104": [
      { date: "Feb 20, 2026", type: "Engine Overhaul", description: "Complete DC13 engine overhaul. Pistons, rings, bearings.", cost: 12500, mechanic: "B. Mwanza", status: "In Progress" },
      { date: "Jan 15, 2026", type: "Turbo Service", description: "Turbocharger cleaned and rebalanced.", cost: 3200, mechanic: "C. Tembo", status: "Completed" },
      { date: "Nov 28, 2025", type: "Transmission", description: "Clutch plate replacement. Flywheel resurfaced.", cost: 4800, mechanic: "B. Mwanza", status: "Completed" },
    ],
    "AF-107": [
      { date: "Feb 12, 2026", type: "Turbo Replacement", description: "Cursor 13 Turbo replaced. New unit installed.", cost: 8200, mechanic: "C. Tembo", status: "Completed" },
      { date: "Jan 8, 2026", type: "Suspension", description: "Rear air bellows replaced (both sides).", cost: 1780, mechanic: "D. Zimba", status: "Completed" },
    ],
    "AF-113": [
      { date: "Feb 14, 2026", type: "Suspension", description: "Air bellows x4 installed. Ride height calibrated.", cost: 3560, mechanic: "S. Phiri", status: "Completed" },
      { date: "Jan 25, 2026", type: "Scheduled Service", description: "40,000km service. OM471 engine fluids replaced.", cost: 1100, mechanic: "B. Mwanza", status: "Completed" },
    ],
  };
  // Default history for trucks not explicitly listed
  return histories[id] || [
    { date: "Feb 8, 2026", type: "Scheduled Service", description: `Routine maintenance — ${make} engine. Oil & filters.`, cost: 750, mechanic: "B. Mwanza", status: "Completed" },
    { date: "Jan 10, 2026", type: "Tyre Inspection", description: "All tyres inspected. Pressure adjusted.", cost: 0, mechanic: "S. Phiri", status: "Completed" },
  ];
};

const generateCompliance = (id: string): ComplianceDoc[] => {
  const base: ComplianceDoc[] = [
    { type: "Road Tax", expiry: "Jun 30, 2026", status: "Valid", daysLeft: 123 },
    { type: "Insurance", expiry: "Dec 31, 2026", status: "Valid", daysLeft: 307 },
    { type: "Fitness", expiry: "Sep 15, 2026", status: "Valid", daysLeft: 200 },
    { type: "COMESA", expiry: "Aug 1, 2026", status: "Valid", daysLeft: 155 },
  ];
  // AF-104 has expiring docs
  if (id === "AF-104") {
    return [
      { type: "Road Tax", expiry: "Mar 15, 2026", status: "Expiring", daysLeft: 16 },
      { type: "Insurance", expiry: "Mar 28, 2026", status: "Expiring", daysLeft: 29 },
      { type: "Fitness", expiry: "Feb 28, 2026", status: "Expired", daysLeft: -1 },
      { type: "COMESA", expiry: "Apr 10, 2026", status: "Valid", daysLeft: 42 },
    ];
  }
  return base;
};

// ── 20 TRUCKS ──────────────────────────────────────────────
export const fleet: TruckProfile[] = [
  { id: "AF-101", plate: "ABZ 1010 ZM", make: "Volvo", model: "FH13", year: 2023, imageIndex: 0, status: "Dispatched", stepIndex: 8, driver: "Kenneth Kimanta", driverIndex: 0, mileage: "45,200 km", fuel: 88, condition: "Excellent", nextService: "Mar 15", revenue: 68000, expenses: 38200, trips: 12, currentRoute: "Lusaka → Nakonde", cargo: "Copper Cathodes", tonnage: 30, client: "ZamCopper Mining", eta: "2:30 PM", jobCards: 0, openPOs: 0, lastRepair: "Oil change — Feb 10", tyreSerial: "TYR-V-2301", turboSerial: "TRB-V-D13-001", injectorSerial: "INJ-V-D13-001", alternatorSerial: "ALT-28V-001", serviceHistory: generateServiceHistory("AF-101", "Volvo"), compliance: generateCompliance("AF-101") },
  { id: "AF-102", plate: "ABZ 1020 ZM", make: "Volvo", model: "FH13", year: 2022, imageIndex: 1, status: "Border Arrival", stepIndex: 9, driver: "Joseph Banda", driverIndex: 1, mileage: "89,400 km", fuel: 52, condition: "Good", nextService: "Mar 1", revenue: 55000, expenses: 41000, trips: 10, currentRoute: "Kitwe → Dar es Salaam", cargo: "Cobalt", tonnage: 28, client: "FQM Mining", eta: "Tomorrow", jobCards: 1, openPOs: 1, lastRepair: "Brake pads — Feb 18", tyreSerial: "TYR-V-2202", turboSerial: "TRB-V-D13-002", injectorSerial: "INJ-V-D13-002", alternatorSerial: "ALT-28V-002", serviceHistory: generateServiceHistory("AF-102", "Volvo"), compliance: generateCompliance("AF-102") },
  { id: "AF-103", plate: "ABZ 1030 ZM", make: "Scania", model: "R460", year: 2023, imageIndex: 2, status: "Loading in Progress", stepIndex: 6, driver: "Moses Tembo", driverIndex: 2, mileage: "32,100 km", fuel: 95, condition: "Excellent", nextService: "Apr 2", revenue: 72000, expenses: 35800, trips: 14, currentRoute: "Solwezi → Lusaka", cargo: "Gold Ore", tonnage: 32, client: "Barrick Gold", eta: "4:00 PM", jobCards: 0, openPOs: 0, lastRepair: "None", tyreSerial: "TYR-S-2303", turboSerial: "TRB-S-DC13-001", injectorSerial: "INJ-S-DC13-001", alternatorSerial: "ALT-28V-003", serviceHistory: generateServiceHistory("AF-103", "Scania"), compliance: generateCompliance("AF-103") },
  { id: "AF-104", plate: "ABZ 1040 ZM", make: "Scania", model: "R460", year: 2021, imageIndex: 3, status: "Maintenance Reset", stepIndex: 20, driver: "Patricia Chanda", driverIndex: 3, mileage: "156,800 km", fuel: 30, condition: "Service Due", nextService: "Today", revenue: 48000, expenses: 52000, trips: 9, currentRoute: "—", cargo: "—", tonnage: 0, client: "—", eta: "—", jobCards: 2, openPOs: 3, lastRepair: "Engine overhaul — Feb 20", tyreSerial: "TYR-S-2104", turboSerial: "TRB-S-DC13-002", injectorSerial: "INJ-S-DC13-002", alternatorSerial: "ALT-28V-004", serviceHistory: generateServiceHistory("AF-104", "Scania"), compliance: generateCompliance("AF-104") },
  { id: "AF-105", plate: "ABZ 1050 ZM", make: "Mercedes", model: "Actros", year: 2024, imageIndex: 4, status: "Dispatched", stepIndex: 8, driver: "Stephen Mulenga", driverIndex: 4, mileage: "18,300 km", fuel: 78, condition: "Excellent", nextService: "May 1", revenue: 82000, expenses: 29500, trips: 15, currentRoute: "Lusaka → Chirundu", cargo: "Fuel", tonnage: 34, client: "Impala Terminals", eta: "11:45 AM", jobCards: 0, openPOs: 0, lastRepair: "None", tyreSerial: "TYR-M-2405", turboSerial: "TRB-M-OM471-001", injectorSerial: "INJ-M-OM471-001", alternatorSerial: "ALT-28V-005", serviceHistory: generateServiceHistory("AF-105", "Mercedes"), compliance: generateCompliance("AF-105") },
  { id: "AF-106", plate: "ABZ 1060 ZM", make: "Mercedes", model: "Actros", year: 2023, imageIndex: 0, status: "Driver Assigned", stepIndex: 4, driver: "Brian Mwanza", driverIndex: 5, mileage: "67,500 km", fuel: 90, condition: "Good", nextService: "Mar 20", revenue: 61000, expenses: 37200, trips: 11, currentRoute: "Ndola → Mufulira", cargo: "Mining Equipment", tonnage: 25, client: "Copperbelt Haulage", eta: "Loading", jobCards: 0, openPOs: 0, lastRepair: "Tire rotation — Feb 5", tyreSerial: "TYR-M-2306", turboSerial: "TRB-M-OM471-002", injectorSerial: "INJ-M-OM471-002", alternatorSerial: "ALT-28V-006", serviceHistory: generateServiceHistory("AF-106", "Mercedes"), compliance: generateCompliance("AF-106") },
  { id: "AF-107", plate: "ABZ 1070 ZM", make: "Iveco", model: "Trakker", year: 2022, imageIndex: 1, status: "Offloading Complete", stepIndex: 15, driver: "Grace Phiri", driverIndex: 6, mileage: "112,000 km", fuel: 42, condition: "Good", nextService: "Mar 8", revenue: 44000, expenses: 36800, trips: 8, currentRoute: "Kapiri Mposhi", cargo: "Cement", tonnage: 30, client: "Dangote Cement", eta: "Offloaded", jobCards: 1, openPOs: 1, lastRepair: "Turbo replacement — Feb 12", tyreSerial: "TYR-I-2207", turboSerial: "TRB-I-C13-001", injectorSerial: "INJ-I-C13-001", alternatorSerial: "ALT-28V-007", serviceHistory: generateServiceHistory("AF-107", "Iveco"), compliance: generateCompliance("AF-107"), returnEmpty: true },
  { id: "AF-108", plate: "ABZ 1080 ZM", make: "Iveco", model: "Trakker", year: 2021, imageIndex: 2, status: "POD Uploaded", stepIndex: 16, driver: "David Lungu", driverIndex: 7, mileage: "134,600 km", fuel: 38, condition: "Fair", nextService: "Feb 28", revenue: 39000, expenses: 33500, trips: 7, currentRoute: "Kabwe", cargo: "Gravel", tonnage: 28, client: "NCC Roads", eta: "—", jobCards: 0, openPOs: 2, lastRepair: "Suspension — Feb 15", tyreSerial: "TYR-I-2108", turboSerial: "TRB-I-C13-002", injectorSerial: "INJ-I-C13-002", alternatorSerial: "ALT-28V-008", serviceHistory: generateServiceHistory("AF-108", "Iveco"), compliance: generateCompliance("AF-108"), returnEmpty: true },
  { id: "AF-109", plate: "ABZ 1090 ZM", make: "Volvo", model: "FMX", year: 2023, imageIndex: 3, status: "Truck Assigned", stepIndex: 3, driver: "Felix Chisanga", driverIndex: 8, mileage: "28,700 km", fuel: 85, condition: "Excellent", nextService: "Apr 10", revenue: 75000, expenses: 31000, trips: 13, currentRoute: "Lusaka → Mpika", cargo: "Steel Coils", tonnage: 26, client: "Zambia Steel", eta: "Loading Tomorrow", jobCards: 0, openPOs: 0, lastRepair: "None", tyreSerial: "TYR-V-2309", turboSerial: "TRB-V-D13-003", injectorSerial: "INJ-V-D13-003", alternatorSerial: "ALT-28V-009", serviceHistory: generateServiceHistory("AF-109", "Volvo"), compliance: generateCompliance("AF-109") },
  { id: "AF-110", plate: "ABZ 1100 ZM", make: "Volvo", model: "FMX", year: 2022, imageIndex: 4, status: "In-Country Transit", stepIndex: 12, driver: "Andrew Mutale", driverIndex: 9, mileage: "78,900 km", fuel: 72, condition: "Good", nextService: "Mar 12", revenue: 58000, expenses: 40100, trips: 10, currentRoute: "Lusaka → Livingstone", cargo: "Consumer Goods", tonnage: 22, client: "Shoprite Zambia", eta: "3:15 PM", jobCards: 0, openPOs: 0, lastRepair: "Oil filter — Feb 8", tyreSerial: "TYR-V-2210", turboSerial: "TRB-V-D13-004", injectorSerial: "INJ-V-D13-004", alternatorSerial: "ALT-28V-010", serviceHistory: generateServiceHistory("AF-110", "Volvo"), compliance: generateCompliance("AF-110") },
  { id: "AF-111", plate: "ABZ 1110 ZM", make: "Volvo", model: "FH13", year: 2024, imageIndex: 0, status: "Returning / Empty Leg", stepIndex: 18, driver: "Charity Banda", driverIndex: 10, mileage: "12,400 km", fuel: 60, condition: "Excellent", nextService: "Jun 1", revenue: 91000, expenses: 28000, trips: 16, currentRoute: "Kasumbalesa → Kitwe", cargo: "Manganese", tonnage: 30, client: "KCM Mining", eta: "5:00 PM", jobCards: 0, openPOs: 0, lastRepair: "None", tyreSerial: "TYR-V-2411", turboSerial: "TRB-V-D13-005", injectorSerial: "INJ-V-D13-005", alternatorSerial: "ALT-28V-011", serviceHistory: generateServiceHistory("AF-111", "Volvo"), compliance: generateCompliance("AF-111") },
  { id: "AF-112", plate: "ABZ 1120 ZM", make: "Scania", model: "R460", year: 2022, imageIndex: 1, status: "Order Received", stepIndex: 1, driver: "Peter Sakala", driverIndex: 11, mileage: "95,200 km", fuel: 80, condition: "Good", nextService: "Mar 5", revenue: 52000, expenses: 39500, trips: 9, currentRoute: "Awaiting assignment", cargo: "—", tonnage: 0, client: "Lumwana Mining", eta: "—", jobCards: 1, openPOs: 0, lastRepair: "Alternator — Feb 19", tyreSerial: "TYR-S-2212", turboSerial: "TRB-S-DC13-003", injectorSerial: "INJ-S-DC13-003", alternatorSerial: "ALT-28V-012", serviceHistory: generateServiceHistory("AF-112", "Scania"), compliance: generateCompliance("AF-112") },
  { id: "AF-113", plate: "ABZ 1130 ZM", make: "Mercedes", model: "Actros", year: 2023, imageIndex: 2, status: "Pre-Dispatch Gate", stepIndex: 7, driver: "James Kapesa", driverIndex: 12, mileage: "41,800 km", fuel: 92, condition: "Excellent", nextService: "Apr 15", revenue: 67000, expenses: 32000, trips: 12, currentRoute: "Lusaka → Chipata", cargo: "Fertilizer", tonnage: 30, client: "Nitrogen Chemicals", eta: "Pending Dispatch", jobCards: 0, openPOs: 0, lastRepair: "Air bellows — Feb 14", tyreSerial: "TYR-M-2313", turboSerial: "TRB-M-OM471-003", injectorSerial: "INJ-M-OM471-003", alternatorSerial: "ALT-28V-013", serviceHistory: generateServiceHistory("AF-113", "Mercedes"), compliance: generateCompliance("AF-113"), returnEmpty: true },
  { id: "AF-114", plate: "ABZ 1140 ZM", make: "Iveco", model: "Trakker", year: 2023, imageIndex: 3, status: "Arrival at Offloading", stepIndex: 13, driver: "Edward Zimba", driverIndex: 13, mileage: "55,300 km", fuel: 65, condition: "Good", nextService: "Mar 18", revenue: 63000, expenses: 42000, trips: 11, currentRoute: "Chambishi → Kitwe", cargo: "Sulphuric Acid", tonnage: 28, client: "Chambishi Metals", eta: "On Site", jobCards: 0, openPOs: 1, lastRepair: "Cursor 13 Turbo — Feb 16", tyreSerial: "TYR-I-2314", turboSerial: "TRB-I-C13-003", injectorSerial: "INJ-I-C13-003", alternatorSerial: "ALT-28V-014", serviceHistory: generateServiceHistory("AF-114", "Iveco"), compliance: generateCompliance("AF-114") },
  { id: "AF-115", plate: "ABZ 1150 ZM", make: "Volvo", model: "FMX", year: 2024, imageIndex: 4, status: "Waiting for Order", stepIndex: 0, driver: "Unassigned", driverIndex: 14, mileage: "8,100 km", fuel: 98, condition: "Excellent", nextService: "Jul 1", revenue: 35000, expenses: 15000, trips: 6, currentRoute: "Garage — Lusaka", cargo: "—", tonnage: 0, client: "—", eta: "—", jobCards: 0, openPOs: 0, lastRepair: "None", tyreSerial: "TYR-V-2415", turboSerial: "TRB-V-D13-006", injectorSerial: "INJ-V-D13-006", alternatorSerial: "ALT-28V-015", serviceHistory: generateServiceHistory("AF-115", "Volvo"), compliance: generateCompliance("AF-115") },
  { id: "AF-116", plate: "ABZ 1160 ZM", make: "Scania", model: "R460", year: 2024, imageIndex: 0, status: "Clearing Agent Engaged", stepIndex: 10, driver: "Samuel Banda", driverIndex: 0, mileage: "14,200 km", fuel: 55, condition: "Excellent", nextService: "May 20", revenue: 78000, expenses: 26000, trips: 14, currentRoute: "Chirundu Border", cargo: "Chrome Ore", tonnage: 32, client: "ZamCopper Mining", eta: "Clearing", jobCards: 0, openPOs: 0, lastRepair: "None", tyreSerial: "TYR-S-2416", turboSerial: "TRB-S-DC13-004", injectorSerial: "INJ-S-DC13-004", alternatorSerial: "ALT-28V-016", serviceHistory: generateServiceHistory("AF-116", "Scania"), compliance: generateCompliance("AF-116") },
  { id: "AF-117", plate: "ABZ 1170 ZM", make: "Mercedes", model: "Actros", year: 2024, imageIndex: 1, status: "Border Cleared", stepIndex: 11, driver: "Thomas Mwape", driverIndex: 1, mileage: "9,800 km", fuel: 70, condition: "Excellent", nextService: "Jun 10", revenue: 54000, expenses: 22000, trips: 8, currentRoute: "Kasumbalesa → Ndola", cargo: "Copper Wire", tonnage: 24, client: "FQM Mining", eta: "4:00 PM", jobCards: 0, openPOs: 0, lastRepair: "None", tyreSerial: "TYR-M-2417", turboSerial: "TRB-M-OM471-004", injectorSerial: "INJ-M-OM471-004", alternatorSerial: "ALT-28V-017", serviceHistory: generateServiceHistory("AF-117", "Mercedes"), compliance: generateCompliance("AF-117") },
  { id: "AF-118", plate: "ABZ 1180 ZM", make: "Volvo", model: "FH13", year: 2023, imageIndex: 2, status: "Trip Reconciliation", stepIndex: 19, driver: "Richard Mumba", driverIndex: 2, mileage: "62,400 km", fuel: 45, condition: "Good", nextService: "Mar 25", revenue: 49000, expenses: 35000, trips: 9, currentRoute: "Lusaka Yard", cargo: "—", tonnage: 0, client: "Dangote Cement", eta: "—", jobCards: 0, openPOs: 0, lastRepair: "Clutch plate — Feb 22", tyreSerial: "TYR-V-2318", turboSerial: "TRB-V-D13-007", injectorSerial: "INJ-V-D13-007", alternatorSerial: "ALT-28V-018", serviceHistory: generateServiceHistory("AF-118", "Volvo"), compliance: generateCompliance("AF-118") },
  { id: "AF-119", plate: "ABZ 1190 ZM", make: "Iveco", model: "Trakker", year: 2022, imageIndex: 3, status: "Offloading in Progress", stepIndex: 14, driver: "George Chilufya", driverIndex: 3, mileage: "88,200 km", fuel: 35, condition: "Fair", nextService: "Mar 3", revenue: 41000, expenses: 38000, trips: 7, currentRoute: "Mufulira", cargo: "Phosphoric Acid", tonnage: 26, client: "Mopani Copper Mines", eta: "Offloading", jobCards: 1, openPOs: 1, lastRepair: "Injector nozzle — Feb 17", tyreSerial: "TYR-I-2219", turboSerial: "TRB-I-C13-004", injectorSerial: "INJ-I-C13-004", alternatorSerial: "ALT-28V-019", serviceHistory: generateServiceHistory("AF-119", "Iveco"), compliance: generateCompliance("AF-119") },
  { id: "AF-120", plate: "ABZ 1200 ZM", make: "Scania", model: "R460", year: 2023, imageIndex: 4, status: "Moving to Loading Site", stepIndex: 5, driver: "William Katongo", driverIndex: 4, mileage: "37,600 km", fuel: 82, condition: "Good", nextService: "Apr 5", revenue: 56000, expenses: 30000, trips: 10, currentRoute: "Kitwe → Solwezi", cargo: "Drilling Parts", tonnage: 18, client: "Lumwana Mining", eta: "6:00 AM", jobCards: 0, openPOs: 0, lastRepair: "EBS valve — Feb 11", tyreSerial: "TYR-S-2320", turboSerial: "TRB-S-DC13-005", injectorSerial: "INJ-S-DC13-005", alternatorSerial: "ALT-28V-020", serviceHistory: generateServiceHistory("AF-120", "Scania"), compliance: generateCompliance("AF-120") },
];

// ── DRIVERS ────────────────────────────────────────────────
export const drivers: DriverProfile[] = [
  { name: "K. Kimanta", fullName: "Kenneth Kimanta", phone: "+260 97 123 4567", email: "k.kimanta@nexuz.zm", nrc: "123456/78/1", imageIndex: 0, truck: "AF-101", rating: 4.8, status: "On Route", salary: 348, napsa: 17.4, nhima: 3.48, deductions: 64, trips: 42, license: "Class CE", licenseExpiry: "Dec 2027", joined: "Jan 2023" },
  { name: "J. Banda", fullName: "Joseph Banda", phone: "+260 96 234 5678", email: "j.banda@nexuz.zm", nrc: "234567/89/1", imageIndex: 1, truck: "AF-102", rating: 4.5, status: "At Border", salary: 294, napsa: 14.7, nhima: 2.94, deductions: 43, trips: 38, license: "Class C", licenseExpiry: "Aug 2026", joined: "Mar 2022" },
  { name: "M. Tembo", fullName: "Moses Tembo", phone: "+260 95 345 6789", email: "m.tembo@nexuz.zm", nrc: "345678/90/1", imageIndex: 2, truck: "AF-103", rating: 4.7, status: "On Route", salary: 374, napsa: 18.7, nhima: 3.74, deductions: 0, trips: 55, license: "Class CE", licenseExpiry: "Feb 2028", joined: "Jun 2021" },
  { name: "P. Chanda", fullName: "Patricia Chanda", phone: "+260 97 456 7890", email: "p.chanda@nexuz.zm", nrc: "456789/01/1", imageIndex: 3, truck: "AF-104", rating: 4.3, status: "Available", salary: 235, napsa: 11.75, nhima: 2.35, deductions: 0, trips: 31, license: "Class C", licenseExpiry: "May 2027", joined: "Sep 2023" },
  { name: "S. Mulenga", fullName: "Stephen Mulenga", phone: "+260 96 567 8901", email: "s.mulenga@nexuz.zm", nrc: "567890/12/1", imageIndex: 4, truck: "AF-105", rating: 4.6, status: "On Route", salary: 321, napsa: 16.05, nhima: 3.21, deductions: 0, trips: 48, license: "Class CE", licenseExpiry: "Nov 2027", joined: "Jan 2024" },
  { name: "B. Mwanza", fullName: "Brian Mwanza", phone: "+260 97 678 9012", email: "b.mwanza@nexuz.zm", nrc: "678901/23/1", imageIndex: 0, truck: "AF-106", rating: 4.4, status: "Available", salary: 267, napsa: 13.35, nhima: 2.67, deductions: 27, trips: 29, license: "Class C", licenseExpiry: "Mar 2027", joined: "Apr 2023" },
  { name: "G. Phiri", fullName: "Grace Phiri", phone: "+260 96 789 0123", email: "g.phiri@nexuz.zm", nrc: "789012/34/1", imageIndex: 1, truck: "AF-107", rating: 4.2, status: "On Route", salary: 257, napsa: 12.85, nhima: 2.57, deductions: 0, trips: 26, license: "Class C", licenseExpiry: "Oct 2026", joined: "Jul 2022" },
  { name: "D. Lungu", fullName: "David Lungu", phone: "+260 95 890 1234", email: "d.lungu@nexuz.zm", nrc: "890123/45/1", imageIndex: 2, truck: "AF-108", rating: 4.1, status: "On Route", salary: 241, napsa: 12.05, nhima: 2.41, deductions: 16, trips: 22, license: "Class C", licenseExpiry: "Jun 2026", joined: "Feb 2023" },
  { name: "F. Chisanga", fullName: "Felix Chisanga", phone: "+260 97 901 2345", email: "f.chisanga@nexuz.zm", nrc: "901234/56/1", imageIndex: 3, truck: "AF-109", rating: 4.9, status: "On Route", salary: 364, napsa: 18.2, nhima: 3.64, deductions: 0, trips: 51, license: "Class CE", licenseExpiry: "Jan 2028", joined: "May 2021" },
  { name: "A. Mutale", fullName: "Andrew Mutale", phone: "+260 96 012 3456", email: "a.mutale@nexuz.zm", nrc: "012345/67/1", imageIndex: 4, truck: "AF-110", rating: 4.5, status: "On Route", salary: 310, napsa: 15.5, nhima: 3.1, deductions: 0, trips: 36, license: "Class CE", licenseExpiry: "Sep 2027", joined: "Aug 2022" },
  { name: "C. Banda", fullName: "Charity Banda", phone: "+260 95 123 4560", email: "c.banda@nexuz.zm", nrc: "112345/78/1", imageIndex: 0, truck: "AF-111", rating: 4.7, status: "At Border", salary: 348, napsa: 17.4, nhima: 3.48, deductions: 0, trips: 44, license: "Class CE", licenseExpiry: "Apr 2028", joined: "Mar 2023" },
  { name: "P. Sakala", fullName: "Peter Sakala", phone: "+260 97 234 5670", email: "p.sakala@nexuz.zm", nrc: "223456/89/1", imageIndex: 1, truck: "AF-112", rating: 4.3, status: "Available", salary: 246, napsa: 12.3, nhima: 2.46, deductions: 11, trips: 28, license: "Class C", licenseExpiry: "Jul 2026", joined: "Nov 2023" },
  { name: "J. Kapesa", fullName: "James Kapesa", phone: "+260 96 345 6780", email: "j.kapesa@nexuz.zm", nrc: "334567/90/1", imageIndex: 2, truck: "AF-113", rating: 4.6, status: "On Route", salary: 332, napsa: 16.6, nhima: 3.32, deductions: 0, trips: 39, license: "Class CE", licenseExpiry: "Dec 2027", joined: "Jun 2022" },
  { name: "E. Zimba", fullName: "Edward Zimba", phone: "+260 95 456 7890", email: "e.zimba@nexuz.zm", nrc: "445678/01/1", imageIndex: 3, truck: "AF-114", rating: 4.4, status: "On Route", salary: 7900, napsa: 395, nhima: 79, deductions: 600, trips: 33, license: "Class C", licenseExpiry: "Feb 2027", joined: "Oct 2022" },
  { name: "—", fullName: "Unassigned", phone: "—", email: "—", nrc: "—", imageIndex: 4, truck: "AF-115", rating: 0, status: "Off Duty", salary: 0, napsa: 0, nhima: 0, deductions: 0, trips: 0, license: "—", licenseExpiry: "—", joined: "—" },
  { name: "S. Banda", fullName: "Samuel Banda", phone: "+260 97 555 1234", email: "s.banda@nexuz.zm", nrc: "556789/12/1", imageIndex: 0, truck: "AF-116", rating: 4.9, status: "At Border", salary: 9500, napsa: 475, nhima: 95, deductions: 0, trips: 58, license: "Class CE", licenseExpiry: "Mar 2028", joined: "Jan 2021" },
  { name: "T. Mwape", fullName: "Thomas Mwape", phone: "+260 96 555 2345", email: "t.mwape@nexuz.zm", nrc: "667890/23/1", imageIndex: 1, truck: "AF-117", rating: 4.3, status: "On Route", salary: 7600, napsa: 380, nhima: 76, deductions: 0, trips: 21, license: "Class C", licenseExpiry: "Sep 2026", joined: "May 2024" },
  { name: "R. Mumba", fullName: "Richard Mumba", phone: "+260 95 555 3456", email: "r.mumba@nexuz.zm", nrc: "778901/34/1", imageIndex: 2, truck: "AF-118", rating: 4.5, status: "Available", salary: 8000, napsa: 400, nhima: 80, deductions: 0, trips: 30, license: "Class CE", licenseExpiry: "Nov 2027", joined: "Aug 2022" },
  { name: "G. Chilufya", fullName: "George Chilufya", phone: "+260 97 555 4567", email: "g.chilufya@nexuz.zm", nrc: "889012/45/1", imageIndex: 3, truck: "AF-119", rating: 4.0, status: "On Route", salary: 7200, napsa: 360, nhima: 72, deductions: 400, trips: 18, license: "Class C", licenseExpiry: "Jun 2026", joined: "Dec 2023" },
  { name: "W. Katongo", fullName: "William Katongo", phone: "+260 96 555 5678", email: "w.katongo@nexuz.zm", nrc: "990123/56/1", imageIndex: 4, truck: "AF-120", rating: 4.6, status: "On Route", salary: 8300, napsa: 415, nhima: 83, deductions: 0, trips: 35, license: "Class CE", licenseExpiry: "Jan 2028", joined: "Apr 2022" },
];

// ── CLIENTS ────────────────────────────────────────────────
export const clients: ClientProfile[] = [
  { name: "ZamCopper Mining", contact: "David Mulenga", phone: "+260 97 1234567", email: "david@zamcopper.zm", type: "Primary Contractor", outstanding: 12400, paid: 55600, trips: 45, lastTrip: "Feb 24" },
  { name: "FQM Mining", contact: "Rebecca Mwila", phone: "+260 96 2345678", email: "rebecca@fqm.zm", type: "Primary Contractor", outstanding: 8200, paid: 63800, trips: 62, lastTrip: "Feb 24" },
  { name: "Barrick Gold", contact: "Grace Tembo", phone: "+260 95 3456789", email: "grace@barrick.zm", type: "Primary Contractor", outstanding: 5800, paid: 47200, trips: 33, lastTrip: "Feb 23" },
  { name: "Impala Terminals", contact: "Michael Banda", phone: "+260 96 5678901", email: "michael@impala.zm", type: "Primary Contractor", outstanding: 3600, paid: 78400, trips: 51, lastTrip: "Feb 24" },
  { name: "Copperbelt Haulage", contact: "Sarah Bwalya", phone: "+260 96 6789012", email: "sarah@cbhaulage.zm", type: "Direct Client", outstanding: 3200, paid: 24800, trips: 28, lastTrip: "Feb 22" },
  { name: "Dangote Cement", contact: "Aminu Hassan", phone: "+260 97 7890123", email: "aminu@dangote.zm", type: "Direct Client", outstanding: 4500, paid: 31500, trips: 19, lastTrip: "Feb 21" },
  { name: "NCC Roads", contact: "John Mwale", phone: "+260 95 8901234", email: "john@nccroads.zm", type: "Direct Client", outstanding: 2100, paid: 18900, trips: 14, lastTrip: "Feb 20" },
  { name: "Nitrogen Chemicals", contact: "Lucy Musonda", phone: "+260 97 9012345", email: "lucy@nitrogen.zm", type: "Direct Client", outstanding: 0, paid: 42000, trips: 22, lastTrip: "Feb 24" },
  { name: "Zambia Steel", contact: "Robert Kasonde", phone: "+260 96 0123456", email: "robert@zamsteel.zm", type: "Direct Client", outstanding: 6800, paid: 33200, trips: 17, lastTrip: "Feb 23" },
  { name: "KCM Mining", contact: "Martha Chileshe", phone: "+260 95 1234560", email: "martha@kcm.zm", type: "Primary Contractor", outstanding: 0, paid: 91000, trips: 38, lastTrip: "Feb 24" },
  { name: "Shoprite Zambia", contact: "Thabo Moyo", phone: "+260 97 2345670", email: "thabo@shoprite.zm", type: "Direct Client", outstanding: 1800, paid: 56200, trips: 30, lastTrip: "Feb 22" },
  { name: "Lumwana Mining", contact: "George Nkonde", phone: "+260 96 3456780", email: "george@lumwana.zm", type: "Primary Contractor", outstanding: 9400, paid: 42600, trips: 25, lastTrip: "Feb 21" },
];

// ── LOADING ORDERS ────────────────────────────────────────
export const loadingOrders: LoadingOrder[] = [
  { id: "BHL-01-03-2026-0001", date: "Feb 24, 2026", trucks: ["AF-101", "AF-105"], client: "ZamCopper Mining", cargo: "Copper Cathodes", tonnage: 64, route: "Lusaka → Nakonde → Dar es Salaam", status: "Active", createdBy: "Fleet Manager" },
  { id: "BHL-01-03-2026-0002", date: "Feb 24, 2026", trucks: ["AF-103"], client: "Barrick Gold", cargo: "Gold Ore", tonnage: 32, route: "Solwezi → Lusaka", status: "Active", createdBy: "Fleet Manager" },
  { id: "BHL-01-03-2026-0003", date: "Feb 23, 2026", trucks: ["AF-109", "AF-120"], client: "Lumwana Mining", cargo: "Drilling Parts + Steel", tonnage: 44, route: "Kitwe → Solwezi → Lumwana", status: "Approved", createdBy: "Fleet Manager" },
  { id: "BHL-01-03-2026-0004", date: "Feb 22, 2026", trucks: ["AF-107", "AF-108"], client: "Dangote Cement", cargo: "Cement", tonnage: 58, route: "Kapiri Mposhi → Kabwe", status: "Completed", createdBy: "Fleet Manager" },
  { id: "BHL-01-03-2026-0005", date: "Feb 21, 2026", trucks: ["AF-113"], client: "Nitrogen Chemicals", cargo: "Fertilizer", tonnage: 30, route: "Lusaka → Chipata", status: "Active", createdBy: "Fleet Manager" },
];

// ── PURCHASE ORDERS ────────────────────────────────────────
export const purchaseOrders: PurchaseOrder[] = [
  { id: "PO-2601", truck: "AF-104", date: "Feb 20, 2026", description: "Engine overhaul parts", items: [{ name: "Piston Kit", qty: 6, price: 850 }, { name: "Main Bearing Set", qty: 1, price: 1200 }, { name: "Gasket Set", qty: 1, price: 650 }], total: 7000, status: "Open", initiatedBy: "Workshop Staff", receiptUploaded: false },
  { id: "PO-2602", truck: "AF-102", date: "Feb 18, 2026", description: "Brake system repair", items: [{ name: "Brake Pad Set", qty: 2, price: 350 }, { name: "Brake Disc", qty: 2, price: 800 }], total: 2300, status: "Receipt Attached", initiatedBy: "Workshop Staff", receiptUploaded: true },
  { id: "PO-2603", truck: "AF-107", date: "Feb 12, 2026", description: "Turbo replacement", items: [{ name: "Cursor 13 Turbo", qty: 1, price: 8200 }], total: 8200, status: "Costed", initiatedBy: "Workshop Staff", receiptUploaded: true },
  { id: "PO-2604", truck: "AF-114", date: "Feb 16, 2026", description: "Turbo service", items: [{ name: "Turbo Rebuild Kit", qty: 1, price: 4500 }, { name: "Oil Seal Set", qty: 1, price: 450 }], total: 4950, status: "Open", initiatedBy: "Workshop Staff", receiptUploaded: false },
  { id: "PO-2605", truck: "AF-108", date: "Feb 15, 2026", description: "Suspension repair", items: [{ name: "Air Bellows (Pair)", qty: 2, price: 890 }, { name: "Shock Absorber", qty: 2, price: 650 }], total: 3080, status: "Receipt Attached", initiatedBy: "Workshop Staff", receiptUploaded: true },
  { id: "PO-2606", truck: "AF-119", date: "Feb 17, 2026", description: "Injector service", items: [{ name: "Injector Nozzle", qty: 4, price: 950 }], total: 3800, status: "Open", initiatedBy: "Workshop Staff", receiptUploaded: false },
];

// ── INVOICES ────────────────────────────────────────────────
export interface Invoice {
  id: string;
  client: string;
  truck: string;
  amount: number;
  upfront: number;
  upfrontPercent: number;
  balance: number;
  status: "Paid" | "Partial" | "Outstanding" | "Locked";
  podUploaded: boolean;
  costed: boolean;
  date: string;
  route: string;
  dueDate?: string;
  dueDays?: number;
}

export const invoices: Invoice[] = [
  { id: "INV-2601", client: "ZamCopper Mining", truck: "AF-101", amount: 9000, upfront: 6300, upfrontPercent: 70, balance: 2700, status: "Partial", podUploaded: true, costed: true, date: "Feb 24", route: "Lusaka → Nakonde", dueDate: "Mar 10", dueDays: 14 },
  { id: "INV-2602", client: "FQM Mining", truck: "AF-102", amount: 8400, upfront: 5880, upfrontPercent: 70, balance: 2520, status: "Partial", podUploaded: false, costed: true, date: "Feb 24", route: "Kitwe → Dar es Salaam", dueDate: "Mar 10", dueDays: 14 },
  { id: "INV-2603", client: "Barrick Gold", truck: "AF-103", amount: 9600, upfront: 9600, upfrontPercent: 100, balance: 0, status: "Paid", podUploaded: true, costed: true, date: "Feb 23", route: "Solwezi → Lusaka" },
  { id: "INV-2604", client: "Impala Terminals", truck: "AF-105", amount: 10200, upfront: 7140, upfrontPercent: 70, balance: 3060, status: "Locked", podUploaded: false, costed: false, date: "Feb 24", route: "Lusaka → Chirundu" },
  { id: "INV-2605", client: "Dangote Cement", truck: "AF-107", amount: 6000, upfront: 3600, upfrontPercent: 60, balance: 2400, status: "Outstanding", podUploaded: true, costed: false, date: "Feb 22", route: "Kapiri Mposhi", dueDate: "Mar 8", dueDays: 14 },
  { id: "INV-2606", client: "NCC Roads", truck: "AF-108", amount: 5600, upfront: 2800, upfrontPercent: 50, balance: 2800, status: "Locked", podUploaded: false, costed: false, date: "Feb 21", route: "Kabwe" },
  { id: "INV-2607", client: "Nitrogen Chemicals", truck: "AF-113", amount: 7200, upfront: 7200, upfrontPercent: 100, balance: 0, status: "Paid", podUploaded: true, costed: true, date: "Feb 24", route: "Lusaka → Chipata" },
  { id: "INV-2608", client: "Zambia Steel", truck: "AF-109", amount: 7800, upfront: 5460, upfrontPercent: 70, balance: 2340, status: "Partial", podUploaded: true, costed: true, date: "Feb 23", route: "Lusaka → Mpika", dueDate: "Mar 9", dueDays: 14 },
  { id: "INV-2609", client: "Shoprite Zambia", truck: "AF-110", amount: 4400, upfront: 3520, upfrontPercent: 80, balance: 880, status: "Partial", podUploaded: true, costed: true, date: "Feb 22", route: "Lusaka → Livingstone", dueDate: "Mar 1", dueDays: 7 },
  { id: "INV-2610", client: "KCM Mining", truck: "AF-111", amount: 9000, upfront: 9000, upfrontPercent: 100, balance: 0, status: "Paid", podUploaded: true, costed: true, date: "Feb 24", route: "Kasumbalesa → Kitwe" },
];

// ── EXPENSES ───────────────────────────────────────────────
export interface Expense {
  id: string;
  truck: string;
  category: "Fuel" | "Tolls" | "Repairs" | "Spares" | "Insurance" | "License";
  description: string;
  amount: number;
  status: "Costed" | "Pending" | "Receipt Needed";
  date: string;
}

export const expenses: Expense[] = [
  { id: "EXP-001", truck: "AF-101", category: "Fuel", description: "500L Diesel — Puma Energy Lusaka", amount: 4250, status: "Costed", date: "Feb 24" },
  { id: "EXP-002", truck: "AF-101", category: "Tolls", description: "Nacala Corridor Toll Gate x3", amount: 320, status: "Costed", date: "Feb 24" },
  { id: "EXP-003", truck: "AF-102", category: "Fuel", description: "450L Diesel — Total Kitwe", amount: 3825, status: "Costed", date: "Feb 24" },
  { id: "EXP-004", truck: "AF-104", category: "Repairs", description: "Engine overhaul — Workshop", amount: 12500, status: "Pending", date: "Feb 20" },
  { id: "EXP-005", truck: "AF-107", category: "Spares", description: "Cursor 13 Turbo replacement", amount: 8200, status: "Receipt Needed", date: "Feb 12" },
  { id: "EXP-006", truck: "AF-108", category: "Spares", description: "Suspension kit — rear axle", amount: 3400, status: "Costed", date: "Feb 15" },
  { id: "EXP-007", truck: "AF-113", category: "Spares", description: "Air bellows x4", amount: 3560, status: "Costed", date: "Feb 14" },
  { id: "EXP-008", truck: "AF-105", category: "Fuel", description: "600L Diesel — Engen Lusaka", amount: 5100, status: "Costed", date: "Feb 24" },
  { id: "EXP-009", truck: "AF-103", category: "Insurance", description: "Quarterly premium — Scania R460", amount: 2800, status: "Costed", date: "Feb 1" },
  { id: "EXP-010", truck: "AF-114", category: "Spares", description: "Cursor 13 Turbo service", amount: 6500, status: "Receipt Needed", date: "Feb 16" },
];

// ── PARTS CATALOG ──────────────────────────────────────────
export interface SparePart {
  name: string;
  compatibleMakes: string[];
  stock: number;
  price: number;
  category: string;
  serialPrefix: string;
}

export const partsCatalog: SparePart[] = [
  { name: "Wheel Bearing Kit", compatibleMakes: ["Volvo", "Scania", "Mercedes", "Iveco"], stock: 12, price: 450, category: "Suspension", serialPrefix: "WBK" },
  { name: "Center Bearing", compatibleMakes: ["Volvo", "Scania", "Mercedes", "Iveco"], stock: 8, price: 680, category: "Drivetrain", serialPrefix: "CBR" },
  { name: "Main Bearing Set", compatibleMakes: ["Volvo", "Scania", "Mercedes", "Iveco"], stock: 5, price: 1200, category: "Engine", serialPrefix: "MBS" },
  { name: "Air Bellows (Pair)", compatibleMakes: ["Volvo", "Scania", "Mercedes"], stock: 6, price: 890, category: "Suspension", serialPrefix: "ABL" },
  { name: "Oil Filter — D13", compatibleMakes: ["Volvo"], stock: 18, price: 120, category: "Filtration", serialPrefix: "OFD" },
  { name: "Oil Filter — DC13", compatibleMakes: ["Scania"], stock: 14, price: 135, category: "Filtration", serialPrefix: "OFS" },
  { name: "Oil Filter — OM471", compatibleMakes: ["Mercedes"], stock: 10, price: 145, category: "Filtration", serialPrefix: "OFM" },
  { name: "Cursor 13 Turbo", compatibleMakes: ["Iveco"], stock: 2, price: 8200, category: "Engine", serialPrefix: "C13" },
  { name: "Brake Pad Set", compatibleMakes: ["Volvo", "Scania", "Mercedes", "Iveco"], stock: 24, price: 350, category: "Braking", serialPrefix: "BPS" },
  { name: "Clutch Plate", compatibleMakes: ["Volvo", "Scania"], stock: 4, price: 2200, category: "Drivetrain", serialPrefix: "CLP" },
  { name: "EBS Valve", compatibleMakes: ["Scania", "Mercedes"], stock: 6, price: 1800, category: "Braking", serialPrefix: "EBS" },
  { name: "Injector Nozzle", compatibleMakes: ["Volvo", "Mercedes", "Iveco"], stock: 16, price: 950, category: "Engine", serialPrefix: "INJ" },
  { name: "Alternator 28V", compatibleMakes: ["Volvo", "Scania", "Mercedes", "Iveco"], stock: 3, price: 1500, category: "Electrical", serialPrefix: "ALT" },
  { name: "Starter Motor", compatibleMakes: ["Volvo", "Scania", "Iveco"], stock: 4, price: 2100, category: "Electrical", serialPrefix: "STM" },
  { name: "Radiator Assembly", compatibleMakes: ["Volvo", "Mercedes"], stock: 2, price: 3800, category: "Cooling", serialPrefix: "RAD" },
];

// ── ZRA-COMPLIANT INVOICES ─────────────────────────────────
export type ZRAInvoiceType = "SI" | "PI" | "CN" | "DN";
export type ZRAInvoiceStatus = "Draft" | "Submitted" | "Validated" | "Cancelled";

export interface DocumentAttachment {
  name: string;
  type: "pdf" | "zip" | "eml" | "jpg" | "png";
  label: string; // e.g. "POD", "Supplier Invoice", "Delivery Note"
  size: string; // e.g. "1.2 MB"
}

export interface ZRAInvoice {
  id: string;
  invoiceNumber: string;
  type: ZRAInvoiceType;
  linkedRef: string; // Job Card ID or PO ID
  linkedRefType: "Job Card" | "Purchase Order" | "Credit Adjustment" | "Debit Adjustment";
  counterparty: string; // Customer or Supplier name
  amount: number;
  vat: number;
  vatRate: number;
  totalWithVat: number;
  zraInvoiceId: string;
  zraQrRef: string;
  status: ZRAInvoiceStatus;
  createdAt: string;
  submittedAt: string | null;
  validatedAt: string | null;
  description: string;
  truckId?: string;
  route?: string;
  attachments: DocumentAttachment[];
  supplierInvoiceNumber?: string; // For PI
  supplierVatNumber?: string; // For PI
}

const zraId = (seq: number) => `ZRA-${1000000 + seq}`;
const qrRef = (seq: number) => `QR-ZM-2026-${String(seq).padStart(6, "0")}`;

export const zraInvoices: ZRAInvoice[] = [
  // Sales Invoices (SI) — Company+Date+Sequence: SI-{PREFIX}-{YYYYMMDD}-{SEQ}
  { id: "si-1", invoiceNumber: "SI-AFR-20260224-001", type: "SI", linkedRef: "J002", linkedRefType: "Job Card", counterparty: "ZamCopper Mining", amount: 9000, vat: 1440, vatRate: 16, totalWithVat: 10440, zraInvoiceId: zraId(1), zraQrRef: qrRef(1), status: "Validated", createdAt: "24 Feb 2026, 08:30", submittedAt: "24 Feb 2026, 08:35", validatedAt: "24 Feb 2026, 08:36", description: "Copper Cathodes — Lusaka → Nakonde", truckId: "AF-101", route: "Lusaka → Nakonde", attachments: [{ name: "POD_ZamCopper_240226.pdf", type: "pdf", label: "POD", size: "1.8 MB" }, { name: "DN_ZamCopper_240226.pdf", type: "pdf", label: "Delivery Note", size: "420 KB" }, { name: "Photo_TruckAF101_240226.zip", type: "zip", label: "Delivery Photos", size: "12.4 MB" }] },
  { id: "si-2", invoiceNumber: "SI-AFR-20260224-002", type: "SI", linkedRef: "J001", linkedRefType: "Job Card", counterparty: "FQM Mining", amount: 8400, vat: 1344, vatRate: 16, totalWithVat: 9744, zraInvoiceId: zraId(2), zraQrRef: qrRef(2), status: "Submitted", createdAt: "24 Feb 2026, 09:15", submittedAt: "24 Feb 2026, 09:20", validatedAt: null, description: "Cobalt — Kitwe → Dar es Salaam", truckId: "AF-102", route: "Kitwe → Dar es Salaam", attachments: [{ name: "POD_FQM_240226.pdf", type: "pdf", label: "POD", size: "2.1 MB" }, { name: "DN_FQM_240226.pdf", type: "pdf", label: "Delivery Note", size: "380 KB" }] },
  { id: "si-3", invoiceNumber: "SI-AFR-20260223-001", type: "SI", linkedRef: "J003", linkedRefType: "Job Card", counterparty: "Barrick Gold", amount: 9600, vat: 1536, vatRate: 16, totalWithVat: 11136, zraInvoiceId: zraId(3), zraQrRef: qrRef(3), status: "Validated", createdAt: "23 Feb 2026, 10:00", submittedAt: "23 Feb 2026, 10:05", validatedAt: "23 Feb 2026, 10:06", description: "Gold Ore — Solwezi → Lusaka", truckId: "AF-103", route: "Solwezi → Lusaka", attachments: [{ name: "POD_BarrickGold_230226.pdf", type: "pdf", label: "POD", size: "1.5 MB" }, { name: "DN_BarrickGold_230226.pdf", type: "pdf", label: "Delivery Note", size: "290 KB" }, { name: "WeighBridge_230226.pdf", type: "pdf", label: "Weighbridge Certificate", size: "180 KB" }] },
  { id: "si-4", invoiceNumber: "SI-AFR-20260224-003", type: "SI", linkedRef: "—", linkedRefType: "Job Card", counterparty: "Impala Terminals", amount: 10200, vat: 1632, vatRate: 16, totalWithVat: 11832, zraInvoiceId: zraId(4), zraQrRef: qrRef(4), status: "Draft", createdAt: "24 Feb 2026, 11:00", submittedAt: null, validatedAt: null, description: "Fuel — Lusaka → Chirundu", truckId: "AF-105", route: "Lusaka → Chirundu", attachments: [{ name: "POD_Impala_240226.pdf", type: "pdf", label: "POD", size: "950 KB" }] },
  { id: "si-5", invoiceNumber: "SI-AFR-20260222-001", type: "SI", linkedRef: "—", linkedRefType: "Job Card", counterparty: "Dangote Cement", amount: 6000, vat: 960, vatRate: 16, totalWithVat: 6960, zraInvoiceId: zraId(5), zraQrRef: qrRef(5), status: "Validated", createdAt: "22 Feb 2026, 14:00", submittedAt: "22 Feb 2026, 14:05", validatedAt: "22 Feb 2026, 14:06", description: "Cement — Kapiri Mposhi", truckId: "AF-107", route: "Kapiri Mposhi", attachments: [{ name: "POD_Dangote_220226.pdf", type: "pdf", label: "POD", size: "1.1 MB" }, { name: "DN_Dangote_220226.pdf", type: "pdf", label: "Delivery Note", size: "310 KB" }] },
  { id: "si-6", invoiceNumber: "SI-AFR-20260224-004", type: "SI", linkedRef: "—", linkedRefType: "Job Card", counterparty: "Nitrogen Chemicals", amount: 7200, vat: 1152, vatRate: 16, totalWithVat: 8352, zraInvoiceId: zraId(6), zraQrRef: qrRef(6), status: "Validated", createdAt: "24 Feb 2026, 15:00", submittedAt: "24 Feb 2026, 15:05", validatedAt: "24 Feb 2026, 15:06", description: "Fertilizer — Lusaka → Chipata", truckId: "AF-113", route: "Lusaka → Chipata", attachments: [{ name: "POD_Nitrogen_240226.pdf", type: "pdf", label: "POD", size: "1.3 MB" }] },
  { id: "si-7", invoiceNumber: "SI-AFR-20260223-002", type: "SI", linkedRef: "—", linkedRefType: "Job Card", counterparty: "Zambia Steel", amount: 7800, vat: 1248, vatRate: 16, totalWithVat: 9048, zraInvoiceId: zraId(7), zraQrRef: qrRef(7), status: "Submitted", createdAt: "23 Feb 2026, 16:30", submittedAt: "23 Feb 2026, 16:35", validatedAt: null, description: "Steel Coils — Lusaka → Mpika", truckId: "AF-109", route: "Lusaka → Mpika", attachments: [{ name: "POD_ZambiaSteel_230226.pdf", type: "pdf", label: "POD", size: "880 KB" }, { name: "Photo_SteelCoils_230226.zip", type: "zip", label: "Delivery Photos", size: "8.6 MB" }] },
  { id: "si-8", invoiceNumber: "SI-AFR-20260224-005", type: "SI", linkedRef: "—", linkedRefType: "Job Card", counterparty: "KCM Mining", amount: 9000, vat: 1440, vatRate: 16, totalWithVat: 10440, zraInvoiceId: zraId(8), zraQrRef: qrRef(8), status: "Validated", createdAt: "24 Feb 2026, 17:00", submittedAt: "24 Feb 2026, 17:05", validatedAt: "24 Feb 2026, 17:06", description: "Manganese — Kasumbalesa → Kitwe", truckId: "AF-111", route: "Kasumbalesa → Kitwe", attachments: [{ name: "POD_KCM_240226.pdf", type: "pdf", label: "POD", size: "1.6 MB" }, { name: "DN_KCM_240226.pdf", type: "pdf", label: "Delivery Note", size: "340 KB" }] },
  { id: "si-9", invoiceNumber: "SI-AFR-20260225-001", type: "SI", linkedRef: "—", linkedRefType: "Job Card", counterparty: "Chambishi Metals", amount: 11500, vat: 1840, vatRate: 16, totalWithVat: 13340, zraInvoiceId: zraId(9), zraQrRef: qrRef(9), status: "Validated", createdAt: "25 Feb 2026, 08:00", submittedAt: "25 Feb 2026, 08:05", validatedAt: "25 Feb 2026, 08:06", description: "Sulphuric Acid — Chambishi → Kitwe", truckId: "AF-114", route: "Chambishi → Kitwe", attachments: [{ name: "POD_Chambishi_250226.pdf", type: "pdf", label: "POD", size: "1.4 MB" }, { name: "HAZCHEM_Cert_250226.pdf", type: "pdf", label: "HAZCHEM Certificate", size: "620 KB" }] },
  { id: "si-10", invoiceNumber: "SI-AFR-20260225-002", type: "SI", linkedRef: "—", linkedRefType: "Job Card", counterparty: "Mopani Copper Mines", amount: 8800, vat: 1408, vatRate: 16, totalWithVat: 10208, zraInvoiceId: zraId(10), zraQrRef: qrRef(10), status: "Submitted", createdAt: "25 Feb 2026, 10:30", submittedAt: "25 Feb 2026, 10:35", validatedAt: null, description: "Phosphoric Acid — Ndola → Mufulira", truckId: "AF-119", route: "Ndola → Mufulira", attachments: [{ name: "POD_Mopani_250226.pdf", type: "pdf", label: "POD", size: "1.2 MB" }] },

  // Purchase Invoices (PI) — PI-{PREFIX}-{YYYYMMDD}-{SEQ}
  { id: "pi-1", invoiceNumber: "PI-AFR-20260220-001", type: "PI", linkedRef: "PO-2601", linkedRefType: "Purchase Order", counterparty: "Mega Spares", amount: 7000, vat: 1120, vatRate: 16, totalWithVat: 8120, zraInvoiceId: zraId(101), zraQrRef: qrRef(101), status: "Draft", createdAt: "20 Feb 2026, 09:00", submittedAt: null, validatedAt: null, description: "Engine overhaul parts — AF-104", truckId: "AF-104", supplierInvoiceNumber: "MS-INV-2026-0145", supplierVatNumber: "TPIN-1001234567", attachments: [{ name: "Invoice_MegaSpares_200226.pdf", type: "pdf", label: "Supplier Invoice", size: "520 KB" }, { name: "PO_MegaSpares_200226.pdf", type: "pdf", label: "Purchase Order", size: "180 KB" }, { name: "DC_MegaSpares_200226.pdf", type: "pdf", label: "Delivery Confirmation", size: "290 KB" }] },
  { id: "pi-2", invoiceNumber: "PI-AFR-20260218-001", type: "PI", linkedRef: "PO-2602", linkedRefType: "Purchase Order", counterparty: "Bulsho Parts", amount: 2300, vat: 368, vatRate: 16, totalWithVat: 2668, zraInvoiceId: zraId(102), zraQrRef: qrRef(102), status: "Validated", createdAt: "18 Feb 2026, 10:30", submittedAt: "18 Feb 2026, 10:35", validatedAt: "18 Feb 2026, 10:36", description: "Brake system repair — AF-102", truckId: "AF-102", supplierInvoiceNumber: "BP-2026-0087", supplierVatNumber: "TPIN-2001234567", attachments: [{ name: "Invoice_Bulsho_180226.pdf", type: "pdf", label: "Supplier Invoice", size: "440 KB" }, { name: "PO_Bulsho_180226.pdf", type: "pdf", label: "Purchase Order", size: "160 KB" }] },
  { id: "pi-3", invoiceNumber: "PI-AFR-20260212-001", type: "PI", linkedRef: "PO-2603", linkedRefType: "Purchase Order", counterparty: "LUALUA Spare Parts", amount: 8200, vat: 1312, vatRate: 16, totalWithVat: 9512, zraInvoiceId: zraId(103), zraQrRef: qrRef(103), status: "Validated", createdAt: "12 Feb 2026, 11:00", submittedAt: "12 Feb 2026, 11:05", validatedAt: "12 Feb 2026, 11:06", description: "Turbo replacement — AF-107", truckId: "AF-107", supplierInvoiceNumber: "LUA-INV-0342", supplierVatNumber: "TPIN-3001234567", attachments: [{ name: "Invoice_LUALUA_120226.pdf", type: "pdf", label: "Supplier Invoice", size: "380 KB" }, { name: "PO_LUALUA_120226.pdf", type: "pdf", label: "Purchase Order", size: "210 KB" }, { name: "DC_LUALUA_120226.pdf", type: "pdf", label: "Delivery Confirmation", size: "175 KB" }] },
  { id: "pi-4", invoiceNumber: "PI-AFR-20260216-001", type: "PI", linkedRef: "PO-2604", linkedRefType: "Purchase Order", counterparty: "Hybrid Spares", amount: 4950, vat: 792, vatRate: 16, totalWithVat: 5742, zraInvoiceId: zraId(104), zraQrRef: qrRef(104), status: "Submitted", createdAt: "16 Feb 2026, 14:00", submittedAt: "16 Feb 2026, 14:05", validatedAt: null, description: "Sulphuric Acid tanker valve service — AF-114", truckId: "AF-114", supplierInvoiceNumber: "HS-2026-0201", supplierVatNumber: "TPIN-4001234567", attachments: [{ name: "Invoice_Hybrid_160226.pdf", type: "pdf", label: "Supplier Invoice", size: "490 KB" }] },
  { id: "pi-5", invoiceNumber: "PI-AFR-20260215-001", type: "PI", linkedRef: "PO-2605", linkedRefType: "Purchase Order", counterparty: "Tyre Doctor", amount: 3080, vat: 492.8, vatRate: 16, totalWithVat: 3572.8, zraInvoiceId: zraId(105), zraQrRef: qrRef(105), status: "Submitted", createdAt: "15 Feb 2026, 08:45", submittedAt: "15 Feb 2026, 08:50", validatedAt: null, description: "Suspension repair — AF-108", truckId: "AF-108", supplierInvoiceNumber: "TD-INV-2026-055", supplierVatNumber: "TPIN-5001234567", attachments: [{ name: "Invoice_TyreDoctor_150226.pdf", type: "pdf", label: "Supplier Invoice", size: "310 KB" }, { name: "PO_TyreDoctor_150226.pdf", type: "pdf", label: "Purchase Order", size: "140 KB" }] },
  { id: "pi-6", invoiceNumber: "PI-AFR-20260217-001", type: "PI", linkedRef: "PO-2606", linkedRefType: "Purchase Order", counterparty: "MPK", amount: 3800, vat: 608, vatRate: 16, totalWithVat: 4408, zraInvoiceId: zraId(106), zraQrRef: qrRef(106), status: "Draft", createdAt: "17 Feb 2026, 13:15", submittedAt: null, validatedAt: null, description: "Injector service — AF-119", truckId: "AF-119", supplierInvoiceNumber: "MPK-2026-078", supplierVatNumber: "TPIN-6001234567", attachments: [{ name: "Invoice_MPK_170226.pdf", type: "pdf", label: "Supplier Invoice", size: "270 KB" }, { name: "DC_MPK_170226.pdf", type: "pdf", label: "Delivery Confirmation", size: "195 KB" }] },

  // Credit Notes (CN) — CN-{PREFIX}-{YYYYMMDD}-{SEQ}
  { id: "cn-1", invoiceNumber: "CN-AFR-20260223-001", type: "CN", linkedRef: "SI-AFR-20260222-001", linkedRefType: "Credit Adjustment", counterparty: "Dangote Cement", amount: 600, vat: 96, vatRate: 16, totalWithVat: 696, zraInvoiceId: zraId(201), zraQrRef: qrRef(201), status: "Validated", createdAt: "23 Feb 2026, 09:30", submittedAt: "23 Feb 2026, 09:35", validatedAt: "23 Feb 2026, 09:36", description: "Overcharge correction — 2t weight variance on Cement delivery", attachments: [{ name: "SI-AFR-20260222-001.pdf", type: "pdf", label: "Original Sales Invoice", size: "1.1 MB" }, { name: "CreditReason_DamagedGoods_230226.pdf", type: "pdf", label: "Reason for Credit", size: "420 KB" }, { name: "Email_Dangote_230226.eml", type: "eml", label: "Customer Approval Email", size: "85 KB" }] },
  { id: "cn-2", invoiceNumber: "CN-AFR-20260225-001", type: "CN", linkedRef: "SI-AFR-20260224-002", linkedRefType: "Credit Adjustment", counterparty: "FQM Mining", amount: 420, vat: 67.2, vatRate: 16, totalWithVat: 487.2, zraInvoiceId: zraId(202), zraQrRef: qrRef(202), status: "Submitted", createdAt: "25 Feb 2026, 11:00", submittedAt: "25 Feb 2026, 11:05", validatedAt: null, description: "Late delivery penalty credit — Cobalt shipment delayed 48h", attachments: [{ name: "SI-AFR-20260224-002.pdf", type: "pdf", label: "Original Sales Invoice", size: "2.1 MB" }, { name: "CreditReason_LatePenalty_250226.pdf", type: "pdf", label: "Reason for Credit", size: "350 KB" }] },

  // Debit Notes (DN) — DN-{PREFIX}-{YYYYMMDD}-{SEQ}
  { id: "dn-1", invoiceNumber: "DN-AFR-20260225-001", type: "DN", linkedRef: "SI-AFR-20260224-001", linkedRefType: "Debit Adjustment", counterparty: "ZamCopper Mining", amount: 1200, vat: 192, vatRate: 16, totalWithVat: 1392, zraInvoiceId: zraId(301), zraQrRef: qrRef(301), status: "Validated", createdAt: "25 Feb 2026, 14:00", submittedAt: "25 Feb 2026, 14:05", validatedAt: "25 Feb 2026, 14:06", description: "Demurrage charge — 24h delay at Nakonde border", attachments: [{ name: "SI-AFR-20260224-001.pdf", type: "pdf", label: "Original Sales Invoice", size: "1.8 MB" }, { name: "DebitReason_Demurrage_250226.pdf", type: "pdf", label: "Reason for Debit", size: "290 KB" }, { name: "Email_ZamCopper_250226.eml", type: "eml", label: "Supplier Communication", size: "92 KB" }] },
  { id: "dn-2", invoiceNumber: "DN-AFR-20260226-001", type: "DN", linkedRef: "SI-AFR-20260223-001", linkedRefType: "Debit Adjustment", counterparty: "Barrick Gold", amount: 800, vat: 128, vatRate: 16, totalWithVat: 928, zraInvoiceId: zraId(302), zraQrRef: qrRef(302), status: "Draft", createdAt: "26 Feb 2026, 10:00", submittedAt: null, validatedAt: null, description: "Additional escort security charge — Gold Ore high-value cargo", attachments: [{ name: "SI-AFR-20260223-001.pdf", type: "pdf", label: "Original Sales Invoice", size: "1.5 MB" }, { name: "DebitReason_ShortDelivery_260226.pdf", type: "pdf", label: "Reason for Debit", size: "310 KB" }] },
];

// ── AGGREGATE METRICS ──────────────────────────────────────
export const metrics = {
  grossRevenue: fleet.reduce((s, t) => s + t.revenue, 0),
  totalExpenses: fleet.reduce((s, t) => s + t.expenses, 0),
  get netProfit() { return this.grossRevenue - this.totalExpenses; },
  activeTrucks: 20,
  tripsCompleted: fleet.reduce((s, t) => s + t.trips, 0),
  commandEfficiency: 91,
  outstandingInvoices: invoices.filter(i => i.status !== "Paid").reduce((s, i) => s + i.balance, 0),
  outstandingExpenses: expenses.filter(e => e.status !== "Costed").reduce((s, e) => s + e.amount, 0),
};

// ── WORKSHOP FEED ──────────────────────────────────────────
export const workshopFeed = [
  { action: "Air Bellows x4 installed", truck: "AF-113", time: "4:10 PM", type: "parts" as const },
  { action: "Oil Filter x2 replaced", truck: "AF-103", time: "2:15 PM", type: "parts" as const },
  { action: "Brake Pads replaced", truck: "AF-102", time: "11:05 AM", type: "parts" as const },
  { action: "Cursor 13 Turbo serviced", truck: "AF-114", time: "10:30 AM", type: "parts" as const },
  { action: "Engine overhaul started", truck: "AF-104", time: "8:00 AM", type: "repair" as const },
  { action: "Invoice INV-2607 generated", truck: "AF-113", time: "3:45 PM", type: "finance" as const },
  { action: "POD uploaded", truck: "AF-101", time: "1:20 PM", type: "document" as const },
  { action: "Pre-dispatch signature", truck: "AF-113", time: "9:15 AM", type: "dispatch" as const },
];

export const openTasks = [
  { id: "POD-001", description: "Upload POD — INV-2602", truck: "AF-102", priority: "High" as const },
  { id: "POD-002", description: "Upload POD — INV-2604", truck: "AF-105", priority: "High" as const },
  { id: "SIG-001", description: "Pre-Dispatch signature", truck: "AF-113", priority: "Critical" as const },
  { id: "JC-004", description: "Close Job Card — engine", truck: "AF-104", priority: "High" as const },
  { id: "PO-005", description: "Cost PO — turbo service", truck: "AF-114", priority: "Medium" as const },
];

// ── JOB CARDS (Enterprise) ─────────────────────────────────
export type JobCardStatus = "Open" | "In Progress" | "Waiting for Parts" | "Completed" | "Cancelled";

export interface JobCardPart {
  name: string;
  poId: string;
  cost: number;
  vat: number;
  delivered: boolean;
}

export interface JobCardEvent {
  event: string;
  timestamp: string;
  user?: string;
}

export interface JobCard {
  id: string;
  truckId: string;
  issue: string;
  serviceType: string;
  description: string;
  status: JobCardStatus;
  assignedStaff: string;
  createdBy: string;
  createdDate: string;
  createdAt: string;
  closedAt: string | null;
  priority: "Critical" | "High" | "Medium" | "Low";
  parts: JobCardPart[];
  labourCost: number;
  labourType: "Internal" | "Freelancer" | "None";
  freelancerName?: string;
  freelancerRate?: number;
  freelancerHours?: number;
  freelancerRateType?: "hourly" | "fixed";
  linkedPOs: string[];
  linkedInvoiceSI: string | null;
  linkedInvoicesPI: string[];
  totalCost: number;
  vat: number;
  eventLog: JobCardEvent[];
}

export const jobCards: JobCard[] = [
  {
    id: "NXZ-260220-001", truckId: "AF-102", issue: "Engine overhaul", serviceType: "Engine", description: "Complete DC13 engine overhaul — pistons, rings, bearings, and gasket replacement. Turbo rebalanced.",
    status: "In Progress", assignedStaff: "Peter Lungu", createdBy: "Workshop Manager", createdDate: "Feb 20, 2026", createdAt: "Feb 20, 2026 08:00", closedAt: null, priority: "Critical",
    parts: [
      { name: "Piston Kit x6", poId: "PO-2601", cost: 5100, vat: 816, delivered: true },
      { name: "Main Bearing Set", poId: "PO-2601", cost: 1200, vat: 192, delivered: true },
      { name: "Gasket Set", poId: "PO-2601", cost: 650, vat: 104, delivered: true },
    ],
    labourCost: 0, labourType: "Internal", linkedPOs: ["PO-2601"], linkedInvoiceSI: null, linkedInvoicesPI: ["AL-PI-2026-000001"],
    totalCost: 6950, vat: 1112,
    eventLog: [
      { event: "Job card created", timestamp: "Feb 20, 08:00", user: "Workshop Manager" },
      { event: "PO-2601 created for engine parts", timestamp: "Feb 20, 08:30", user: "Workshop Manager" },
      { event: "Parts delivered — Mega Spares", timestamp: "Feb 21, 10:15", user: "Stores" },
      { event: "Engine teardown started", timestamp: "Feb 21, 11:00", user: "Peter Lungu" },
      { event: "Pistons and rings installed", timestamp: "Feb 22, 14:30", user: "Peter Lungu" },
    ],
  },
  {
    id: "NXZ-260222-002", truckId: "AF-101", issue: "Tyre replacement", serviceType: "Tyres", description: "Replace 6x drive axle tyres. Tread depth below 4mm threshold. Alignment check post-installation.",
    status: "Waiting for Parts", assignedStaff: "Moses Tembo", createdBy: "Transport Manager", createdDate: "Feb 22, 2026", createdAt: "Feb 22, 2026 09:15", closedAt: null, priority: "High",
    parts: [
      { name: "Drive Tyre 315/80R22.5 x6", poId: "PO003", cost: 5400, vat: 864, delivered: false },
    ],
    labourCost: 0, labourType: "Internal", linkedPOs: ["PO003"], linkedInvoiceSI: "AL-SI-2026-000001", linkedInvoicesPI: [],
    totalCost: 5400, vat: 864,
    eventLog: [
      { event: "Job card created", timestamp: "Feb 22, 09:15", user: "Transport Manager" },
      { event: "Tyre inspection completed — 6 below threshold", timestamp: "Feb 22, 10:00", user: "Moses Tembo" },
      { event: "PO003 created — Tyre Doctor", timestamp: "Feb 22, 10:30", user: "Workshop Manager" },
      { event: "Awaiting tyre delivery (ETA: Feb 26)", timestamp: "Feb 22, 10:35", user: "Stores" },
    ],
  },
  {
    id: "NXZ-260223-003", truckId: "AF-103", issue: "Trailer spring repair", serviceType: "Suspension", description: "Rear leaf spring cracked — replace both sides. Inspect U-bolts and shackle pins.",
    status: "In Progress", assignedStaff: "Grace Phiri", createdBy: "Workshop Manager", createdDate: "Feb 23, 2026", createdAt: "Feb 23, 2026 07:45", closedAt: null, priority: "Medium",
    parts: [
      { name: "Leaf Spring Set (Pair)", poId: "PO-EXT-001", cost: 1800, vat: 288, delivered: true },
      { name: "U-Bolt Kit x4", poId: "PO-EXT-001", cost: 320, vat: 51.2, delivered: true },
      { name: "Shackle Pin Set", poId: "PO-EXT-001", cost: 180, vat: 28.8, delivered: true },
    ],
    labourCost: 350, labourType: "Freelancer", freelancerName: "J. Mwanza (Freelance)", freelancerRate: 175, freelancerHours: 2, freelancerRateType: "hourly",
    linkedPOs: ["PO-EXT-001"], linkedInvoiceSI: "AL-SI-2026-000003", linkedInvoicesPI: ["AL-PI-2026-000007"],
    totalCost: 2650, vat: 424,
    eventLog: [
      { event: "Job card created", timestamp: "Feb 23, 07:45", user: "Workshop Manager" },
      { event: "Inspection — cracked leaf spring confirmed (both sides)", timestamp: "Feb 23, 08:15", user: "Grace Phiri" },
      { event: "External PO-EXT-001 created — LUALUA Spare Parts", timestamp: "Feb 23, 08:45", user: "Workshop Manager" },
      { event: "Parts delivered", timestamp: "Feb 23, 14:00", user: "Stores" },
      { event: "Freelancer J. Mwanza engaged for installation", timestamp: "Feb 23, 14:30", user: "Workshop Manager" },
      { event: "Left side spring replaced", timestamp: "Feb 23, 16:00", user: "J. Mwanza" },
    ],
  },
  {
    id: "NXZ-260224-004", truckId: "AF-104", issue: "Brake pads replacement", serviceType: "Braking", description: "Front and rear brake pads worn below minimum. Disc inspection required. EBS valve check.",
    status: "Open", assignedStaff: "Faith Tembo", createdBy: "Workshop Manager", createdDate: "Feb 24, 2026", createdAt: "Feb 24, 2026 08:30", closedAt: null, priority: "High",
    parts: [],
    labourCost: 0, labourType: "None", linkedPOs: [], linkedInvoiceSI: null, linkedInvoicesPI: [],
    totalCost: 0, vat: 0,
    eventLog: [
      { event: "Job card created", timestamp: "Feb 24, 08:30", user: "Workshop Manager" },
      { event: "Awaiting brake inspection", timestamp: "Feb 24, 08:35", user: "Faith Tembo" },
    ],
  },
  {
    id: "NXZ-260224-005", truckId: "AF-105", issue: "Scheduled service — 20,000km", serviceType: "Service", description: "Routine 20,000km service. Oil change, filters, fluid top-up, and general inspection.",
    status: "Open", assignedStaff: "Samuel Chisala", createdBy: "System (Auto)", createdDate: "Feb 24, 2026", createdAt: "Feb 24, 2026 06:00", closedAt: null, priority: "Medium",
    parts: [],
    labourCost: 0, labourType: "Internal", linkedPOs: [], linkedInvoiceSI: null, linkedInvoicesPI: [],
    totalCost: 0, vat: 0,
    eventLog: [
      { event: "Auto-generated: 20,000km service threshold reached", timestamp: "Feb 24, 06:00", user: "System" },
      { event: "Job card assigned to Samuel Chisala", timestamp: "Feb 24, 06:05", user: "Workshop Manager" },
    ],
  },
  {
    id: "NXZ-260210-006", truckId: "AF-107", issue: "Turbo replacement", serviceType: "Engine", description: "Cursor 13 turbo failure. Complete turbo unit replaced. Boost pressure test post-install.",
    status: "Completed", assignedStaff: "C. Tembo", createdBy: "Workshop Manager", createdDate: "Feb 10, 2026", createdAt: "Feb 10, 2026 07:30", closedAt: "Feb 12, 2026 16:45", priority: "Critical",
    parts: [
      { name: "Cursor 13 Turbo", poId: "PO-2603", cost: 8200, vat: 1312, delivered: true },
    ],
    labourCost: 0, labourType: "Internal", linkedPOs: ["PO-2603"], linkedInvoiceSI: "AL-SI-2026-000005", linkedInvoicesPI: ["AL-PI-2026-000003"],
    totalCost: 8200, vat: 1312,
    eventLog: [
      { event: "Job card created — turbo failure diagnosed", timestamp: "Feb 10, 07:30", user: "Workshop Manager" },
      { event: "PO-2603 created — LUALUA Spare Parts", timestamp: "Feb 10, 08:00", user: "Workshop Manager" },
      { event: "Turbo unit delivered", timestamp: "Feb 11, 09:30", user: "Stores" },
      { event: "Old turbo removed", timestamp: "Feb 11, 11:00", user: "C. Tembo" },
      { event: "New turbo installed", timestamp: "Feb 12, 14:00", user: "C. Tembo" },
      { event: "Boost pressure test — PASS (2.1 bar)", timestamp: "Feb 12, 15:30", user: "C. Tembo" },
      { event: "Job card closed", timestamp: "Feb 12, 16:45", user: "Workshop Manager" },
      { event: "SI invoice AL-SI-2026-000005 generated", timestamp: "Feb 12, 16:50", user: "System" },
    ],
  },
  {
    id: "NXZ-260213-007", truckId: "AF-108", issue: "Suspension overhaul", serviceType: "Suspension", description: "Rear air bellows failed. Replace all 4 bellows, shock absorbers, and ride height sensor calibration.",
    status: "Completed", assignedStaff: "S. Phiri", createdBy: "Workshop Manager", createdDate: "Feb 13, 2026", createdAt: "Feb 13, 2026 08:00", closedAt: "Feb 15, 2026 17:00", priority: "High",
    parts: [
      { name: "Air Bellows (Pair) x2", poId: "PO-2605", cost: 1780, vat: 284.8, delivered: true },
      { name: "Shock Absorber x2", poId: "PO-2605", cost: 1300, vat: 208, delivered: true },
    ],
    labourCost: 0, labourType: "Internal", linkedPOs: ["PO-2605"], linkedInvoiceSI: null, linkedInvoicesPI: ["AL-PI-2026-000005"],
    totalCost: 3080, vat: 492.8,
    eventLog: [
      { event: "Job card created — air bellows failure", timestamp: "Feb 13, 08:00", user: "Workshop Manager" },
      { event: "PO-2605 created — Tyre Doctor", timestamp: "Feb 13, 08:30", user: "Workshop Manager" },
      { event: "Parts delivered", timestamp: "Feb 14, 10:00", user: "Stores" },
      { event: "Bellows replaced (all 4)", timestamp: "Feb 15, 12:00", user: "S. Phiri" },
      { event: "Shock absorbers installed", timestamp: "Feb 15, 14:30", user: "S. Phiri" },
      { event: "Ride height calibration — PASS", timestamp: "Feb 15, 16:00", user: "S. Phiri" },
      { event: "Job card closed", timestamp: "Feb 15, 17:00", user: "Workshop Manager" },
    ],
  },
];

// ── WORKSHOP STAFF ─────────────────────────────────────────
export type WorkshopRole = "Mechanic" | "Electrician" | "Panel Beater" | "Air Man" | "Tyre Technician" | "Welder" | "Supervisor";

export interface WorkshopStaff {
  name: string;
  role: WorkshopRole;
  phone: string;
  status: "Available" | "On Job" | "Off Duty";
  currentJobId?: string;
}

export const workshopStaff: WorkshopStaff[] = [
  { name: "Peter Lungu", role: "Mechanic", phone: "+260 97 100 1001", status: "On Job", currentJobId: "NXZ-260220-001" },
  { name: "Moses Tembo", role: "Mechanic", phone: "+260 96 100 1002", status: "On Job", currentJobId: "NXZ-260222-002" },
  { name: "Faith Tembo", role: "Mechanic", phone: "+260 95 100 1003", status: "Available" },
  { name: "Samuel Chisala", role: "Mechanic", phone: "+260 97 100 1004", status: "Available" },
  { name: "C. Tembo", role: "Mechanic", phone: "+260 96 100 1005", status: "Available" },
  { name: "Grace Phiri", role: "Mechanic", phone: "+260 95 100 1006", status: "On Job", currentJobId: "NXZ-260223-003" },
  { name: "S. Phiri", role: "Mechanic", phone: "+260 97 100 1007", status: "Available" },
  { name: "David Kabwe", role: "Electrician", phone: "+260 96 200 2001", status: "Available" },
  { name: "Emmanuel Zulu", role: "Electrician", phone: "+260 95 200 2002", status: "On Job" },
  { name: "Jacob Mwila", role: "Panel Beater", phone: "+260 97 300 3001", status: "Available" },
  { name: "Isaac Bwalya", role: "Panel Beater", phone: "+260 96 300 3002", status: "Off Duty" },
  { name: "Daniel Kasongo", role: "Air Man", phone: "+260 95 400 4001", status: "Available" },
  { name: "Patrick Mubanga", role: "Air Man", phone: "+260 97 400 4002", status: "Available" },
  { name: "Joseph Chilufya", role: "Tyre Technician", phone: "+260 96 500 5001", status: "On Job" },
  { name: "Robert Mwansa", role: "Tyre Technician", phone: "+260 95 500 5002", status: "Available" },
  { name: "Michael Katongo", role: "Welder", phone: "+260 97 600 6001", status: "Available" },
  { name: "Francis Mpundu", role: "Welder", phone: "+260 96 600 6002", status: "Off Duty" },
  { name: "Bernard Chanda", role: "Supervisor", phone: "+260 95 700 7001", status: "Available" },
];

// ── SUPPLIERS ──────────────────────────────────────────────
export interface NexuzSupplier {
  name: string;
  category: "Spares" | "Tyres & Batteries" | "Fuel";
  status: "Active" | "On Hold" | "Blacklisted";
  paymentTerms: string;
  contact: string;
  phone: string;
  aging: { current: number; thirtyDay: number; sixtyPlus: number };
}

export const nexuzSuppliers: NexuzSupplier[] = [
  { name: "Mega Spares", category: "Spares", status: "Active", paymentTerms: "30 Days", contact: "James Mutale", phone: "+260 97 111 2222", aging: { current: 4500, thirtyDay: 2200, sixtyPlus: 0 } },
  { name: "Bulsho Parts", category: "Spares", status: "Active", paymentTerms: "14 Days", contact: "Hassan Omar", phone: "+260 96 333 4444", aging: { current: 3200, thirtyDay: 0, sixtyPlus: 0 } },
  { name: "LUALUA Spare Parts", category: "Spares", status: "Active", paymentTerms: "30 Days", contact: "Lucy Banda", phone: "+260 95 555 6666", aging: { current: 6800, thirtyDay: 3100, sixtyPlus: 1200 } },
  { name: "Hybrid Spares", category: "Spares", status: "On Hold", paymentTerms: "7 Days", contact: "Peter Kasonde", phone: "+260 97 777 8888", aging: { current: 0, thirtyDay: 0, sixtyPlus: 4500 } },
  { name: "Tyre Doctor", category: "Tyres & Batteries", status: "Active", paymentTerms: "14 Days", contact: "Mike Phiri", phone: "+260 96 999 0000", aging: { current: 8900, thirtyDay: 4200, sixtyPlus: 0 } },
  { name: "MPK", category: "Tyres & Batteries", status: "Active", paymentTerms: "30 Days", contact: "Martha Chisala", phone: "+260 95 111 3333", aging: { current: 5600, thirtyDay: 0, sixtyPlus: 0 } },
  { name: "Eco Petroleum", category: "Fuel", status: "Active", paymentTerms: "PO/Voucher", contact: "David Mulenga", phone: "+260 97 222 4444", aging: { current: 12000, thirtyDay: 5500, sixtyPlus: 0 } },
  { name: "Star Oil", category: "Fuel", status: "Active", paymentTerms: "PO/Voucher", contact: "Sarah Bwalya", phone: "+260 96 444 5555", aging: { current: 9800, thirtyDay: 3200, sixtyPlus: 0 } },
  { name: "Hass Petroleum", category: "Fuel", status: "Active", paymentTerms: "PO/Voucher", contact: "John Kapesa", phone: "+260 95 666 7777", aging: { current: 7500, thirtyDay: 0, sixtyPlus: 0 } },
  { name: "Alfa Petroleum", category: "Fuel", status: "Active", paymentTerms: "PO/Voucher", contact: "Grace Phiri", phone: "+260 97 888 9999", aging: { current: 4200, thirtyDay: 1800, sixtyPlus: 0 } },
  { name: "Mount Meru", category: "Fuel", status: "Active", paymentTerms: "PO/Voucher", contact: "Aminu Hassan", phone: "+260 96 000 1111", aging: { current: 6300, thirtyDay: 2100, sixtyPlus: 0 } },
];

// ── SUPPLIER POs / FUEL VOUCHERS ──────────────────────────
export interface SupplierPO {
  id: string;
  supplier: string;
  purpose: string;
  truckId?: string;
  status: "Pending" | "Approved" | "Completed";
  amount: number;
  date: string;
  createdAt: string;
}

export const supplierPOs: SupplierPO[] = [
  { id: "PO001", supplier: "Mega Spares", purpose: "Brake Pads for Job J001", truckId: "ABZ 1020 ZM", status: "Pending", amount: 700, date: "Feb 24, 2026", createdAt: "2026-02-24T08:15:00Z" },
  { id: "PO002", supplier: "Bulsho Parts", purpose: "Engine Oil for Job J003", truckId: "ABZ 1030 ZM", status: "Approved", amount: 450, date: "Feb 23, 2026", createdAt: "2026-02-23T10:42:00Z" },
  { id: "PO003", supplier: "Tyre Doctor", purpose: "6x Tyres for Job J002", truckId: "ABZ 1010 ZM", status: "Pending", amount: 5400, date: "Feb 24, 2026", createdAt: "2026-02-24T09:30:00Z" },
  { id: "LO007", supplier: "Eco Petroleum", purpose: "Fuel voucher for truck refill", truckId: "ABZ 1010 ZM", status: "Pending", amount: 4200, date: "Feb 24, 2026", createdAt: "2026-02-24T06:45:00Z" },
  { id: "LO008", supplier: "Star Oil", purpose: "Fuel voucher for truck refill", truckId: "ABZ 1020 ZM", status: "Pending", amount: 3800, date: "Feb 24, 2026", createdAt: "2026-02-24T07:10:00Z" },
  { id: "LO009", supplier: "Hass Petroleum", purpose: "Fuel voucher for truck refill", truckId: "ABZ 1030 ZM", status: "Pending", amount: 4500, date: "Feb 24, 2026", createdAt: "2026-02-24T05:55:00Z" },
  { id: "LO010", supplier: "Alfa Petroleum", purpose: "Fuel voucher for truck refill", truckId: "ABZ 1040 ZM", status: "Pending", amount: 3200, date: "Feb 24, 2026", createdAt: "2026-02-24T08:00:00Z" },
  { id: "LO011", supplier: "Mount Meru", purpose: "Fuel voucher for truck refill", truckId: "ABZ 1070 ZM", status: "Pending", amount: 5100, date: "Feb 24, 2026", createdAt: "2026-02-24T06:20:00Z" },
];

// ── PURCHASE LINE ITEMS (30-60-90) ─────────────────────────
export interface PurchaseLineItem {
  id: string;
  supplier: string;
  truckId: string;
  partName: string;
  serialNumber: string;
  cost: number;
  qty: number;
  date: string;
  agingBucket: "0-30" | "31-60" | "60+";
  poRef: string;
  jobCardRef?: string;
}

export const purchaseLineItems: PurchaseLineItem[] = [
  // 0-30 days (recent purchases)
  { id: "PLI-001", supplier: "Mega Spares", truckId: "ABZ 1020 ZM", partName: "Piston Kit x6", serialNumber: "PST-DC13-2026-001", cost: 5100, qty: 1, date: "Feb 20, 2026", agingBucket: "0-30", poRef: "PO-2601", jobCardRef: "NXZ-260220-001" },
  { id: "PLI-002", supplier: "Mega Spares", truckId: "ABZ 1020 ZM", partName: "Main Bearing Set", serialNumber: "BRG-DC13-2026-004", cost: 1200, qty: 1, date: "Feb 20, 2026", agingBucket: "0-30", poRef: "PO-2601", jobCardRef: "NXZ-260220-001" },
  { id: "PLI-003", supplier: "Mega Spares", truckId: "ABZ 1020 ZM", partName: "Gasket Set", serialNumber: "GSK-DC13-2026-007", cost: 650, qty: 1, date: "Feb 20, 2026", agingBucket: "0-30", poRef: "PO-2601", jobCardRef: "NXZ-260220-001" },
  { id: "PLI-004", supplier: "Tyre Doctor", truckId: "ABZ 1010 ZM", partName: "Drive Tyre 315/80R22.5", serialNumber: "TYR-315-2026-012", cost: 900, qty: 6, date: "Feb 24, 2026", agingBucket: "0-30", poRef: "PO003", jobCardRef: "NXZ-260222-002" },
  { id: "PLI-005", supplier: "Bulsho Parts", truckId: "ABZ 1030 ZM", partName: "Engine Oil 15W-40 (20L)", serialNumber: "OIL-15W40-2026-019", cost: 450, qty: 2, date: "Feb 23, 2026", agingBucket: "0-30", poRef: "PO002" },
  { id: "PLI-006", supplier: "LUALUA Spare Parts", truckId: "ABZ 1030 ZM", partName: "Leaf Spring Set (Pair)", serialNumber: "SPR-LS-2026-022", cost: 1800, qty: 1, date: "Feb 23, 2026", agingBucket: "0-30", poRef: "PO-EXT-001", jobCardRef: "NXZ-260223-003" },
  { id: "PLI-007", supplier: "LUALUA Spare Parts", truckId: "ABZ 1030 ZM", partName: "U-Bolt Kit", serialNumber: "UBT-KIT-2026-025", cost: 320, qty: 4, date: "Feb 23, 2026", agingBucket: "0-30", poRef: "PO-EXT-001", jobCardRef: "NXZ-260223-003" },
  { id: "PLI-008", supplier: "LUALUA Spare Parts", truckId: "ABZ 1030 ZM", partName: "Shackle Pin Set", serialNumber: "SHK-PIN-2026-028", cost: 180, qty: 1, date: "Feb 23, 2026", agingBucket: "0-30", poRef: "PO-EXT-001", jobCardRef: "NXZ-260223-003" },
  { id: "PLI-009", supplier: "MPK", truckId: "ABZ 1130 ZM", partName: "Air Bellows (Pair)", serialNumber: "ABW-OM471-2026-031", cost: 1780, qty: 2, date: "Feb 14, 2026", agingBucket: "0-30", poRef: "PO-2606" },
  { id: "PLI-010", supplier: "Mega Spares", truckId: "ABZ 1020 ZM", partName: "Brake Pad Set (Front)", serialNumber: "BRK-FRT-2026-034", cost: 700, qty: 1, date: "Feb 24, 2026", agingBucket: "0-30", poRef: "PO001" },
  { id: "PLI-011", supplier: "Bulsho Parts", truckId: "ABZ 1060 ZM", partName: "Air Filter Element", serialNumber: "AFL-OM471-2026-037", cost: 280, qty: 2, date: "Feb 18, 2026", agingBucket: "0-30", poRef: "PO-2608" },
  { id: "PLI-012", supplier: "Tyre Doctor", truckId: "ABZ 1080 ZM", partName: "Shock Absorber", serialNumber: "SHK-C13-2026-040", cost: 650, qty: 2, date: "Feb 15, 2026", agingBucket: "0-30", poRef: "PO-2605" },

  // 31-60 days
  { id: "PLI-013", supplier: "LUALUA Spare Parts", truckId: "ABZ 1070 ZM", partName: "Cursor 13 Turbo", serialNumber: "TRB-I-C13-2026-043", cost: 8200, qty: 1, date: "Jan 28, 2026", agingBucket: "31-60", poRef: "PO-2603", jobCardRef: "NXZ-260210-006" },
  { id: "PLI-014", supplier: "Mega Spares", truckId: "ABZ 1040 ZM", partName: "Fuel Injector Nozzle", serialNumber: "INJ-DC13-2026-046", cost: 1100, qty: 4, date: "Jan 22, 2026", agingBucket: "31-60", poRef: "PO-2609" },
  { id: "PLI-015", supplier: "Tyre Doctor", truckId: "ABZ 1100 ZM", partName: "Steer Tyre 315/70R22.5", serialNumber: "TYR-STR-2026-049", cost: 1050, qty: 2, date: "Jan 20, 2026", agingBucket: "31-60", poRef: "PO-2610" },
  { id: "PLI-016", supplier: "Bulsho Parts", truckId: "ABZ 1090 ZM", partName: "Turbo Actuator", serialNumber: "TAC-D13-2026-052", cost: 1850, qty: 1, date: "Jan 15, 2026", agingBucket: "31-60", poRef: "PO-2611" },
  { id: "PLI-017", supplier: "MPK", truckId: "ABZ 1120 ZM", partName: "Battery 12V 200Ah", serialNumber: "BAT-200-2026-055", cost: 680, qty: 2, date: "Jan 25, 2026", agingBucket: "31-60", poRef: "PO-2612" },
  { id: "PLI-018", supplier: "LUALUA Spare Parts", truckId: "ABZ 1110 ZM", partName: "Clutch Plate", serialNumber: "CLT-FH13-2026-058", cost: 2400, qty: 1, date: "Jan 18, 2026", agingBucket: "31-60", poRef: "PO-2613" },
  { id: "PLI-019", supplier: "Tyre Doctor", truckId: "ABZ 1050 ZM", partName: "Wheel Bearing Hub", serialNumber: "WBH-ACT-2026-061", cost: 1200, qty: 2, date: "Jan 12, 2026", agingBucket: "31-60", poRef: "PO-2614" },

  // 60+ days
  { id: "PLI-020", supplier: "Hybrid Spares", truckId: "ABZ 1140 ZM", partName: "Cursor 13 Injector Pump", serialNumber: "INP-C13-2025-064", cost: 4500, qty: 1, date: "Dec 28, 2025", agingBucket: "60+", poRef: "PO-2604" },
  { id: "PLI-021", supplier: "LUALUA Spare Parts", truckId: "ABZ 1040 ZM", partName: "Flywheel Housing", serialNumber: "FLW-DC13-2025-067", cost: 3200, qty: 1, date: "Dec 15, 2025", agingBucket: "60+", poRef: "PO-2615" },
  { id: "PLI-022", supplier: "Hybrid Spares", truckId: "ABZ 1080 ZM", partName: "EBS Valve Assembly", serialNumber: "EBS-C13-2025-070", cost: 1800, qty: 1, date: "Dec 20, 2025", agingBucket: "60+", poRef: "PO-2616" },
  { id: "PLI-023", supplier: "LUALUA Spare Parts", truckId: "ABZ 1120 ZM", partName: "Alternator 28V 120A", serialNumber: "ALT-28V-2025-073", cost: 1500, qty: 1, date: "Dec 10, 2025", agingBucket: "60+", poRef: "PO-2617" },

  // Fuel suppliers — 0-30 days
  { id: "PLI-024", supplier: "Eco Petroleum", truckId: "ABZ 1010 ZM", partName: "Diesel 50ppm (500L)", serialNumber: "FV-ECO-2026-001", cost: 4200, qty: 500, date: "Feb 22, 2026", agingBucket: "0-30", poRef: "LO007" },
  { id: "PLI-025", supplier: "Eco Petroleum", truckId: "ABZ 1050 ZM", partName: "Diesel 50ppm (400L)", serialNumber: "FV-ECO-2026-002", cost: 3360, qty: 400, date: "Feb 18, 2026", agingBucket: "0-30", poRef: "LO-2620" },
  { id: "PLI-026", supplier: "Eco Petroleum", truckId: "ABZ 1090 ZM", partName: "Diesel 50ppm (350L)", serialNumber: "FV-ECO-2026-003", cost: 2940, qty: 350, date: "Feb 15, 2026", agingBucket: "0-30", poRef: "LO-2621" },
  { id: "PLI-027", supplier: "Star Oil", truckId: "ABZ 1020 ZM", partName: "Diesel 50ppm (450L)", serialNumber: "FV-STO-2026-001", cost: 3800, qty: 450, date: "Feb 21, 2026", agingBucket: "0-30", poRef: "LO008" },
  { id: "PLI-028", supplier: "Star Oil", truckId: "ABZ 1060 ZM", partName: "Diesel 50ppm (380L)", serialNumber: "FV-STO-2026-002", cost: 3192, qty: 380, date: "Feb 17, 2026", agingBucket: "0-30", poRef: "LO-2622" },
  { id: "PLI-029", supplier: "Hass Petroleum", truckId: "ABZ 1030 ZM", partName: "Diesel 50ppm (500L)", serialNumber: "FV-HAS-2026-001", cost: 4500, qty: 500, date: "Feb 20, 2026", agingBucket: "0-30", poRef: "LO009" },
  { id: "PLI-030", supplier: "Hass Petroleum", truckId: "ABZ 1100 ZM", partName: "Diesel 50ppm (300L)", serialNumber: "FV-HAS-2026-002", cost: 2700, qty: 300, date: "Feb 16, 2026", agingBucket: "0-30", poRef: "LO-2623" },
  { id: "PLI-031", supplier: "Alfa Petroleum", truckId: "ABZ 1040 ZM", partName: "Diesel 50ppm (380L)", serialNumber: "FV-ALF-2026-001", cost: 3200, qty: 380, date: "Feb 19, 2026", agingBucket: "0-30", poRef: "LO010" },
  { id: "PLI-032", supplier: "Alfa Petroleum", truckId: "ABZ 1080 ZM", partName: "Diesel 50ppm (250L)", serialNumber: "FV-ALF-2026-002", cost: 2100, qty: 250, date: "Feb 14, 2026", agingBucket: "0-30", poRef: "LO-2624" },
  { id: "PLI-033", supplier: "Mount Meru", truckId: "ABZ 1070 ZM", partName: "Diesel 50ppm (600L)", serialNumber: "FV-MMR-2026-001", cost: 5100, qty: 600, date: "Feb 23, 2026", agingBucket: "0-30", poRef: "LO011" },
  { id: "PLI-034", supplier: "Mount Meru", truckId: "ABZ 1110 ZM", partName: "Diesel 50ppm (350L)", serialNumber: "FV-MMR-2026-002", cost: 2940, qty: 350, date: "Feb 16, 2026", agingBucket: "0-30", poRef: "LO-2625" },

  // Fuel suppliers — 31-60 days
  { id: "PLI-035", supplier: "Eco Petroleum", truckId: "ABZ 1130 ZM", partName: "Diesel 50ppm (420L)", serialNumber: "FV-ECO-2026-004", cost: 3528, qty: 420, date: "Jan 22, 2026", agingBucket: "31-60", poRef: "LO-2626" },
  { id: "PLI-036", supplier: "Star Oil", truckId: "ABZ 1120 ZM", partName: "Diesel 50ppm (500L)", serialNumber: "FV-STO-2026-003", cost: 4200, qty: 500, date: "Jan 18, 2026", agingBucket: "31-60", poRef: "LO-2627" },
  { id: "PLI-037", supplier: "Hass Petroleum", truckId: "ABZ 1140 ZM", partName: "Diesel 50ppm (400L)", serialNumber: "FV-HAS-2026-003", cost: 3360, qty: 400, date: "Jan 25, 2026", agingBucket: "31-60", poRef: "LO-2628" },
  { id: "PLI-038", supplier: "Alfa Petroleum", truckId: "ABZ 1010 ZM", partName: "Diesel 50ppm (300L)", serialNumber: "FV-ALF-2026-003", cost: 2520, qty: 300, date: "Jan 20, 2026", agingBucket: "31-60", poRef: "LO-2629" },
  { id: "PLI-039", supplier: "Mount Meru", truckId: "ABZ 1050 ZM", partName: "Diesel 50ppm (450L)", serialNumber: "FV-MMR-2026-003", cost: 3780, qty: 450, date: "Jan 15, 2026", agingBucket: "31-60", poRef: "LO-2630" },
];
