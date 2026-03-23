import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { fleet as demoFleet, drivers as demoDrivers, jobCards as demoJobCards, loadingOrders as demoLoadingOrders, zraInvoices as demoInvoices, metrics as demoMetrics, type TruckProfile, type DriverProfile, type ServiceRecord, type ComplianceDoc, type JobCard, type JobCardPart, type JobCardEvent, type LoadingOrder, type ZRAInvoice, type ZRAInvoiceType, type ZRAInvoiceStatus, type DocumentAttachment } from "@/data/fleetData";

// Default compliance for trucks without specific overrides
const defaultCompliance: ComplianceDoc[] = [
  { type: "Road Tax", expiry: "Jun 30, 2026", status: "Valid", daysLeft: 123 },
  { type: "Insurance", expiry: "Dec 31, 2026", status: "Valid", daysLeft: 307 },
  { type: "Fitness", expiry: "Sep 15, 2026", status: "Valid", daysLeft: 200 },
  { type: "COMESA", expiry: "Aug 1, 2026", status: "Valid", daysLeft: 155 },
];

const serviceDueCompliance: ComplianceDoc[] = [
  { type: "Road Tax", expiry: "Mar 15, 2026", status: "Expiring", daysLeft: 16 },
  { type: "Insurance", expiry: "Mar 28, 2026", status: "Expiring", daysLeft: 29 },
  { type: "Fitness", expiry: "Feb 28, 2026", status: "Expired", daysLeft: -1 },
  { type: "COMESA", expiry: "Apr 10, 2026", status: "Valid", daysLeft: 42 },
];

const defaultServiceHistory: ServiceRecord[] = [
  { date: "Feb 8, 2026", type: "Scheduled Service", description: "Routine maintenance. Oil & filters.", cost: 750, mechanic: "B. Mwanza", status: "Completed" },
  { date: "Jan 10, 2026", type: "Tyre Inspection", description: "All tyres inspected. Pressure adjusted.", cost: 0, mechanic: "S. Phiri", status: "Completed" },
];

type DbTruck = {
  id: string;
  company_id: string;
  internal_id: string;
  plate: string;
  make: string;
  model: string;
  year: number;
  status: string;
  step_index: number;
  mileage: string;
  fuel_level: number;
  condition: string;
  next_service: string | null;
  revenue: number;
  expenses: number;
  trips_count: number;
  current_route: string | null;
  cargo: string | null;
  tonnage: number;
  client_name: string | null;
  eta: string | null;
  job_cards_count: number;
  open_pos: number;
  last_repair: string | null;
  tyre_serial: string | null;
  turbo_serial: string | null;
  injector_serial: string | null;
  alternator_serial: string | null;
  image_index: number;
  return_empty: boolean;
};

type DbDriver = {
  id: string;
  company_id: string;
  short_name: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  nrc: string | null;
  image_index: number;
  truck_id: string | null;
  rating: number;
  status: string;
  salary: number;
  napsa: number;
  nhima: number;
  deductions: number;
  trips_count: number;
  license_class: string | null;
  license_expiry: string | null;
  joined_date: string | null;
};

function mapTruck(t: DbTruck, driverName: string, driverIndex: number): TruckProfile {
  return {
    id: t.internal_id,
    plate: t.plate,
    make: t.make,
    model: t.model,
    year: t.year,
    imageIndex: t.image_index,
    status: t.status as TruckProfile["status"],
    stepIndex: t.step_index,
    driver: driverName,
    driverIndex,
    mileage: t.mileage,
    fuel: t.fuel_level,
    condition: t.condition as TruckProfile["condition"],
    nextService: t.next_service || "",
    revenue: Number(t.revenue),
    expenses: Number(t.expenses),
    trips: t.trips_count,
    currentRoute: t.current_route || "—",
    cargo: t.cargo || "—",
    tonnage: Number(t.tonnage),
    client: t.client_name || "—",
    eta: t.eta || "—",
    jobCards: t.job_cards_count,
    openPOs: t.open_pos,
    lastRepair: t.last_repair || "None",
    tyreSerial: t.tyre_serial || "",
    turboSerial: t.turbo_serial || "",
    injectorSerial: t.injector_serial || "",
    alternatorSerial: t.alternator_serial || "",
    serviceHistory: defaultServiceHistory,
    compliance: t.condition === "Service Due" ? serviceDueCompliance : defaultCompliance,
    returnEmpty: t.return_empty,
  };
}

