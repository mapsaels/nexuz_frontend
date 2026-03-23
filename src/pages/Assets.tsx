import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useRole } from "@/contexts/RoleContext";
import NexyAI from "@/components/dashboard/NexyAI";
import { useTheme } from "@/hooks/useTheme";
import { useCurrency } from "@/hooks/useCurrency";
import { useCompany } from "@/contexts/CompanyContext";
import { useFleetData } from "@/hooks/useFleetData";
import { api } from "@/lib/api";
import { Truck, TrendingUp, TrendingDown, X, Wrench, Gauge, Fuel, Calendar, Clock, Shield, AlertTriangle, CheckCircle, Search, Phone, Mail, CreditCard, Star, Users, Plus, FileText, Package, DollarSign, HardHat } from "lucide-react";
import truck1 from "@/assets/truck-1.jpg";
import truck2 from "@/assets/truck-2.jpg";
import truck3 from "@/assets/truck-3.jpg";
import truck4 from "@/assets/truck-4.jpg";
import truck5 from "@/assets/truck-5.jpg";
import driver1 from "@/assets/driver-1.jpg";
import driver2 from "@/assets/driver-2.jpg";
import driver3 from "@/assets/driver-3.jpg";
import driver4 from "@/assets/driver-4.jpg";
import driver5 from "@/assets/driver-5.jpg";
import staff1 from "@/assets/staff-1.jpg";
import staff2 from "@/assets/staff-2.jpg";
import staff3 from "@/assets/staff-3.jpg";
import staff4 from "@/assets/staff-4.jpg";
import staff5 from "@/assets/staff-5.jpg";
import { useToast } from "@/hooks/use-toast";

const truckImages = [truck1, truck2, truck3, truck4, truck5];
const driverImages = [driver1, driver2, driver3, driver4, driver5];
const staffImages = [staff1, staff2, staff3, staff4, staff5];

const emptyTruckForm = {
  plate: "",
  make: "",
  model: "",
  year: "",
  capacity: "",
};

const emptyDriverForm = {
  fullName: "",
  nrc: "",
  licenseNo: "",
  licenseClass: "",
  phone: "",
  truckId: "",
};

// Workshop staff profiles — salaries in USD (converted via format()); realistic Zambian workshop wages
const workshopStaff = [
  { name: "Benjamin Mwanza", role: "Lead Mechanic", speciality: "Engine & Transmission", phone: "+260 97 111 2233", email: "b.mwanza@nexuz.co.zm", nrc: "445566/12/1", joined: "Jan 2020", jobsCompleted: 342, rating: 4.9, status: "On Duty" as const, imageIndex: 0, salary: 455, napsa: 22.75, nhima: 4.55 },
  { name: "Samuel Phiri", role: "Senior Mechanic", speciality: "Brakes & Suspension", phone: "+260 96 222 3344", email: "s.phiri@nexuz.co.zm", nrc: "556677/34/1", joined: "Mar 2021", jobsCompleted: 218, rating: 4.7, status: "On Duty" as const, imageIndex: 1, salary: 348, napsa: 17.4, nhima: 3.48 },
  { name: "Christopher Tembo", role: "Turbo & Fuel Specialist", speciality: "Turbochargers & Fuel Systems", phone: "+260 97 333 4455", email: "c.tembo@nexuz.co.zm", nrc: "667788/56/1", joined: "Jun 2021", jobsCompleted: 186, rating: 4.8, status: "On Duty" as const, imageIndex: 2, salary: 374, napsa: 18.7, nhima: 3.74 },
  { name: "Daniel Zimba", role: "Electrician", speciality: "Electrical & Diagnostics", phone: "+260 96 444 5566", email: "d.zimba@nexuz.co.zm", nrc: "778899/78/1", joined: "Sep 2022", jobsCompleted: 127, rating: 4.5, status: "Off Duty" as const, imageIndex: 3, salary: 294, napsa: 14.7, nhima: 2.94 },
  { name: "Tobias Mbewe", role: "Junior Mechanic", speciality: "Tyres & General Service", phone: "+260 97 555 6677", email: "t.mbewe@nexuz.co.zm", nrc: "889900/90/1", joined: "Jan 2024", jobsCompleted: 64, rating: 4.3, status: "On Duty" as const, imageIndex: 4, salary: 187, napsa: 9.35, nhima: 1.87 },
];

