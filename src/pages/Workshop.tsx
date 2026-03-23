import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { workshopStaff, purchaseOrders, type JobCard, type JobCardStatus, type WorkshopRole, type PurchaseOrder } from "@/data/fleetData";
import { useFleetData } from "@/hooks/useFleetData";
import {
  Wrench, AlertTriangle, CheckCircle, Clock, Search, Plus, X,
  User, Truck, ExternalLink, Package, FileText, Shield, QrCode,
  Activity, DollarSign, ChevronRight, Upload, ArrowRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const statusStyles: Record<JobCardStatus, { bg: string; text: string; icon: React.ElementType }> = {
  "Open": { bg: "bg-nexuz-red/15 border-nexuz-red/20", text: "text-nexuz-red", icon: AlertTriangle },
  "In Progress": { bg: "bg-nexuz-amber/15 border-nexuz-amber/20", text: "text-nexuz-amber", icon: Activity },
  "Waiting for Parts": { bg: "bg-nexuz-purple/15 border-nexuz-purple/20", text: "text-nexuz-purple", icon: Package },
  "Completed": { bg: "bg-nexuz-green/15 border-nexuz-green/20", text: "text-nexuz-green", icon: CheckCircle },
  "Cancelled": { bg: "bg-muted", text: "text-muted-foreground", icon: X },
};

const priorityColors: Record<string, { bg: string; text: string }> = {
  Critical: { bg: "bg-nexuz-red/20", text: "text-nexuz-red" },
  High: { bg: "bg-nexuz-amber/20", text: "text-nexuz-amber" },
  Medium: { bg: "bg-primary/20", text: "text-primary" },
  Low: { bg: "bg-muted", text: "text-muted-foreground" },
};

const Workshop = () => {
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { maskTruckId, maskText, config } = useCompany();
  const { t } = useLanguage();
  const { toast } = useToast();
  const { fleet, jobCards: liveJobCards } = useFleetData();

  const [workshopTab, setWorkshopTab] = useState<"jobcards" | "purchaseorders">("jobcards");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<JobCardStatus | "All">("All");
  const [selectedJob, setSelectedJob] = useState<JobCard | null>(null);
  const [localJobCards, setLocalJobCards] = useState<JobCard[]>([]);
  const [jcSynced, setJcSynced] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [localPOs, setLocalPOs] = useState<PurchaseOrder[]>(purchaseOrders);

  useEffect(() => {
    if (liveJobCards.length > 0 && !jcSynced) {
      setLocalJobCards(liveJobCards);
      setJcSynced(true);
    }
  }, [liveJobCards, jcSynced]);

  // PO creation state
  const [showCreatePO, setShowCreatePO] = useState(false);
  const [poTruckId, setPoTruckId] = useState("");
  const [poJobCardId, setPoJobCardId] = useState("");
  const [poDesc, setPoDesc] = useState("");
  const [poItems, setPoItems] = useState([{ name: "", qty: 1, price: 0 }]);
  const [poSearch, setPoSearch] = useState("");
  const [poStatusFilter, setPoStatusFilter] = useState<PurchaseOrder["status"] | "All">("All");

  // Create Job Card form state
  const [newTruckId, setNewTruckId] = useState("");
  const [newServiceType, setNewServiceType] = useState("");
  const [newIssue, setNewIssue] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<"Critical" | "High" | "Medium" | "Low">("Medium");
  const [newStaffId, setNewStaffId] = useState("");
  const [newLabourType, setNewLabourType] = useState<"Internal" | "Freelancer">("Internal");
  const [newFreelancerName, setNewFreelancerName] = useState("");
  const [newFreelancerRate, setNewFreelancerRate] = useState(0);
  const [newFreelancerHours, setNewFreelancerHours] = useState(0);
  const [newFreelancerRateType, setNewFreelancerRateType] = useState<"hourly" | "fixed">("hourly");

  const filtered = useMemo(() => {
    return localJobCards.filter(jc => {
      const matchStatus = statusFilter === "All" || jc.status === statusFilter;
      if (!matchStatus) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      const truck = fleet.find(t => t.id === jc.truckId);
      return (
        jc.id.toLowerCase().includes(q) ||
        jc.truckId.toLowerCase().includes(q) ||
        jc.issue.toLowerCase().includes(q) ||
        jc.serviceType.toLowerCase().includes(q) ||
        jc.assignedStaff.toLowerCase().includes(q) ||
        truck?.plate.toLowerCase().includes(q)
      );
    });
  }, [search, statusFilter, localJobCards]);

  const openCount = localJobCards.filter(j => j.status === "Open").length;
  const inProgressCount = localJobCards.filter(j => ["In Progress", "Waiting for Parts"].includes(j.status)).length;
  const completedCount = localJobCards.filter(j => j.status === "Completed").length;
  const totalPartsCost = localJobCards.reduce((s, j) => s + j.parts.reduce((ps, p) => ps + p.cost, 0), 0);

  const resetCreateForm = () => {
    setNewTruckId("");
    setNewServiceType("");
    setNewIssue("");
    setNewDescription("");
    setNewPriority("Medium");
    setNewStaffId("");
    setNewLabourType("Internal");
    setNewFreelancerName("");
    setNewFreelancerRate(0);
    setNewFreelancerHours(0);
    setNewFreelancerRateType("hourly");
  };

  const selectedStaff = workshopStaff.find(s => s.name === newStaffId);

  const handleCreateJobCard = () => {
    if (!newTruckId || !newIssue || !newServiceType || !newStaffId) {
      toast({ title: "Missing Fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    const staff = workshopStaff.find(s => s.name === newStaffId);
    const now = new Date();
    const dateCode = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    // Daily sequence: count job cards created today + 1
    const todayCards = localJobCards.filter(jc => jc.id.includes(`-${dateCode}-`));
    const seq = String(todayCards.length + 1).padStart(3, "0");
    const nextId = `${config.fleetPrefix}-${dateCode}-${seq}`;
    const timestamp = now.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
    const dateOnly = now.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric" });

    const labourCost = newLabourType === "Freelancer"
      ? (newFreelancerRateType === "hourly" ? newFreelancerRate * newFreelancerHours : newFreelancerRate)
      : 0;

    const newCard: JobCard = {
      id: nextId,
      truckId: newTruckId,
      issue: newIssue,
      serviceType: newServiceType,
      description: newDescription || newIssue,
      status: "Open",
      assignedStaff: staff ? `${staff.name} (${staff.role})` : newStaffId,
      createdBy: role,
      createdDate: dateOnly,
      createdAt: timestamp,
      closedAt: null,
      priority: newPriority,
      parts: [],
      labourCost,
      labourType: newLabourType,
      ...(newLabourType === "Freelancer" && {
        freelancerName: newFreelancerName,
        freelancerRate: newFreelancerRate,
        freelancerHours: newFreelancerHours,
        freelancerRateType: newFreelancerRateType,
      }),
      linkedPOs: [],
      linkedInvoiceSI: null,
      linkedInvoicesPI: [],
      totalCost: 0,
      vat: 0,
      eventLog: [
        { event: "Job card created", timestamp: timestamp.split(",").slice(0, 2).join(","), user: role },
        { event: `Assigned to ${staff ? `${staff.name} (${staff.role})` : newStaffId}`, timestamp: timestamp.split(",").slice(0, 2).join(","), user: role },
        ...(newLabourType === "Freelancer" ? [{ event: `Freelancer engaged: ${newFreelancerName} — ${newFreelancerRateType === "hourly" ? `K${newFreelancerRate}/hr × ${newFreelancerHours}hrs = K${labourCost}` : `Fixed K${newFreelancerRate}`}`, timestamp: timestamp.split(",").slice(0, 2).join(","), user: role }] : []),
      ],
    };

    setLocalJobCards(prev => [newCard, ...prev]);
    setShowCreateModal(false);
    resetCreateForm();
    toast({ title: "Job Card Created", description: `${nextId} opened for ${newTruckId} — ${newIssue}` });
  };

  const resetPOForm = () => {
    setPoDesc("");
    setPoItems([{ name: "", qty: 1, price: 0 }]);
    setPoTruckId("");
    setPoJobCardId("");
    setShowCreatePO(false);
  };

  const handleCreatePO = () => {
    if (!poTruckId || !poDesc || poItems.some(i => !i.name)) {
      toast({ title: "Missing Fields", description: "Truck ID, description, and all item names are required.", variant: "destructive" });
      return;
    }
    const total = poItems.reduce((s, i) => s + i.qty * i.price, 0);
    const poId = `PO-${1000 + localPOs.length + 1}`;
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    const newPO: PurchaseOrder = {
      id: poId,
      truck: poTruckId,
      date: dateStr,
      description: poDesc,
      items: poItems.filter(i => i.name),
      total,
      status: "Open",
      initiatedBy: role,
      receiptUploaded: false,
    };

    setLocalPOs(prev => [newPO, ...prev]);

    // If linked to a job card, update that job card
    if (poJobCardId) {
      setLocalJobCards(prev => prev.map(jc =>
        jc.id === poJobCardId
          ? {
              ...jc,
              linkedPOs: [...jc.linkedPOs, poId],
              eventLog: [...jc.eventLog, {
                event: `PO ${poId} raised — ${poDesc} (K${total.toLocaleString()})`,
                timestamp: now.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
                user: role,
              }],
            }
          : jc
      ));
    }

    resetPOForm();
    toast({ title: "Purchase Order Created", description: `${poId} for ${maskTruckId(poTruckId)}${poJobCardId ? ` · Linked to ${poJobCardId}` : ""} · K${total.toLocaleString()}` });
  };

  // PO close gate state
  const [poCloseGate, setPoCloseGate] = useState<string | null>(null);
  const [poCloseInvoice, setPoCloseInvoice] = useState("");
  const [poCloseZraId, setPoCloseZraId] = useState("");

  // PO status advancement
  const poStatusOrder: PurchaseOrder["status"][] = ["Open", "Receipt Attached", "Costed", "Closed"];
  const handleAdvancePOStatus = (poId: string) => {
    const po = localPOs.find(p => p.id === poId);
    if (!po) return;
    const currentIdx = poStatusOrder.indexOf(po.status);
    if (currentIdx < 0 || currentIdx >= poStatusOrder.length - 1) return;
    const nextStatus = poStatusOrder[currentIdx + 1];
    // Receipt Attached requires receiptUploaded
    if (nextStatus === "Receipt Attached" && !po.receiptUploaded) return;
    // Closing requires total > 0, invoice, and ZRA Smart Invoice ID
    if (nextStatus === "Closed") {
      if (po.total <= 0) {
        toast({ title: "Cannot Close PO", description: "PO total must be greater than zero.", variant: "destructive" });
        return;
      }
      setPoCloseGate(poId);
      return;
    }
    setLocalPOs(prev => prev.map(p => p.id !== poId ? p : { ...p, status: nextStatus }));
    toast({ title: "PO Status Advanced", description: `${poId} → ${nextStatus}` });
  };

  const handleClosePO = () => {
    if (!poCloseGate || !poCloseInvoice.trim() || !poCloseZraId.trim()) {
      toast({ title: "Missing Fields", description: "Invoice number and ZRA Smart Invoice ID are required to close a PO.", variant: "destructive" });
      return;
    }
    setLocalPOs(prev => prev.map(po => po.id !== poCloseGate ? po : { ...po, status: "Closed" as const }));
    toast({ title: "PO Closed", description: `${poCloseGate} closed with invoice ${poCloseInvoice} · ZRA: ${poCloseZraId}` });
    setPoCloseGate(null);
    setPoCloseInvoice("");
    setPoCloseZraId("");
  };

  const handleReceiptUpload = (poId: string) => {
    setLocalPOs(prev => prev.map(po => {
      if (po.id !== poId) return po;
      return { ...po, receiptUploaded: true, status: "Receipt Attached" as const };
    }));
    toast({ title: "Receipt Uploaded", description: `Receipt attached to ${poId}. Status advanced to Receipt Attached.` });
  };

  // Filtered POs
  const filteredPOs = useMemo(() => {
    return localPOs.filter(po => {
      const matchStatus = poStatusFilter === "All" || po.status === poStatusFilter;
      if (!matchStatus) return false;
      if (!poSearch) return true;
      const q = poSearch.toLowerCase();
      const truck = fleet.find(t => t.id === po.truck);
      return (
        po.id.toLowerCase().includes(q) ||
        po.truck.toLowerCase().includes(q) ||
        po.description.toLowerCase().includes(q) ||
        truck?.plate.toLowerCase().includes(q)
      );
    });
  }, [poSearch, poStatusFilter, localPOs]);

  // Job cards for selected truck in PO form
  const truckJobCards = useMemo(() => {
    if (!poTruckId) return [];
    return localJobCards.filter(jc => jc.truckId === poTruckId && jc.status !== "Completed" && jc.status !== "Cancelled");
  }, [poTruckId, localJobCards]);

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      {/* Header */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <Wrench size={22} className="text-primary" />
            {t("workshop")} — {t("jobCards")}
          </h1>
          <p className="text-sm text-muted-foreground">{localJobCards.length} job cards · Parts, labour & PO tracking · ZRA-linked</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 transition-all flex items-center gap-1.5"
          >
            <Plus size={12} /> New Job Card
          </button>
          <button
            onClick={() => setShowCreatePO(true)}
            className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-bold text-primary shadow-sm hover:bg-primary/20 transition-all flex items-center gap-1.5"
          >
            <Plus size={12} /> New PO
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex rounded-lg border border-border p-0.5 mb-5 w-fit">
        <button onClick={() => setWorkshopTab("jobcards")} className={`rounded-md px-4 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${workshopTab === "jobcards" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          <Wrench size={12} /> Job Cards <span className="ml-1 rounded-full bg-background/20 px-1.5 py-0.5 text-[10px]">{localJobCards.length}</span>
        </button>
        <button onClick={() => setWorkshopTab("purchaseorders")} className={`rounded-md px-4 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${workshopTab === "purchaseorders" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          <FileText size={12} /> Purchase Orders <span className="ml-1 rounded-full bg-background/20 px-1.5 py-0.5 text-[10px]">{localPOs.length}</span>
        </button>
      </div>

      {/* ═══ JOB CARDS TAB ═══ */}
      {workshopTab === "jobcards" && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 mb-5">
            <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
              <div className="flex items-center gap-2 mb-1"><AlertTriangle size={14} className="text-nexuz-red" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Open</span></div>
              <p className="font-display text-xl font-bold text-nexuz-red">{openCount}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
              <div className="flex items-center gap-2 mb-1"><Clock size={14} className="text-nexuz-amber" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">In Progress</span></div>
              <p className="font-display text-xl font-bold text-nexuz-amber">{inProgressCount}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
              <div className="flex items-center gap-2 mb-1"><CheckCircle size={14} className="text-nexuz-green" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Completed</span></div>
              <p className="font-display text-xl font-bold text-nexuz-green">{completedCount}</p>
            </div>
            {role !== "Workshop Staff" && (
              <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
                <div className="flex items-center gap-2 mb-1"><DollarSign size={14} className="text-primary" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Parts Cost</span></div>
                <p className="font-display text-xl font-bold text-primary">{format(totalPartsCost)}</p>
              </div>
            )}
          </div>

          {/* Search + Filters */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by Job ID, truck, plate, service type, or staff..." className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
            </div>
            <div className="flex gap-1.5 overflow-x-auto">
              {(["All", "Open", "In Progress", "Waiting for Parts", "Completed", "Cancelled"] as const).map(s => (
                <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${statusFilter === s ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>{s}</button>
              ))}
            </div>
          </div>

          {/* Job Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
            {filtered.map(jc => {
              const truck = fleet.find(t => t.id === jc.truckId);
              const ss = statusStyles[jc.status];
              const pc = priorityColors[jc.priority] || { bg: "bg-muted", text: "text-muted-foreground" };
              const StatusIcon = ss.icon;
              return (
                <div key={jc.id} onClick={() => setSelectedJob(jc)} className="group cursor-pointer rounded-xl border border-border bg-card p-4 transition hover:shadow-md hover:border-primary/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-foreground">{maskText(jc.id)}</span>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${ss.bg} ${ss.text}`}>
                        <StatusIcon size={8} />{jc.status}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${pc.bg} ${pc.text}`}>{jc.priority}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{jc.createdDate}</span>
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">{jc.issue}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-3">
                    <span className="flex items-center gap-1"><Truck size={10} />{maskTruckId(jc.truckId)}</span>
                    {truck && <span className="font-mono">{truck.plate}</span>}
                    <span className="flex items-center gap-1"><User size={10} />{jc.assignedStaff}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {jc.parts.length > 0 && (
                      <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-foreground flex items-center gap-1">
                        <Package size={8} />{jc.parts.length} part{jc.parts.length > 1 ? "s" : ""}
                      </span>
                    )}
                    {jc.linkedPOs.length > 0 && (
                      <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-foreground flex items-center gap-1">
                        <FileText size={8} />{jc.linkedPOs.length} PO{jc.linkedPOs.length > 1 ? "s" : ""}
                      </span>
                    )}
                    {jc.labourType === "Freelancer" && (
                      <span className="rounded bg-nexuz-purple/10 border border-nexuz-purple/20 px-2 py-0.5 text-[10px] font-bold text-nexuz-purple">Freelancer</span>
                    )}
                    {jc.linkedInvoiceSI && (
                      <span className="rounded bg-nexuz-green/10 border border-nexuz-green/20 px-2 py-0.5 text-[10px] font-bold text-nexuz-green flex items-center gap-1">
                        <Shield size={8} />SI Linked
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">{jc.serviceType}</span>
                    <div className="flex items-center gap-2">
                      {role !== "Workshop Staff" && jc.totalCost > 0 && (
                        <span className="font-mono font-bold text-foreground">{format(jc.totalCost + jc.labourCost)}</span>
                      )}
                      <ChevronRight size={12} className="text-muted-foreground/50 group-hover:text-primary transition" />
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground text-sm">No job cards found</div>
            )}
          </div>

          {/* Workshop Alerts */}
          <div className="rounded-xl border border-nexuz-amber/30 bg-nexuz-amber/5 p-4 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={14} className="text-nexuz-amber" />
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Workshop Alerts</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-muted-foreground">
              <div className="rounded-lg bg-card border border-border p-3">
                <p className="font-semibold text-foreground mb-1">⚠️ Overdue Jobs</p>
                <p>{maskText("NXZ-260220-001 engine overhaul — In Progress for 6 days. Escalate to Transport Manager.")}</p>
              </div>
              <div className="rounded-lg bg-card border border-border p-3">
                <p className="font-semibold text-foreground mb-1">📦 Parts Arrival</p>
                <p>{maskText("NXZ-260222-002 tyres expected Feb 26 from Tyre Doctor. NXZ-260224-004 brake pads PO pending.")}</p>
              </div>
              <div className="rounded-lg bg-card border border-border p-3">
                <p className="font-semibold text-foreground mb-1">🔧 Maintenance Due</p>
                <p>{maskText("AF-108 next service overdue. AF-104 compliance expired — frozen until resolved.")}</p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ═══ PURCHASE ORDERS TAB ═══ */}
      {workshopTab === "purchaseorders" && (
        <>
          {/* PO Summary Cards */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 mb-5">
            <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
              <div className="flex items-center gap-2 mb-1"><AlertTriangle size={14} className="text-nexuz-red" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Open</span></div>
              <p className="font-display text-xl font-bold text-nexuz-red">{localPOs.filter(p => p.status === "Open").length}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
              <div className="flex items-center gap-2 mb-1"><Clock size={14} className="text-nexuz-amber" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Receipt Attached</span></div>
              <p className="font-display text-xl font-bold text-nexuz-amber">{localPOs.filter(p => p.status === "Receipt Attached").length}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
              <div className="flex items-center gap-2 mb-1"><CheckCircle size={14} className="text-nexuz-green" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Costed</span></div>
              <p className="font-display text-xl font-bold text-nexuz-green">{localPOs.filter(p => p.status === "Costed").length}</p>
            </div>
            {role !== "Workshop Staff" && (
              <div className="rounded-xl border border-border bg-card p-3.5 transition hover:shadow-md">
                <div className="flex items-center gap-2 mb-1"><DollarSign size={14} className="text-primary" /><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Total Value</span></div>
                <p className="font-display text-xl font-bold text-primary">K{localPOs.reduce((s, p) => s + p.total, 0).toLocaleString()}</p>
              </div>
            )}
          </div>

          {/* PO Search + Filters */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={poSearch} onChange={e => setPoSearch(e.target.value)} placeholder="Search by PO ID, truck, or description..." className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
            </div>
            <div className="flex gap-1.5 overflow-x-auto">
              {(["All", "Open", "Receipt Attached", "Costed", "Closed"] as const).map(s => (
                <button key={s} onClick={() => setPoStatusFilter(s)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${poStatusFilter === s ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>{s}</button>
              ))}
            </div>
          </div>

          {/* PO List — Mobile: Cards, Desktop: Table */}
          <div className="hidden md:block rounded-xl border border-border bg-card shadow-sm overflow-hidden mb-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground bg-muted/30">
                  <th className="px-4 py-2.5 text-left font-semibold">PO ID</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Truck</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Description</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Job Card</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Date</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Total</th>
                  <th className="px-4 py-2.5 text-center font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Initiated By</th>
                  <th className="px-4 py-2.5 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPOs.map(po => {
                  const truck = fleet.find(t => t.id === po.truck);
                  const linkedJC = localJobCards.find(jc => jc.linkedPOs.includes(po.id));
                  return (
                    <tr key={po.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-foreground">{po.id}</td>
                      <td className="px-4 py-3">
                        <div>
                          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono font-bold text-primary">{maskTruckId(po.truck)}</span>
                          {truck && <p className="text-[10px] text-muted-foreground mt-0.5">{truck.plate} · {truck.make}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-foreground max-w-[200px] truncate">{po.description}</td>
                      <td className="px-4 py-3">
                        {linkedJC ? (
                          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-mono font-bold text-primary cursor-pointer hover:bg-primary/20 transition" onClick={() => { setSelectedJob(linkedJC); setWorkshopTab("jobcards"); }}>
                            {maskText(linkedJC.id)}
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{po.date}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-bold text-foreground">K{po.total.toLocaleString()}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${po.status === "Costed" ? "bg-nexuz-green/20 text-nexuz-green" : po.status === "Closed" ? "bg-muted text-muted-foreground" : po.status === "Receipt Attached" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>
                          {po.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{po.initiatedBy}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {po.status === "Open" && !po.receiptUploaded && (
                            <button onClick={() => handleReceiptUpload(po.id)} className="rounded-lg bg-primary/10 px-2 py-1 text-[9px] font-bold text-primary hover:bg-primary/20 transition flex items-center gap-1">
                              <Upload size={8} /> Upload Receipt
                            </button>
                          )}
                          {po.status !== "Closed" && (po.status !== "Open" || po.receiptUploaded) && (
                            <button onClick={() => handleAdvancePOStatus(po.id)} className="rounded-lg bg-nexuz-green/10 px-2 py-1 text-[9px] font-bold text-nexuz-green hover:bg-nexuz-green/20 transition flex items-center gap-1">
                              <ArrowRight size={8} /> Advance
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredPOs.length === 0 && (
                  <tr><td colSpan={9} className="px-4 py-12 text-center text-muted-foreground text-sm">No purchase orders found</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile PO Cards */}
          <div className="md:hidden space-y-3 mb-5">
            {filteredPOs.map(po => {
              const truck = fleet.find(t => t.id === po.truck);
              const linkedJC = localJobCards.find(jc => jc.linkedPOs.includes(po.id));
              return (
                <div key={po.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-bold text-foreground">{po.id}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${po.status === "Costed" ? "bg-nexuz-green/20 text-nexuz-green" : po.status === "Closed" ? "bg-muted text-muted-foreground" : po.status === "Receipt Attached" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>
                      {po.status}
                    </span>
                  </div>
                  <p className="text-xs text-foreground mb-2">{po.description}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono font-bold text-primary">{maskTruckId(po.truck)}</span>
                    {truck && <span>{truck.plate}</span>}
                    {linkedJC && (
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono font-bold text-primary" onClick={() => { setSelectedJob(linkedJC); setWorkshopTab("jobcards"); }}>
                        {maskText(linkedJC.id)}
                      </span>
                    )}
                    <span>{po.date}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                    <span className="text-[10px] text-muted-foreground">{po.initiatedBy}</span>
                    <span className="font-mono text-sm font-bold text-foreground">K{po.total.toLocaleString()}</span>
                  </div>
                  {po.status !== "Closed" && (
                    <div className="flex gap-2 mt-2 pt-2 border-t border-border">
                      {po.status === "Open" && !po.receiptUploaded && (
                        <button onClick={() => handleReceiptUpload(po.id)} className="flex-1 rounded-lg bg-primary/10 px-2 py-1.5 text-[10px] font-bold text-primary hover:bg-primary/20 transition flex items-center justify-center gap-1">
                          <Upload size={10} /> Upload Receipt
                        </button>
                      )}
                      {(po.status !== "Open" || po.receiptUploaded) && (
                        <button onClick={() => handleAdvancePOStatus(po.id)} className="flex-1 rounded-lg bg-nexuz-green/10 px-2 py-1.5 text-[10px] font-bold text-nexuz-green hover:bg-nexuz-green/20 transition flex items-center justify-center gap-1">
                          <ArrowRight size={10} /> Advance Status
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {filteredPOs.length === 0 && (
              <div className="py-12 text-center text-muted-foreground text-sm">No purchase orders found</div>
            )}
          </div>
        </>
      )}

      {/* Job Card Detail Modal */}
      {selectedJob && (() => {
        const truck = fleet.find(t => t.id === selectedJob.truckId);
        const ss = statusStyles[selectedJob.status];
        const StatusIcon = ss.icon;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setSelectedJob(null)}>
            <div className="mx-4 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Wrench size={16} className="text-primary" />
                    <h2 className="font-display text-lg font-bold text-foreground">{maskText(selectedJob.id)}</h2>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${ss.bg} ${ss.text}`}>
                      <StatusIcon size={8} />{selectedJob.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{selectedJob.issue} · {selectedJob.serviceType}</p>
                </div>
                <button onClick={() => setSelectedJob(null)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
              </div>

              {/* Description */}
              <p className="text-sm text-foreground mb-4 leading-relaxed">{selectedJob.description}</p>

              {/* Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <div className="rounded-xl bg-muted/50 p-3 border border-border">
                  <div className="flex items-center gap-1 mb-0.5"><Truck size={10} className="text-primary" /><span className="text-[9px] text-muted-foreground uppercase">Truck</span></div>
                  <p className="text-sm font-bold text-foreground">{maskTruckId(selectedJob.truckId)}</p>
                  {truck && <p className="text-[10px] text-muted-foreground">{truck.plate} · {truck.make}</p>}
                </div>
                <div className="rounded-xl bg-muted/50 p-3 border border-border">
                  <div className="flex items-center gap-1 mb-0.5"><User size={10} className="text-primary" /><span className="text-[9px] text-muted-foreground uppercase">Mechanic</span></div>
                  <p className="text-sm font-bold text-foreground">{selectedJob.assignedStaff}</p>
                  <p className="text-[10px] text-muted-foreground">{selectedJob.labourType}</p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3 border border-border">
                  <div className="flex items-center gap-1 mb-0.5"><Clock size={10} className="text-primary" /><span className="text-[9px] text-muted-foreground uppercase">Created</span></div>
                  <p className="text-xs font-bold text-foreground">{selectedJob.createdAt}</p>
                  <p className="text-[10px] text-muted-foreground">By: {selectedJob.createdBy}</p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3 border border-border">
                  <div className="flex items-center gap-1 mb-0.5"><CheckCircle size={10} className={selectedJob.closedAt ? "text-nexuz-green" : "text-muted-foreground"} /><span className="text-[9px] text-muted-foreground uppercase">Closed</span></div>
                  <p className="text-xs font-bold text-foreground">{selectedJob.closedAt || "—"}</p>
                </div>
              </div>

              {/* Parts Table */}
              {selectedJob.parts.length > 0 && (
                <div className="rounded-xl border border-border overflow-hidden mb-4">
                  <div className="bg-muted/30 px-4 py-2 border-b border-border flex items-center gap-2">
                    <Package size={12} className="text-primary" />
                    <p className="text-xs font-semibold text-foreground">Parts Used ({selectedJob.parts.length})</p>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground bg-muted/20">
                        <th className="px-4 py-2 text-left font-semibold">Part</th>
                        <th className="px-4 py-2 text-left font-semibold">PO</th>
                        <th className="px-4 py-2 text-right font-semibold">Cost</th>
                        <th className="px-4 py-2 text-right font-semibold">VAT</th>
                        <th className="px-4 py-2 text-center font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedJob.parts.map((p, i) => (
                        <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/20 transition">
                          <td className="px-4 py-2 text-foreground text-xs">{p.name}</td>
                          <td className="px-4 py-2">
                            <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono font-semibold text-primary">
                              <ExternalLink size={7} />{p.poId}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-right font-mono text-xs font-bold text-foreground">{format(p.cost)}</td>
                          <td className="px-4 py-2 text-right font-mono text-[10px] text-muted-foreground">{format(p.vat)}</td>
                          <td className="px-4 py-2 text-center">
                            {p.delivered ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-nexuz-green"><CheckCircle size={8} />Delivered</span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-nexuz-amber"><Clock size={8} />Pending</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Linked Purchase Orders */}
              {selectedJob.linkedPOs.length > 0 && (
                <div className="rounded-xl border border-border overflow-hidden mb-4">
                  <div className="bg-muted/30 px-4 py-2 border-b border-border flex items-center gap-2">
                    <Package size={12} className="text-primary" />
                    <p className="text-xs font-semibold text-foreground">Linked Purchase Orders ({selectedJob.linkedPOs.length})</p>
                  </div>
                  <div className="divide-y divide-border">
                    {selectedJob.linkedPOs.map((poId, i) => {
                      const po = localPOs.find(p => p.id === poId);
                      return (
                        <div key={i} className="px-4 py-2.5 flex items-center justify-between hover:bg-muted/20 transition">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs font-bold text-foreground">{poId}</span>
                            {po && <span className="text-xs text-muted-foreground">{po.description}</span>}
                          </div>
                          {po && (
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-xs font-bold text-foreground">K{po.total.toLocaleString()}</span>
                              <span className={`text-[9px] font-bold ${po.status === "Costed" ? "text-nexuz-green" : po.status === "Closed" ? "text-muted-foreground" : po.status === "Receipt Attached" ? "text-nexuz-amber" : "text-nexuz-red"}`}>{po.status}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Labour */}
              {selectedJob.labourType === "Freelancer" && (
                <div className="rounded-xl border border-nexuz-purple/30 bg-nexuz-purple/5 p-4 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <User size={12} className="text-nexuz-purple" />
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">External Labour</h4>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">{selectedJob.freelancerName}</p>
                      <p className="text-[10px] text-muted-foreground">Freelancer — ZRA Smart Invoice required</p>
                    </div>
                    {role !== "Workshop Staff" && (
                      <span className="font-mono text-sm font-bold text-foreground">{format(selectedJob.labourCost)}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <div className="rounded-lg bg-card border border-border p-2 text-center">
                      <p className="text-[9px] text-muted-foreground uppercase">Type</p>
                      <p className="text-xs font-bold text-foreground">{selectedJob.freelancerRateType === "hourly" ? "Hourly" : "Fixed"}</p>
                    </div>
                    {selectedJob.freelancerRateType === "hourly" ? (
                      <>
                        <div className="rounded-lg bg-card border border-border p-2 text-center">
                          <p className="text-[9px] text-muted-foreground uppercase">Rate</p>
                          <p className="text-xs font-bold text-foreground">K{selectedJob.freelancerRate?.toLocaleString()}/hr</p>
                        </div>
                        <div className="rounded-lg bg-card border border-border p-2 text-center">
                          <p className="text-[9px] text-muted-foreground uppercase">Hours</p>
                          <p className="text-xs font-bold text-foreground">{selectedJob.freelancerHours}h</p>
                        </div>
                      </>
                    ) : (
                      <div className="col-span-2 rounded-lg bg-card border border-border p-2 text-center">
                        <p className="text-[9px] text-muted-foreground uppercase">Fixed Amount</p>
                        {role !== "Workshop Staff" ? (
                          <p className="text-xs font-bold text-foreground">K{selectedJob.freelancerRate?.toLocaleString()}</p>
                        ) : (
                          <p className="text-xs font-bold text-muted-foreground">—</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {selectedJob.labourType === "Internal" && (
                <div className="rounded-lg bg-muted/30 border border-border p-3 mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User size={12} className="text-primary" />
                    <span className="text-xs font-medium text-foreground">Internal Staff</span>
                  </div>
                  <span className="text-[10px] font-bold text-nexuz-green">K0 Labour Cost</span>
                </div>
              )}

              {/* Cost Summary (hidden for Workshop Staff) */}
              {role !== "Workshop Staff" && selectedJob.totalCost > 0 && (
                <div className="rounded-xl bg-muted/50 p-4 space-y-2 border border-border mb-4">
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2">Cost Summary</h4>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Parts</span>
                    <span className="font-mono font-bold text-foreground">{format(selectedJob.parts.reduce((s, p) => s + p.cost, 0))}</span>
                  </div>
                  {selectedJob.labourCost > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Labour (Freelancer)</span>
                      <span className="font-mono font-bold text-foreground">{format(selectedJob.labourCost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">VAT (16%)</span>
                    <span className="font-mono font-bold text-nexuz-amber">{format(selectedJob.vat)}</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-border pt-2">
                    <span className="font-medium text-foreground">Total</span>
                    <span className="font-mono text-lg font-bold text-primary">{format(selectedJob.totalCost + selectedJob.labourCost)}</span>
                  </div>
                </div>
              )}

              {/* Invoice Links */}
              {(selectedJob.linkedInvoiceSI || selectedJob.linkedInvoicesPI.length > 0) && (
                <div className="rounded-xl border border-nexuz-green/30 bg-nexuz-green/5 p-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield size={12} className="text-nexuz-green" />
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">ZRA Invoice Links</h4>
                  </div>
                  <div className="space-y-2">
                    {selectedJob.linkedInvoiceSI && (
                      <div className="flex items-center justify-between rounded-lg bg-card border border-border p-2.5">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-nexuz-green/20 px-1.5 py-0.5 text-[9px] font-bold text-nexuz-green">SI</span>
                          <span className="font-mono text-xs font-bold text-foreground">{selectedJob.linkedInvoiceSI}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground">Sales Invoice — Customer</span>
                      </div>
                    )}
                    {selectedJob.linkedInvoicesPI.map((pi, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg bg-card border border-border p-2.5">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-nexuz-red/20 px-1.5 py-0.5 text-[9px] font-bold text-nexuz-red">PI</span>
                          <span className="font-mono text-xs font-bold text-foreground">{pi}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground">Purchase Invoice — Supplier</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Event Log / Audit Trail */}
              <div className="rounded-xl border border-border overflow-hidden mb-4">
                <div className="bg-muted/30 px-4 py-2 border-b border-border flex items-center gap-2">
                  <Activity size={12} className="text-primary" />
                  <p className="text-xs font-semibold text-foreground">Event Log ({selectedJob.eventLog.length} events)</p>
                </div>
                <div className="divide-y divide-border max-h-48 overflow-y-auto scrollbar-hide">
                  {selectedJob.eventLog.map((ev, i) => (
                    <div key={i} className="flex items-start gap-3 px-4 py-2.5 hover:bg-muted/20 transition">
                      <div className="mt-1">
                        <div className={`h-2 w-2 rounded-full ${
                          ev.event.toLowerCase().includes("closed") || ev.event.toLowerCase().includes("pass") ? "bg-nexuz-green" :
                          ev.event.toLowerCase().includes("created") ? "bg-primary" :
                          ev.event.toLowerCase().includes("delivered") ? "bg-nexuz-amber" :
                          "bg-muted-foreground/40"
                        }`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-medium text-foreground">{ev.event}</p>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                          <span>{ev.timestamp}</span>
                          {ev.user && <span>· {ev.user}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                {selectedJob.status !== "Completed" && selectedJob.status !== "Cancelled" && (
                  <button
                    onClick={() => { toast({ title: "Status Advanced", description: `${maskText(selectedJob.id)} updated.` }); setSelectedJob(null); }}
                    className="flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
                  >
                    Advance Status
                  </button>
                )}
                {selectedJob.status === "Completed" && !selectedJob.linkedInvoiceSI && role !== "Workshop Staff" && (
                  <button
                    onClick={() => { toast({ title: "SI Invoice Generated", description: `Sales Invoice created for ${maskText(selectedJob.id)} and submitted to ZRA.` }); setSelectedJob(null); }}
                    className="flex-1 rounded-xl bg-nexuz-green px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 flex items-center justify-center gap-1.5"
                  >
                    <Shield size={14} /> Generate SI Invoice
                  </button>
                )}
                <button onClick={() => setSelectedJob(null)} className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition">
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Create Job Card Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => { setShowCreateModal(false); resetCreateForm(); }}>
          <div className="mx-4 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Wrench size={16} className="text-primary" />
                <h2 className="font-display text-lg font-bold text-foreground">Create Job Card</h2>
              </div>
              <button onClick={() => { setShowCreateModal(false); resetCreateForm(); }} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>

            <div className="space-y-4">
              {/* Truck Selection */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Truck *</label>
                <select value={newTruckId} onChange={e => setNewTruckId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                  <option value="">Select truck...</option>
                  {fleet.map(t => (
                    <option key={t.id} value={t.id}>{maskTruckId(t.id)} — {t.plate} ({t.make} {t.model})</option>
                  ))}
                </select>
              </div>

              {/* Service Type */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Service Type *</label>
                <select value={newServiceType} onChange={e => setNewServiceType(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                  <option value="">Select type...</option>
                  {["Engine", "Braking", "Tyres", "Suspension", "Electrical", "Drivetrain", "Service", "Cooling", "Filtration", "Body Work", "Other"].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Issue */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Issue / Title *</label>
                <input value={newIssue} onChange={e => setNewIssue(e.target.value)} placeholder="e.g. Brake pads worn below minimum" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>

              {/* Description */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
                <textarea value={newDescription} onChange={e => setNewDescription(e.target.value)} rows={3} placeholder="Detailed work notes..." className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition resize-none" />
              </div>

              {/* Priority */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Priority *</label>
                <select value={newPriority} onChange={e => setNewPriority(e.target.value as any)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              {/* Assigned Staff */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Assign Staff *</label>
                <select value={newStaffId} onChange={e => setNewStaffId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                  <option value="">Select staff member...</option>
                  {(["Mechanic", "Electrician", "Panel Beater", "Air Man", "Tyre Technician", "Welder", "Supervisor"] as const).map(role => {
                    const staffInRole = workshopStaff.filter(s => s.role === role);
                    if (staffInRole.length === 0) return null;
                    return (
                      <optgroup key={role} label={role}>
                        {staffInRole.map(s => (
                          <option key={s.name} value={s.name}>
                            {s.name} — {s.status === "Available" ? "✅ Available" : s.status === "On Job" ? `⚠️ On Job${s.currentJobId ? ` (${maskText(s.currentJobId)})` : ""}` : "🔴 Off Duty"}
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
                </select>
                {selectedStaff && (
                  <div className="mt-2 rounded-lg bg-muted/50 border border-border p-2.5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">{selectedStaff.name}</p>
                      <p className="text-[10px] text-muted-foreground">{selectedStaff.role} · {selectedStaff.phone}</p>
                    </div>
                    <span className={`text-[10px] font-bold ${selectedStaff.status === "Available" ? "text-nexuz-green" : selectedStaff.status === "On Job" ? "text-nexuz-amber" : "text-nexuz-red"}`}>
                      {selectedStaff.status}
                    </span>
                  </div>
                )}
              </div>

              {/* Labour Type */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Labour Type</label>
                <select value={newLabourType} onChange={e => setNewLabourType(e.target.value as any)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                  <option value="Internal">Internal Staff (K0 labour cost)</option>
                  <option value="Freelancer">Freelancer (external)</option>
                </select>
              </div>

              {/* Freelancer Details */}
              {newLabourType === "Freelancer" && (
                <div className="rounded-xl border border-nexuz-purple/30 bg-nexuz-purple/5 p-4 space-y-3">
                  <div className="flex items-center gap-2 mb-1">
                    <User size={12} className="text-nexuz-purple" />
                    <span className="text-[10px] font-bold text-foreground uppercase tracking-wider">Freelancer Details</span>
                  </div>
                  <input value={newFreelancerName} onChange={e => setNewFreelancerName(e.target.value)} placeholder="Freelancer name *" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted-foreground">Rate Type</label>
                      <select value={newFreelancerRateType} onChange={e => setNewFreelancerRateType(e.target.value as any)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                        <option value="hourly">Hourly Rate</option>
                        <option value="fixed">Fixed Rate</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted-foreground">{newFreelancerRateType === "hourly" ? "Rate/hr (K)" : "Fixed Amount (K)"}</label>
                      <input type="number" value={newFreelancerRate} onChange={e => setNewFreelancerRate(+e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                    </div>
                  </div>
                  {newFreelancerRateType === "hourly" && (
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-muted-foreground">Hours Worked</label>
                      <input type="number" value={newFreelancerHours} onChange={e => setNewFreelancerHours(+e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                    </div>
                  )}
                  <div className="rounded-lg bg-card border border-border p-2.5 flex justify-between items-center">
                    <span className="text-[10px] text-muted-foreground">Labour Cost</span>
                    <span className="font-mono text-sm font-bold text-nexuz-purple">
                      K{(newFreelancerRateType === "hourly" ? newFreelancerRate * newFreelancerHours : newFreelancerRate).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleCreateJobCard}
                disabled={!newTruckId || !newIssue || !newServiceType || !newStaffId}
                className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Create Job Card
              </button>
              <button onClick={() => { setShowCreateModal(false); resetCreateForm(); }} className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Create Purchase Order Modal */}
      {showCreatePO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={resetPOForm}>
          <div className="mx-4 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-primary" />
                <h2 className="font-display text-lg font-bold text-foreground">Create Purchase Order</h2>
              </div>
              <button onClick={resetPOForm} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>

            <div className="space-y-4">
              {/* Truck Selection — REQUIRED */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Truck ID * <span className="normal-case text-muted-foreground/60">(every PO must link to a truck)</span></label>
                <select value={poTruckId} onChange={e => { setPoTruckId(e.target.value); setPoJobCardId(""); }} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                  <option value="">Select truck...</option>
                  {fleet.map(t => (
                    <option key={t.id} value={t.id}>{maskTruckId(t.id)} — {t.plate} ({t.make} {t.model})</option>
                  ))}
                </select>
              </div>

              {/* Link to Job Card — OPTIONAL, filtered by selected truck */}
              {poTruckId && (
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Link to Job Card <span className="normal-case text-muted-foreground/60">(optional)</span></label>
                  <select value={poJobCardId} onChange={e => setPoJobCardId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition">
                    <option value="">No job card link</option>
                    {truckJobCards.map(jc => (
                      <option key={jc.id} value={jc.id}>{maskText(jc.id)} — {jc.issue} ({jc.status})</option>
                    ))}
                  </select>
                  {truckJobCards.length === 0 && (
                    <p className="mt-1 text-[10px] text-muted-foreground">No open job cards for this truck.</p>
                  )}
                </div>
              )}

              {/* Truck + JC badges */}
              {poTruckId && (
                <div className="flex items-center gap-2 text-[10px] flex-wrap">
                  <Truck size={10} className="text-primary" />
                  <span className="rounded bg-muted px-1.5 py-0.5 font-mono font-bold text-primary">{maskTruckId(poTruckId)}</span>
                  {poJobCardId && (
                    <>
                      <span className="text-muted-foreground">·</span>
                      <Wrench size={10} className="text-primary" />
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono font-bold text-primary">{poJobCardId}</span>
                    </>
                  )}
                </div>
              )}

              {/* Description */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Description *</label>
                <input value={poDesc} onChange={e => setPoDesc(e.target.value)} placeholder="e.g. Brake pads + rotors for front axle" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>

              {/* Line Items */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Items</label>
                {poItems.map((item, i) => (
                  <div key={i} className="grid grid-cols-6 gap-2 items-center mb-2">
                    <div className="col-span-3">
                      <input value={item.name} onChange={e => { const ni = [...poItems]; ni[i].name = e.target.value; setPoItems(ni); }} placeholder="Part name *" className="w-full rounded-lg border border-border bg-background px-2 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                    </div>
                    <input type="number" value={item.qty} min={1} onChange={e => { const ni = [...poItems]; ni[i].qty = +e.target.value; setPoItems(ni); }} className="w-full rounded-lg border border-border bg-background px-2 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" placeholder="Qty" />
                    <input type="number" value={item.price} onChange={e => { const ni = [...poItems]; ni[i].price = +e.target.value; setPoItems(ni); }} placeholder="Price" className="w-full rounded-lg border border-border bg-background px-2 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
                    <span className="text-xs font-mono font-bold text-foreground text-right">K{(item.qty * item.price).toLocaleString()}</span>
                  </div>
                ))}
                <button onClick={() => setPoItems(prev => [...prev, { name: "", qty: 1, price: 0 }])} className="text-[10px] text-primary font-bold hover:underline">+ Add Item</button>
              </div>

              {/* Total */}
              <div className="rounded-lg bg-muted/50 p-3 border border-border flex justify-between">
                <span className="text-sm font-semibold text-foreground">Total</span>
                <span className="font-mono text-sm font-bold text-primary">K{poItems.reduce((s, i) => s + i.qty * i.price, 0).toLocaleString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleCreatePO}
                disabled={!poTruckId || !poDesc || poItems.some(i => !i.name)}
                className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
              >
                <Package size={14} /> Create Purchase Order
              </button>
              <button onClick={resetPOForm} className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PO Close Gate Modal */}
      {poCloseGate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => { setPoCloseGate(null); setPoCloseInvoice(""); setPoCloseZraId(""); }}>
          <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-4">
              <Shield size={18} className="text-primary" />
              <h2 className="font-display text-lg font-bold text-foreground">Close PO — {poCloseGate}</h2>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              To close this Purchase Order, provide the linked supplier invoice number and ZRA Smart Invoice ID for audit compliance.
            </p>
            <div className="space-y-3 mb-4">
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Invoice Number *</label>
                <input value={poCloseInvoice} onChange={e => setPoCloseInvoice(e.target.value)} placeholder="e.g. INV-2026-0042" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">ZRA Smart Invoice ID *</label>
                <input value={poCloseZraId} onChange={e => setPoCloseZraId(e.target.value)} placeholder="e.g. ZRA-SI-2026-00123" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition" />
              </div>
            </div>
            <div className="flex gap-3">
              <button disabled={!poCloseInvoice.trim() || !poCloseZraId.trim()} onClick={handleClosePO} className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5">
                <QrCode size={14} /> Close PO
              </button>
              <button onClick={() => { setPoCloseGate(null); setPoCloseInvoice(""); setPoCloseZraId(""); }} className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default Workshop;
