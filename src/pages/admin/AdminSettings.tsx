import { useState } from "react";
import { Globe, MapPin, DollarSign, Bell, Languages, Plus, ToggleLeft, ToggleRight, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const currencies = ["USD", "ZMW", "ZAR", "TZS", "MWK", "BWP", "NAD", "MZN", "AOA"];
const languages = ["English", "French", "Portuguese", "Swahili"];

const moduleToggles = [
  { name: "Core Track GPS", enabled: true },
  { name: "AI Analytics", enabled: true },
  { name: "Maintenance Module", enabled: true },
  { name: "Document Management", enabled: true },
  { name: "Financial Reports", enabled: false },
];

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("countries");
  const [modules, setModules] = useState(moduleToggles);

  const { data: countries = [], isLoading } = useQuery({
    queryKey: ["platform_countries"],
    queryFn: async () => (await api.admin.listCountries()).countries,
  });

  const toggleModule = (name: string) => {
    setModules((prev) => prev.map((m) => (m.name === name ? { ...m, enabled: !m.enabled } : m)));
  };

  const tabs = [
    { id: "countries", label: "Countries", icon: Globe },
    { id: "routes", label: "POL-POD Routes", icon: MapPin },
    { id: "currencies", label: "Currencies", icon: DollarSign },
    { id: "languages", label: "Languages", icon: Languages },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "modules", label: "Modules", icon: ToggleRight },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">System Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Platform configuration, data management, and global module toggles</p>
      </div>

      <div className="flex gap-1 rounded-xl border border-border bg-card p-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition ${
              activeTab === tab.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "countries" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">SADC Countries</h3>
            <button className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition">
              <Plus size={12} /> Add Country
            </button>
          </div>
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 size={20} className="animate-spin text-primary" /></div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {countries.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 hover:border-primary/20 transition">
                  <span className="text-sm text-foreground">{c.name}</span>
                  <span className={`h-2 w-2 rounded-full ${c.is_active ? "bg-nexuz-green" : "bg-muted-foreground"}`} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "routes" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Point of Loading → Point of Delivery Routes</h3>
            <button className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition">
              <Plus size={12} /> Add Route
            </button>
          </div>
          <div className="space-y-2">
            {["Lusaka → Dar es Salaam", "Johannesburg → Maputo", "Lilongwe → Nacala", "Harare → Beira", "Lubumbashi → Ndola", "Gaborone → Windhoek", "Lusaka → Beira", "Harare → Johannesburg"].map((route) => (
              <div key={route} className="flex items-center justify-between rounded-lg border border-border px-4 py-3 hover:border-primary/20 transition">
                <span className="text-sm text-foreground">{route}</span>
                <button className="text-xs text-muted-foreground hover:text-foreground transition">Edit</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "currencies" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Supported Currencies</h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
            {currencies.map((c) => (
              <div key={c} className="flex items-center justify-center rounded-lg border border-border py-3 text-sm font-bold text-foreground hover:border-primary/20 transition">
                {c}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "languages" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Platform Languages</h3>
          <div className="space-y-2">
            {languages.map((l) => (
              <div key={l} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                <span className="text-sm text-foreground">{l}</span>
                <span className="rounded-full bg-nexuz-green/10 px-2 py-0.5 text-[10px] font-semibold text-nexuz-green">Active</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "notifications" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Notification Rules</h3>
          <div className="space-y-3">
            {["New company registration", "Failed payment alert", "API error threshold exceeded", "Fleet limit approaching", "Subscription expiry warning"].map((rule) => (
              <div key={rule} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                <span className="text-sm text-foreground">{rule}</span>
                <button className="relative h-5 w-9 rounded-full bg-primary transition">
                  <span className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-primary-foreground transition" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "modules" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Toggle Global Modules</h3>
          <div className="space-y-3">
            {modules.map((mod) => (
              <div key={mod.name} className={`flex items-center justify-between rounded-lg border p-4 transition ${mod.enabled ? "border-primary/20 bg-primary/[0.02]" : "border-border bg-card"}`}>
                <span className="text-sm font-medium text-foreground">{mod.name}</span>
                <button onClick={() => toggleModule(mod.name)}>
                  {mod.enabled ? (
                    <ToggleRight size={28} className="text-primary" />
                  ) : (
                    <ToggleLeft size={28} className="text-muted-foreground" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSettings;