const Assets = () => {
  const queryClient = useQueryClient();
  const { role, setRole } = useRole();
  const { theme, toggleDark } = useTheme();
  const { currency, toggleCurrency, format, rate } = useCurrency();
  const { config, maskTruckId } = useCompany();
  const { fleet, drivers: driversData, jobCards, dbTrucks } = useFleetData();
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);
  const [makeFilter, setMakeFilter] = useState("All");
  const [detailTab, setDetailTab] = useState<"service" | "serial" | "compliance" | "workshop">("service");
  const [assetTab, setAssetTab] = useState<"trucks" | "drivers" | "staff">(role === "Workshop Staff" ? "trucks" : "trucks");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDriver, setSelectedDriver] = useState<number | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<number | null>(null);
  const [showRegisterAsset, setShowRegisterAsset] = useState(false);
  const [showRegisterDriver, setShowRegisterDriver] = useState(false);
  const [truckForm, setTruckForm] = useState(emptyTruckForm);
  const [driverForm, setDriverForm] = useState(emptyDriverForm);
  const { toast } = useToast();

  const createTruckMutation = useMutation({
    mutationFn: async () => {
      const sequence = `${Date.now()}`.slice(-6);

      return api.createTruck({
        internal_id: `${config.fleetPrefix}-${sequence}`,
        plate: truckForm.plate.trim().toUpperCase(),
        make: truckForm.make.trim(),
        model: truckForm.model.trim(),
        year: truckForm.year ? Number(truckForm.year) : 2024,
        tonnage: truckForm.capacity ? Number(truckForm.capacity) : 0,
        image_index: fleet.length % truckImages.length,
        status: "Waiting for Order",
        step_index: 0,
        mileage: "0 km",
        fuel_level: 100,
        condition: "Good",
        trips_count: 0,
        revenue: 0,
        expenses: 0,
        job_cards_count: 0,
        open_pos: 0,
        return_empty: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fleet_trucks"] });
      setShowRegisterAsset(false);
      setTruckForm(emptyTruckForm);
      toast({ title: "Asset Registered", description: "New truck has been saved to the database." });
    },
    onError: (error: any) => {
      toast({ title: "Asset Registration Failed", description: error?.message || "Could not save truck.", variant: "destructive" });
    },
  });

  const createDriverMutation = useMutation({
    mutationFn: async () => {
      const fullName = driverForm.fullName.trim();
      const firstName = fullName.split(" ")[0] || fullName;

      return api.createDriver({
        short_name: firstName,
        full_name: fullName,
        nrc: driverForm.nrc.trim() || null,
        phone: driverForm.phone.trim() || null,
        truck_id: driverForm.truckId || null,
        license_class: driverForm.licenseClass.trim() || driverForm.licenseNo.trim() || null,
        image_index: driversData.length % driverImages.length,
        status: "Available",
        rating: 0,
        salary: 0,
        napsa: 0,
        nhima: 0,
        deductions: 0,
        trips_count: 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fleet_drivers"] });
      setShowRegisterDriver(false);
      setDriverForm(emptyDriverForm);
      toast({ title: "Driver Registered", description: "New driver has been saved to the database." });
    },
    onError: (error: any) => {
      toast({ title: "Driver Registration Failed", description: error?.message || "Could not save driver.", variant: "destructive" });
    },
  });

  const makes = ["All", ...Array.from(new Set(fleet.map(t => t.make)))];
  const activeDrivers = driversData.filter(d => d.fullName !== "Unassigned");

  // Search filter for trucks
  const filtered = fleet.filter(t => {
    const matchMake = makeFilter === "All" || t.make === makeFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || t.id.toLowerCase().includes(q) || t.plate.toLowerCase().includes(q) || t.driver.toLowerCase().includes(q) || t.make.toLowerCase().includes(q) || t.model.toLowerCase().includes(q);
    return matchMake && matchSearch;
  });

  // Search filter for drivers
  const filteredDrivers = activeDrivers.filter(d => {
    const q = searchQuery.toLowerCase();
    return !q || d.fullName.toLowerCase().includes(q) || d.truck.toLowerCase().includes(q) || d.nrc.toLowerCase().includes(q) || d.license.toLowerCase().includes(q);
  });

  const selected = selectedAsset ? fleet.find(t => t.id === selectedAsset) : null;

  const handleRegisterTruck = () => {
    if (!truckForm.plate.trim() || !truckForm.make.trim() || !truckForm.model.trim()) {
      toast({ title: "Missing fields", description: "Plate, make, and model are required.", variant: "destructive" });
      return;
    }

    createTruckMutation.mutate();
  };

  const handleRegisterDriver = () => {
    if (!driverForm.fullName.trim()) {
      toast({ title: "Missing fields", description: "Driver full name is required.", variant: "destructive" });
      return;
    }

    createDriverMutation.mutate();
  };

  return (
    <DashboardLayout role={role} onRoleChange={setRole} darkMode={theme.darkMode} onToggleDark={toggleDark} currency={currency} onToggleCurrency={toggleCurrency} rate={rate}>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Fleet Assets</h1>
          <p className="text-sm text-muted-foreground">{fleet.length} trucks · {activeDrivers.length} drivers · {workshopStaff.length} workshop staff</p>
        </div>
        <div className="flex gap-2">
          {assetTab === "trucks" && (
            <button onClick={() => setShowRegisterAsset(true)} className="rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 transition-all flex items-center gap-1.5"><Plus size={12} />Register Asset</button>
          )}
          {assetTab === "drivers" && (
            <button onClick={() => setShowRegisterDriver(true)} className="rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 transition-all flex items-center gap-1.5"><Plus size={12} />Register Driver</button>
          )}
          {assetTab === "staff" && (
            <button onClick={() => toast({ title: "Coming Soon", description: "Staff registration will be available in the next update." })} className="rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 transition-all flex items-center gap-1.5"><Plus size={12} />Add Staff</button>
          )}
        </div>
      </div>

      {/* Tabs: Trucks / Drivers / Staff */}
      <div className="mb-4 flex rounded-xl border border-border bg-muted/30 p-1">
        <button onClick={() => setAssetTab("trucks")} className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${assetTab === "trucks" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
          <Truck size={12} /> Trucks ({fleet.length})
        </button>
        {role !== "Workshop Staff" && (
          <button onClick={() => setAssetTab("drivers")} className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${assetTab === "drivers" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            <Users size={12} /> Drivers ({activeDrivers.length})
          </button>
        )}
        <button onClick={() => setAssetTab("staff")} className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${assetTab === "staff" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
          <HardHat size={12} /> Workshop Staff ({workshopStaff.length})
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder={assetTab === "trucks" ? "Search by plate, truck ID, driver name, or make..." : "Search by driver name, truck ID, NRC, or license..."}
          className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
      </div>

      {/* TRUCKS TAB */}
      {assetTab === "trucks" && (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {makes.map(m => (
              <button key={m} onClick={() => setMakeFilter(m)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${makeFilter === m ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}>{m}</button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((t) => {
              const profit = t.revenue - t.expenses;
              const profitable = profit > 0;
              const hasComplianceIssue = t.compliance.some(c => c.status !== "Valid");
              return (
                <div key={t.id} onClick={() => { setSelectedAsset(t.id); setDetailTab("service"); }} className="group rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5 cursor-pointer overflow-hidden">
                  <div className="relative h-32 overflow-hidden">
                    <img src={truckImages[t.imageIndex]} alt={`${t.make} ${t.model}`} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                    {hasComplianceIssue && (
                      <div className="absolute top-2 right-2 rounded-full bg-nexuz-red/90 p-1"><AlertTriangle size={10} className="text-white" /></div>
                    )}
                    <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between">
                      <div>
                        <p className="font-mono text-sm font-bold text-foreground drop-shadow">{maskTruckId(t.id)}</p>
                        <p className="text-[10px] text-muted-foreground drop-shadow">{t.plate}</p>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold backdrop-blur-sm ${
                        t.condition === "Excellent" ? "bg-nexuz-green/20 text-nexuz-green" :
                        t.condition === "Good" ? "bg-primary/20 text-primary" :
                        t.condition === "Fair" ? "bg-nexuz-amber/20 text-nexuz-amber" :
                        "bg-nexuz-red/20 text-nexuz-red"
                      }`}>{t.condition}</span>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-semibold text-foreground">{t.make} {t.model} ({t.year})</p>
                    <p className="text-[10px] text-muted-foreground mb-2">{t.driver} · {t.trips} trips</p>
                    {role !== "Workshop Staff" && (
                      <div className="flex items-center justify-between rounded-lg bg-muted/50 px-2.5 py-1.5 border border-border">
                        {profitable ? <TrendingUp size={12} className="text-nexuz-green" /> : <TrendingDown size={12} className="text-nexuz-red" />}
                        <span className={`font-mono text-xs font-bold ${profitable ? "text-nexuz-green" : "text-nexuz-red"}`}>
                          P/L: {profitable ? "+" : ""}{format(profit)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* DRIVERS TAB */}
      {assetTab === "drivers" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredDrivers.map((d, i) => (
            <div key={i} onClick={() => setSelectedDriver(i)} className="group rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5 cursor-pointer overflow-hidden">
              <div className="flex items-center gap-3 p-3.5">
                <div className="relative shrink-0">
                  <img src={driverImages[d.imageIndex]} alt={d.fullName} className="h-14 w-14 rounded-xl object-cover shadow-sm ring-2 ring-border" />
                  <span className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-card ${d.status === "On Route" ? "bg-nexuz-green" : d.status === "Available" ? "bg-nexuz-blue" : d.status === "At Border" ? "bg-nexuz-amber" : "bg-muted-foreground"}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-foreground truncate">{d.fullName}</h3>
                    {d.rating > 0 && (
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Star size={10} className="text-nexuz-amber fill-nexuz-amber" />
                        <span className="text-[10px] font-bold text-foreground">{d.rating}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground truncate">{d.nrc} · {d.license}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${d.status === "On Route" ? "bg-nexuz-green/20 text-nexuz-green" : d.status === "Available" ? "bg-primary/20 text-primary" : d.status === "At Border" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-muted text-muted-foreground"}`}>{d.status}</span>
                    <span className="font-mono rounded bg-muted px-1.5 py-0.5 text-[9px] font-bold text-primary">{d.truck}</span>
                  </div>
                </div>
              </div>
              <div className="border-t border-border px-3.5 py-2.5">
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div><p className="text-[9px] text-muted-foreground">Salary</p><p className="font-mono text-[11px] font-bold text-foreground">{format(d.salary)}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">NAPSA</p><p className="font-mono text-[11px] font-bold text-nexuz-amber">{format(d.napsa)}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">Net</p><p className="font-mono text-[11px] font-bold text-nexuz-green">{format(d.salary - d.napsa - d.nhima - d.deductions)}</p></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* WORKSHOP STAFF TAB */}
      {assetTab === "staff" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {workshopStaff.map((s, i) => (
            <div key={i} onClick={() => setSelectedStaff(i)} className="group rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5 cursor-pointer overflow-hidden">
              <div className="flex items-center gap-3 p-3.5">
                <div className="relative shrink-0">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl overflow-hidden shadow-sm ring-2 ring-border">
                    <img src={staffImages[s.imageIndex]} alt={s.name} className="h-full w-full object-cover" />
                  </div>
                  <span className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-card ${s.status === "On Duty" ? "bg-nexuz-green" : "bg-muted-foreground"}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-foreground truncate">{s.name}</h3>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Star size={10} className="text-nexuz-amber fill-nexuz-amber" />
                      <span className="text-[10px] font-bold text-foreground">{s.rating}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-primary font-semibold">{s.role}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{s.speciality}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${s.status === "On Duty" ? "bg-nexuz-green/20 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>{s.status}</span>
                    <span className="font-mono rounded bg-muted px-1.5 py-0.5 text-[9px] font-bold text-accent">{s.jobsCompleted} jobs</span>
                  </div>
                </div>
              </div>
              <div className="border-t border-border px-3.5 py-2.5">
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div><p className="text-[9px] text-muted-foreground">Salary</p><p className="font-mono text-[11px] font-bold text-foreground">{format(s.salary)}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">NAPSA</p><p className="font-mono text-[11px] font-bold text-nexuz-amber">{format(s.napsa)}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">Net</p><p className="font-mono text-[11px] font-bold text-nexuz-green">{format(s.salary - s.napsa - s.nhima)}</p></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setSelectedAsset(null)}>
          <div className="mx-4 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="relative h-44">
              <img src={truckImages[selected.imageIndex]} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
              <button onClick={() => setSelectedAsset(null)} className="absolute top-3 right-3 rounded-full bg-card/80 p-2 backdrop-blur hover:bg-card transition"><X size={14} className="text-foreground" /></button>
              <div className="absolute bottom-4 left-4">
                <h2 className="font-display text-xl font-bold text-foreground">{maskTruckId(selected.id)} — {selected.make} {selected.model}</h2>
                <p className="text-xs text-muted-foreground">{selected.plate} · {selected.year} · {selected.mileage}</p>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { icon: Gauge, label: "Mileage", value: selected.mileage },
                  { icon: Fuel, label: "Fuel", value: `${selected.fuel}%` },
                  { icon: Calendar, label: "Next Service", value: selected.nextService },
                  { icon: Wrench, label: "Condition", value: selected.condition },
                ].map((d, j) => (
                  <div key={j} className="rounded-xl bg-muted/50 p-3 border border-border text-center">
                    <d.icon size={14} className="mx-auto mb-1 text-primary" />
                    <p className="text-[10px] text-muted-foreground">{d.label}</p>
                    <p className="text-sm font-bold text-foreground">{d.value}</p>
                  </div>
                ))}
              </div>
              {role !== "Workshop Staff" && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-nexuz-green/10 p-3 border border-nexuz-green/20 text-center">
                    <p className="text-[10px] text-muted-foreground">Revenue</p>
                    <p className="font-display text-lg font-bold text-nexuz-green">{format(selected.revenue)}</p>
                  </div>
                  <div className="rounded-xl bg-nexuz-red/10 p-3 border border-nexuz-red/20 text-center">
                    <p className="text-[10px] text-muted-foreground">Expenses</p>
                    <p className="font-display text-lg font-bold text-nexuz-red">{format(selected.expenses)}</p>
                  </div>
                  <div className={`rounded-xl p-3 border text-center ${selected.revenue > selected.expenses ? "bg-nexuz-green/10 border-nexuz-green/20" : "bg-nexuz-red/10 border-nexuz-red/20"}`}>
                    <p className="text-[10px] text-muted-foreground">P/L</p>
                    <p className={`font-display text-lg font-bold ${selected.revenue > selected.expenses ? "text-nexuz-green" : "text-nexuz-red"}`}>{format(selected.revenue - selected.expenses)}</p>
                  </div>
                </div>
              )}
              <div className="flex rounded-xl border border-border bg-muted/30 p-1 overflow-x-auto">
                {([
                  { key: "service" as const, label: "Service History", icon: Clock },
                  { key: "serial" as const, label: "Serial IDs", icon: Shield },
                  { key: "compliance" as const, label: "Compliance", icon: AlertTriangle },
                  { key: "workshop" as const, label: "Workshop & POs", icon: Wrench },
                ]).map(tab => (
                  <button key={tab.key} onClick={() => setDetailTab(tab.key)} className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition whitespace-nowrap px-2 ${detailTab === tab.key ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                    <tab.icon size={12} />{tab.label}
                  </button>
                ))}
              </div>
              {detailTab === "service" && (
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="bg-muted/30 px-4 py-2 border-b border-border"><p className="text-xs font-semibold text-foreground">Service History — {selected.make} {selected.model}</p></div>
                  <div className="divide-y divide-border max-h-64 overflow-y-auto scrollbar-hide">
                    {selected.serviceHistory.map((s, j) => (
                      <div key={j} className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition">
                        <div className="flex items-center gap-3">
                          <div className={`h-2 w-2 rounded-full ${s.status === "Completed" ? "bg-nexuz-green" : s.status === "In Progress" ? "bg-nexuz-amber status-pulse" : "bg-primary"}`} />
                          <div>
                            <p className="text-sm font-medium text-foreground">{s.type}</p>
                            <p className="text-[10px] text-muted-foreground">{s.description}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">{s.date} · {s.mechanic}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          {s.cost > 0 && <p className="font-mono text-xs font-bold text-foreground">{format(s.cost)}</p>}
                          <span className={`text-[10px] font-bold ${s.status === "Completed" ? "text-nexuz-green" : s.status === "In Progress" ? "text-nexuz-amber" : "text-primary"}`}>{s.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailTab === "serial" && (
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="bg-muted/30 px-4 py-2 border-b border-border"><p className="text-xs font-semibold text-foreground">Serial ID Vault — {maskTruckId(selected.id)}</p></div>
                  <div className="divide-y divide-border">
                    {[
                      { label: "Tyre Serial", value: selected.tyreSerial, icon: "🛞" },
                      { label: "Turbo Serial", value: selected.turboSerial, icon: "⚙️" },
                      { label: "Injector Serial", value: selected.injectorSerial, icon: "💉" },
                      { label: "Alternator Serial", value: selected.alternatorSerial, icon: "⚡" },
                    ].map((item, j) => (
                      <div key={j} className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition">
                        <div className="flex items-center gap-2"><span>{item.icon}</span><span className="text-sm text-foreground">{item.label}</span></div>
                        <span className="font-mono text-xs font-bold text-primary bg-primary/10 rounded-lg px-2.5 py-1">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailTab === "compliance" && (
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="bg-muted/30 px-4 py-2 border-b border-border"><p className="text-xs font-semibold text-foreground">Fitness & Compliance</p></div>
                  <div className="divide-y divide-border">
                    {selected.compliance.map((c, j) => (
                      <div key={j} className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition">
                        <div className="flex items-center gap-2">
                          {c.status === "Valid" ? <CheckCircle size={14} className="text-nexuz-green" /> : c.status === "Expiring" ? <AlertTriangle size={14} className="text-nexuz-amber" /> : <AlertTriangle size={14} className="text-nexuz-red" />}
                          <div>
                            <p className="text-sm font-medium text-foreground">{c.type}</p>
                            <p className="text-[10px] text-muted-foreground">Expires: {c.expiry}</p>
                          </div>
                        </div>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.status === "Valid" ? "bg-nexuz-green/20 text-nexuz-green" : c.status === "Expiring" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>
                          {c.status === "Valid" ? `${c.daysLeft}d remaining` : c.status === "Expiring" ? `${c.daysLeft}d — RENEW` : "EXPIRED — BLOCKED"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailTab === "workshop" && (() => {
                const truckJCs = jobCards.filter(jc => jc.truckId === selected.id);
                const truckPOs: any[] = [];
                const totalPartsCost = truckJCs.reduce((s, jc) => s + jc.parts.reduce((ps, p) => ps + p.cost, 0), 0);
                const totalLabourCost = truckJCs.reduce((s, jc) => s + jc.labourCost, 0);
                return (
                  <div className="space-y-4">
                    {/* Truck Workshop Summary */}
                    {role !== "Workshop Staff" && (
                      <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-xl bg-muted/50 p-3 border border-border text-center">
                          <DollarSign size={14} className="mx-auto mb-1 text-primary" />
                          <p className="text-[10px] text-muted-foreground">Parts Cost</p>
                          <p className="font-mono text-sm font-bold text-foreground">{format(totalPartsCost)}</p>
                        </div>
                        <div className="rounded-xl bg-muted/50 p-3 border border-border text-center">
                          <Users size={14} className="mx-auto mb-1 text-nexuz-purple" />
                          <p className="text-[10px] text-muted-foreground">Labour Cost</p>
                          <p className="font-mono text-sm font-bold text-foreground">{format(totalLabourCost)}</p>
                        </div>
                        <div className="rounded-xl bg-nexuz-red/10 p-3 border border-nexuz-red/20 text-center">
                          <Wrench size={14} className="mx-auto mb-1 text-nexuz-red" />
                          <p className="text-[10px] text-muted-foreground">Total Workshop</p>
                          <p className="font-mono text-sm font-bold text-nexuz-red">{format(totalPartsCost + totalLabourCost)}</p>
                        </div>
                      </div>
                    )}

                    {/* Job Cards */}
                    <div className="rounded-xl border border-border overflow-hidden">
                      <div className="bg-muted/30 px-4 py-2 border-b border-border flex items-center gap-2">
                        <Wrench size={12} className="text-primary" />
                        <p className="text-xs font-semibold text-foreground">Job Cards ({truckJCs.length})</p>
                      </div>
                      {truckJCs.length > 0 ? (
                        <div className="divide-y divide-border max-h-48 overflow-y-auto scrollbar-hide">
                          {truckJCs.map(jc => (
                            <div key={jc.id} className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition">
                              <div className="flex items-center gap-3">
                                <div className={`h-2 w-2 rounded-full ${jc.status === "Completed" ? "bg-nexuz-green" : jc.status === "In Progress" ? "bg-nexuz-amber" : jc.status === "Open" ? "bg-nexuz-red" : "bg-primary"}`} />
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-foreground">{jc.id}</span>
                                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${jc.status === "Completed" ? "bg-nexuz-green/20 text-nexuz-green" : jc.status === "In Progress" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>{jc.status}</span>
                                    {jc.labourType === "Freelancer" && <span className="rounded bg-nexuz-purple/10 px-1 py-0.5 text-[8px] font-bold text-nexuz-purple">Freelancer</span>}
                                  </div>
                                  <p className="text-[10px] text-muted-foreground mt-0.5">{jc.issue} · {jc.createdDate}</p>
                                </div>
                              </div>
                              {role !== "Workshop Staff" && (
                                <span className="font-mono text-xs font-bold text-foreground">{format(jc.totalCost + jc.labourCost)}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-6 text-center text-xs text-muted-foreground">No job cards for this truck</div>
                      )}
                    </div>

                    {/* Purchase Orders */}
                    <div className="rounded-xl border border-border overflow-hidden">
                      <div className="bg-muted/30 px-4 py-2 border-b border-border flex items-center gap-2">
                        <FileText size={12} className="text-primary" />
                        <p className="text-xs font-semibold text-foreground">Purchase Orders ({truckPOs.length})</p>
                      </div>
                      {truckPOs.length > 0 ? (
                        <div className="divide-y divide-border max-h-48 overflow-y-auto scrollbar-hide">
                          {truckPOs.map(po => (
                            <div key={po.id} className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs font-bold text-foreground">{po.id}</span>
                                  <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${po.status === "Costed" ? "bg-nexuz-green/20 text-nexuz-green" : po.status === "Closed" ? "bg-muted text-muted-foreground" : po.status === "Receipt Attached" ? "bg-nexuz-amber/20 text-nexuz-amber" : "bg-nexuz-red/20 text-nexuz-red"}`}>{po.status}</span>
                                  {po.receiptUploaded && <span className="text-[8px] text-nexuz-green font-bold">📎 Receipt</span>}
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-0.5">{po.description} · {po.date}</p>
                              </div>
                              <span className="font-mono text-xs font-bold text-foreground">K{po.total.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-6 text-center text-xs text-muted-foreground">No purchase orders for this truck</div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* DRIVER DETAIL MODAL */}
      {selectedDriver !== null && (() => {
        const d = filteredDrivers[selectedDriver];
        if (!d) return null;
        const netPay = d.salary - d.napsa - d.nhima - d.deductions;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setSelectedDriver(null)}>
            <div className="mx-4 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="relative bg-gradient-to-r from-primary/15 to-accent/10 p-5">
                <button onClick={() => setSelectedDriver(null)} className="absolute top-3 right-3 rounded-full bg-card/80 p-2 backdrop-blur hover:bg-card transition"><X size={14} className="text-foreground" /></button>
                <div className="flex items-center gap-4">
                  <img src={driverImages[d.imageIndex]} alt={d.fullName} className="h-18 w-18 rounded-2xl object-cover shadow-lg ring-2 ring-card" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-foreground">{d.fullName}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      {d.rating > 0 && <><Star size={12} className="text-nexuz-amber fill-nexuz-amber" /><span className="text-xs font-bold text-foreground">{d.rating}</span></>}
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${d.status === "On Route" ? "bg-nexuz-green/20 text-nexuz-green" : d.status === "Available" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>{d.status}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: CreditCard, label: "NRC", value: d.nrc },
                    { icon: Truck, label: "Truck", value: d.truck },
                    { icon: Shield, label: "License", value: `${d.license} · ${d.licenseExpiry}` },
                    { icon: Calendar, label: "Joined", value: d.joined },
                  ].map((item, j) => (
                    <div key={j} className="rounded-xl bg-muted/50 p-2.5 border border-border">
                      <div className="flex items-center gap-1 mb-0.5"><item.icon size={10} className="text-primary" /><span className="text-[9px] text-muted-foreground uppercase tracking-wider">{item.label}</span></div>
                      <p className="text-sm font-medium text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Phone size={10} />{d.phone}</span>
                  <span className="flex items-center gap-1"><Mail size={10} />{d.email}</span>
                </div>
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="bg-muted/30 px-4 py-2 border-b border-border"><p className="text-xs font-bold text-foreground">Payroll Breakdown</p></div>
                  <div className="p-4 space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Gross Salary</span><span className="font-mono font-bold text-foreground">{format(d.salary)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">NAPSA (5%)</span><span className="font-mono font-semibold text-nexuz-amber">-{format(d.napsa)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">NHIMA (1%)</span><span className="font-mono font-semibold text-nexuz-amber">-{format(d.nhima)}</span></div>
                    {d.deductions > 0 && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Workshop Deductions</span><span className="font-mono font-semibold text-nexuz-red">-{format(d.deductions)}</span></div>}
                    <div className="flex justify-between text-sm border-t border-border pt-2"><span className="font-medium text-foreground">Net Pay</span><span className="font-display text-lg font-bold text-nexuz-green">{format(netPay)}</span></div>
                  </div>
                </div>
                <div className="flex justify-between items-center rounded-xl bg-muted/50 px-4 py-3 border border-border">
                  <span className="text-sm text-muted-foreground">Total Trips</span>
                  <span className="font-display text-lg font-bold text-foreground">{d.trips}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* WORKSHOP STAFF DETAIL MODAL */}
      {selectedStaff !== null && (() => {
        const s = workshopStaff[selectedStaff];
        if (!s) return null;
        const netPay = s.salary - s.napsa - s.nhima;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setSelectedStaff(null)}>
            <div className="mx-4 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="relative bg-gradient-to-r from-primary/15 to-accent/10 p-5">
                <button onClick={() => setSelectedStaff(null)} className="absolute top-3 right-3 rounded-full bg-card/80 p-2 backdrop-blur hover:bg-card transition"><X size={14} className="text-foreground" /></button>
                <div className="flex items-center gap-4">
                  <div className="flex h-18 w-18 items-center justify-center rounded-2xl overflow-hidden shadow-lg ring-2 ring-card">
                    <img src={staffImages[s.imageIndex]} alt={s.name} className="h-full w-full object-cover" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-foreground">{s.name}</h2>
                    <p className="text-xs text-primary font-semibold">{s.role}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Star size={12} className="text-nexuz-amber fill-nexuz-amber" /><span className="text-xs font-bold text-foreground">{s.rating}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${s.status === "On Duty" ? "bg-nexuz-green/20 text-nexuz-green" : "bg-muted text-muted-foreground"}`}>{s.status}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: CreditCard, label: "NRC", value: s.nrc },
                    { icon: HardHat, label: "Speciality", value: s.speciality },
                    { icon: Calendar, label: "Joined", value: s.joined },
                    { icon: Wrench, label: "Jobs Done", value: `${s.jobsCompleted} completed` },
                  ].map((item, j) => (
                    <div key={j} className="rounded-xl bg-muted/50 p-2.5 border border-border">
                      <div className="flex items-center gap-1 mb-0.5"><item.icon size={10} className="text-primary" /><span className="text-[9px] text-muted-foreground uppercase tracking-wider">{item.label}</span></div>
                      <p className="text-sm font-medium text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Phone size={10} />{s.phone}</span>
                  <span className="flex items-center gap-1"><Mail size={10} />{s.email}</span>
                </div>
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="bg-muted/30 px-4 py-2 border-b border-border"><p className="text-xs font-bold text-foreground">Payroll Breakdown</p></div>
                  <div className="p-4 space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Gross Salary</span><span className="font-mono font-bold text-foreground">{format(s.salary)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">NAPSA (5%)</span><span className="font-mono font-semibold text-nexuz-amber">-{format(s.napsa)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">NHIMA (1%)</span><span className="font-mono font-semibold text-nexuz-amber">-{format(s.nhima)}</span></div>
                    <div className="flex justify-between text-sm border-t border-border pt-2"><span className="font-medium text-foreground">Net Pay</span><span className="font-display text-lg font-bold text-nexuz-green">{format(netPay)}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* REGISTER ASSET MODAL */}
      {showRegisterAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setShowRegisterAsset(false)}>
          <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-foreground">Register New Asset</h2>
              <button onClick={() => setShowRegisterAsset(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>
            <div className="space-y-3">
              {[
                { key: "plate", label: "Truck Plate (e.g. BCC-1234)", placeholder: "BCC-1234" },
                { key: "make", label: "Make", placeholder: "Volvo" },
                { key: "model", label: "Model", placeholder: "FH13" },
                { key: "year", label: "Year", placeholder: "2024" },
                { key: "capacity", label: "Capacity (MT)", placeholder: "40" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{f.label}</label>
                  <input
                    value={truckForm[f.key as keyof typeof truckForm]}
                    onChange={(e) => setTruckForm((current) => ({ ...current, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={handleRegisterTruck}
              disabled={createTruckMutation.isPending}
              className="mt-4 w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
            >
              {createTruckMutation.isPending ? "Saving..." : "Register Asset"}
            </button>
          </div>
        </div>
      )}

      {/* REGISTER DRIVER MODAL */}
      {showRegisterDriver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setShowRegisterDriver(false)}>
          <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-foreground">Register New Driver</h2>
              <button onClick={() => setShowRegisterDriver(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
            </div>
            <div className="space-y-3">
              {[
                { key: "fullName", label: "Full Name", placeholder: "Joseph Mwansa" },
                { key: "nrc", label: "NRC Number", placeholder: "123456/78/1" },
                { key: "licenseNo", label: "License No", placeholder: "ZM123456" },
                { key: "licenseClass", label: "License Class", placeholder: "Class CE" },
                { key: "phone", label: "Phone", placeholder: "+260 97 123 4567" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{f.label}</label>
                  <input
                    value={driverForm[f.key as keyof typeof driverForm]}
                    onChange={(e) => setDriverForm((current) => ({ ...current, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              ))}
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Assign to Truck</label>
                <select
                  value={driverForm.truckId}
                  onChange={(e) => setDriverForm((current) => ({ ...current, truckId: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="">Unassigned</option>
                  {dbTrucks.map((truck) => (
                    <option key={truck.id} value={truck.id}>
                      {truck.internal_id} - {truck.plate}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={handleRegisterDriver}
              disabled={createDriverMutation.isPending}
              className="mt-4 w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
            >
              {createDriverMutation.isPending ? "Saving..." : "Register Driver"}
            </button>
          </div>
        </div>
      )}

      <NexyAI role={role} />
    </DashboardLayout>
  );
};

export default Assets;