function mapDriver(d: DbDriver, truckInternalId: string): DriverProfile {
  return {
    name: d.short_name,
    fullName: d.full_name,
    phone: d.phone || "—",
    email: d.email || "—",
    nrc: d.nrc || "—",
    imageIndex: d.image_index,
    truck: truckInternalId,
    rating: Number(d.rating),
    status: d.status as DriverProfile["status"],
    salary: Number(d.salary),
    napsa: Number(d.napsa),
    nhima: Number(d.nhima),
    deductions: Number(d.deductions),
    trips: d.trips_count,
    license: d.license_class || "—",
    licenseExpiry: d.license_expiry || "—",
    joined: d.joined_date || "—",
  };
}

function formatDate(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function formatDateEU(ts: string): string {
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleString("en-GB", { month: "short" })} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function useFleetData() {
  const { user } = useAuth();
  // Demo ONLY when no authenticated user AND demo flag is set
  const isDemoSession = !user && typeof window !== "undefined" && localStorage.getItem("nexuz-demo") === "true";

  const { data: dbTrucks = [], isLoading: trucksLoading } = useQuery({
    queryKey: ["fleet_trucks"],
    enabled: !isDemoSession,
    queryFn: async () => {
      return await api.listTrucks() as DbTruck[];
    },
  });

  const { data: dbDrivers = [], isLoading: driversLoading } = useQuery({
    queryKey: ["fleet_drivers"],
    enabled: !isDemoSession,
    queryFn: async () => {
      return await api.listDrivers() as DbDriver[];
    },
  });

  const { data: dbJobCards = [], isLoading: jobCardsLoading } = useQuery({
    queryKey: ["fleet_job_cards"],
    enabled: !isDemoSession,
    queryFn: async () => {
      return await api.listJobCards();
    },
  });

  const { data: dbLoadingOrders = [], isLoading: loadingOrdersLoading } = useQuery({
    queryKey: ["fleet_loading_orders"],
    enabled: !isDemoSession,
    queryFn: async () => {
      return await api.listLoadingOrders();
    },
  });

  const { data: dbInvoices = [], isLoading: invoicesLoading } = useQuery({
    queryKey: ["fleet_invoices"],
    enabled: !isDemoSession,
    queryFn: async () => {
      return await api.listInvoices();
    },
  });

  if (isDemoSession) {
    return {
      fleet: demoFleet,
      drivers: demoDrivers,
      jobCards: demoJobCards,
      loadingOrders: demoLoadingOrders,
      invoices: demoInvoices,
      metrics: demoMetrics,
      isLoading: false,
      dbTrucks: [],
      dbDrivers: [],
    };
  }

  // Build truck→driver map
  const truckIdToDriver = new Map<string, DbDriver>();
  dbDrivers.forEach(d => {
    if (d.truck_id) {
      truckIdToDriver.set(d.truck_id, d);
    }
  });

  // Build truck uuid→internal_id map
  const truckUuidToInternal = new Map<string, string>();
  dbTrucks.forEach(t => truckUuidToInternal.set(t.id, t.internal_id));

  const fleet: TruckProfile[] = dbTrucks.map((t, i) => {
    const driver = truckIdToDriver.get(t.id);
    return mapTruck(t, driver?.full_name || "Unassigned", driver?.image_index ?? i % 5);
  });

  const drivers: DriverProfile[] = dbDrivers.map(d => {
    const truckInternal = d.truck_id ? truckUuidToInternal.get(d.truck_id) || "—" : "—";
    return mapDriver(d, truckInternal);
  });

  // Map job cards from DB to UI interface
  const jobCards: JobCard[] = dbJobCards.map(jc => {
    const truckInternal = jc.truck_id ? truckUuidToInternal.get(jc.truck_id) || jc.truck_id : "—";
    const parts = (jc.parts as any[] || []).map((p: any): JobCardPart => ({
      name: p.name || "",
      poId: p.poId || "",
      cost: Number(p.cost || 0),
      vat: Number(p.vat || 0),
      delivered: p.delivered ?? false,
    }));
    const eventLog = (jc.event_log as any[] || []).map((e: any): JobCardEvent => ({
      event: e.event || "",
      timestamp: e.timestamp || "",
      user: e.user,
    }));
    return {
      id: jc.serial_number,
      truckId: truckInternal,
      issue: jc.issue,
      serviceType: jc.service_type,
      description: jc.description || jc.issue,
      status: jc.status as JobCard["status"],
      assignedStaff: jc.assigned_staff || "Unassigned",
      createdBy: jc.created_by,
      createdDate: formatDate(jc.created_at),
      createdAt: formatTimestamp(jc.created_at),
      closedAt: jc.closed_at ? formatTimestamp(jc.closed_at) : null,
      priority: jc.priority as JobCard["priority"],
      parts,
      labourCost: Number(jc.labour_cost),
      labourType: jc.labour_type as JobCard["labourType"],
      freelancerName: jc.freelancer_name || undefined,
      freelancerRate: jc.freelancer_rate ? Number(jc.freelancer_rate) : undefined,
      freelancerHours: jc.freelancer_hours ? Number(jc.freelancer_hours) : undefined,
      linkedPOs: jc.linked_pos || [],
      linkedInvoiceSI: null,
      linkedInvoicesPI: [],
      totalCost: Number(jc.total_cost),
      vat: Number(jc.vat),
      eventLog,
    };
  });

  // Map loading orders from DB to UI interface
  const loadingOrders: LoadingOrder[] = dbLoadingOrders.map(lo => ({
    id: lo.order_number,
    date: lo.order_date,
    trucks: lo.truck_ids || [],
    client: lo.client_name,
    cargo: lo.cargo,
    tonnage: Number(lo.tonnage),
    route: lo.route,
    status: lo.status as LoadingOrder["status"],
    createdBy: lo.created_by,
  }));

  // Map invoices from DB to UI interface
  const invoices: ZRAInvoice[] = dbInvoices.map(inv => ({
    id: inv.id,
    invoiceNumber: inv.invoice_number,
    type: inv.type as ZRAInvoiceType,
    linkedRef: inv.linked_ref,
    linkedRefType: inv.linked_ref_type as ZRAInvoice["linkedRefType"],
    counterparty: inv.counterparty,
    amount: Number(inv.amount),
    vat: Number(inv.vat),
    vatRate: Number(inv.vat_rate),
    totalWithVat: Number(inv.total_with_vat),
    zraInvoiceId: inv.zra_invoice_id,
    zraQrRef: inv.zra_qr_ref,
    status: inv.status as ZRAInvoiceStatus,
    createdAt: formatDateEU(inv.created_at),
    submittedAt: inv.submitted_at ? formatDateEU(inv.submitted_at) : null,
    validatedAt: inv.validated_at ? formatDateEU(inv.validated_at) : null,
    description: inv.description,
    truckId: inv.truck_id || undefined,
    route: inv.route || undefined,
    supplierInvoiceNumber: inv.supplier_invoice_number || undefined,
    supplierVatNumber: inv.supplier_vat_number || undefined,
    attachments: (inv.attachments as any[] || []).map((a: any): DocumentAttachment => ({
      name: a.name || "",
      type: a.type || "pdf",
      label: a.label || "",
      size: a.size || "",
    })),
  }));

  // Compute metrics from live data
  const grossRevenue = fleet.reduce((s, t) => s + t.revenue, 0);
  const totalExpenses = fleet.reduce((s, t) => s + t.expenses, 0);
  const netProfit = grossRevenue - totalExpenses;
  const activeTrucks = fleet.filter(t => t.status !== "Waiting for Order" && t.status !== "Maintenance Reset").length;
  const tripsCompleted = fleet.reduce((s, t) => s + t.trips, 0);

  const metrics = {
    grossRevenue,
    totalExpenses,
    netProfit,
    activeTrucks,
    tripsCompleted,
    commandEfficiency: fleet.length > 0 ? Math.round((activeTrucks / fleet.length) * 100) : 0,
  };

  return {
    fleet,
    drivers,
    jobCards,
    loadingOrders,
    invoices,
    metrics,
    isLoading: trucksLoading || driversLoading || jobCardsLoading || loadingOrdersLoading || invoicesLoading,
    dbTrucks,
    dbDrivers,
  };
}
