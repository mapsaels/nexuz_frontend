import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Zap, ArrowRight, Truck, Wrench, Calculator, Crown } from "lucide-react";
import { useCompany, BRAND_COLORS } from "@/contexts/CompanyContext";
import { useRole } from "@/contexts/RoleContext";
import { useAuth } from "@/contexts/AuthContext";
import { api, type UiRole } from "@/lib/api";
import { toast } from "sonner";

const generatePrefix = (name: string): string => {
  const clean = name.replace(/[^a-zA-Z\s]/g, "").trim().toUpperCase();
  if (!clean) return "NXZ";
  const words = clean.split(/\s+/);
  if (words.length >= 3) return words.slice(0, 3).map(w => w[0]).join("");
  if (words.length === 2) return (words[0][0] + words[1][0] + words[0][1]).substring(0, 3);
  return clean.substring(0, 3);
};

const roleOptions: { role: UiRole; icon: typeof Crown; desc: string }[] = [
  { role: "Director", icon: Crown, desc: "Full oversight & approvals" },
  { role: "Transport Manager", icon: Truck, desc: "Operations & fleet dispatch" },
  { role: "Accountant", icon: Calculator, desc: "Financials, PO/LO & reports" },
  { role: "Workshop Staff", icon: Wrench, desc: "Job cards & maintenance" },
];

const roleToDbRole = {
  Director: "director",
  "Transport Manager": "transport_manager",
  Accountant: "accountant",
  "Workshop Staff": "workshop_staff",
} as const;

const Onboarding = () => {
  const navigate = useNavigate();
  const { setConfig } = useCompany();
  const { setRole } = useRole();
  const { user, accountStatus, isAdmin, refreshUser } = useAuth();
  const [companyName, setCompanyName] = useState("");
  const [userName, setUserName] = useState("");
  const [demoEmail, setDemoEmail] = useState("");
  const [selectedColor, setSelectedColor] = useState("Electric Blue");
  const [selectedRole, setSelectedRole] = useState<UiRole>("Director");
  const [saving, setSaving] = useState(false);

  const prefix = generatePrefix(companyName);
  const previewTrucks = [1, 2, 3].map(i => `${prefix}-${String(i).padStart(2, "0")}`);
  const isDemo = !user && localStorage.getItem("nexuz-demo") === "true";

  useEffect(() => {
    if (user && isAdmin) {
      navigate("/admin", { replace: true });
    }
  }, [user, isAdmin, navigate]);

  if (user && accountStatus === "pending") {
    navigate("/pending", { replace: true });
    return null;
  }

  if (!user && !isDemo) {
    navigate("/auth", { replace: true });
    return null;
  }

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleLaunch = async () => {
    if (!companyName.trim() || !userName.trim()) return;
    if (isDemo && !isValidEmail(demoEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setSaving(true);

    try {
      if (user) {
        await api.completeOnboarding({
          company_name: companyName.trim(),
          user_name: userName.trim(),
          brand_color: BRAND_COLORS[selectedColor],
          fleet_prefix: prefix,
          role: roleToDbRole[selectedRole],
        });

        await refreshUser();
      }

      setConfig({
        companyName: companyName.trim(),
        userName: userName.trim(),
        brandColor: BRAND_COLORS[selectedColor],
        fleetPrefix: prefix,
        isOnboarded: true,
      });
      setRole(selectedRole);
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dark min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, hsl(222 47% 4%) 0%, hsl(222 47% 8%) 50%, hsl(240 30% 6%) 100%)" }}>
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full blur-[180px] pointer-events-none" style={{ background: `hsl(${BRAND_COLORS[selectedColor]} / 0.08)` }} />
      <div className="fixed bottom-1/4 right-1/4 h-64 w-64 rounded-full blur-[120px] pointer-events-none" style={{ background: "hsl(190 90% 50% / 0.04)" }} />

      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: "easeOut" }} className="relative w-full max-w-md">
        <div className="rounded-2xl border border-white/[0.06] p-8 backdrop-blur-xl" style={{ background: "hsl(222 35% 8% / 0.8)" }}>
          {isDemo && (
            <div className="mb-4 flex items-center justify-center">
              <span className="rounded-full border border-nexuz-amber/30 bg-nexuz-amber/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-nexuz-amber">
                Demo Mode
              </span>
            </div>
          )}

          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg" style={{ background: `linear-gradient(135deg, hsl(${BRAND_COLORS[selectedColor]}), hsl(190 90% 42%))` }}>
              <Zap size={24} className="text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              Nexuz <span style={{ background: `linear-gradient(135deg, hsl(${BRAND_COLORS[selectedColor]}), hsl(190 90% 50%))`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Ai</span>
            </h1>
            <p className="mt-1 text-sm text-white/50">{isDemo ? "Demo Environment" : "Fleet Intelligence Platform"}</p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-white/40">Company Name</label>
              <input value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="e.g. Zambia Logistics" className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-white/20 focus:ring-1 transition" />
              {companyName.trim() && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-2 flex items-center gap-2">
                  <Truck size={12} className="text-white/40" />
                  <span className="text-[10px] text-white/40">Fleet Preview:</span>
                  {previewTrucks.map(t => (
                    <span key={t} className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold" style={{ background: `hsl(${BRAND_COLORS[selectedColor]} / 0.15)`, color: `hsl(${BRAND_COLORS[selectedColor]})` }}>{t}</span>
                  ))}
                </motion.div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-white/40">Your Name</label>
              <input value={userName} onChange={e => setUserName(e.target.value)} placeholder="e.g. John Banda" className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-white/20 focus:ring-1 transition" />
            </div>

            {isDemo && (
              <div>
                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-white/40">Email Address</label>
                <input type="email" value={demoEmail} onChange={e => setDemoEmail(e.target.value)} placeholder="e.g. john@company.com" className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-white/20 focus:ring-1 transition" />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-white/40">Your Role</label>
              <div className="grid grid-cols-2 gap-2">
                {roleOptions.map(r => (
                  <button key={r.role} onClick={() => setSelectedRole(r.role)} className={`group relative flex items-center gap-2.5 rounded-xl border p-3 transition-all text-left ${selectedRole === r.role ? "border-white/30 bg-white/[0.06]" : "border-white/[0.04] hover:border-white/10"}`}>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110" style={{ background: selectedRole === r.role ? `hsl(${BRAND_COLORS[selectedColor]} / 0.2)` : "hsl(0 0% 100% / 0.04)" }}>
                      <r.icon size={14} style={{ color: selectedRole === r.role ? `hsl(${BRAND_COLORS[selectedColor]})` : "hsl(0 0% 100% / 0.4)" }} />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-[11px] font-bold leading-tight ${selectedRole === r.role ? "text-white" : "text-white/60"}`}>{r.role}</p>
                      <p className="text-[9px] text-white/30 leading-tight">{r.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-white/40">Brand Color</label>
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(BRAND_COLORS).map(([name, hsl]) => (
                  <button key={name} onClick={() => setSelectedColor(name)} className={`group relative flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-all ${selectedColor === name ? "border-white/30 bg-white/[0.06]" : "border-white/[0.04] hover:border-white/10"}`}>
                    <div className="h-6 w-6 rounded-full shadow-lg transition-transform group-hover:scale-110" style={{ background: `hsl(${hsl})`, boxShadow: selectedColor === name ? `0 0 20px hsl(${hsl} / 0.5)` : "none" }} />
                    <span className="text-[8px] font-medium text-white/40 leading-tight text-center">{name}</span>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={handleLaunch} disabled={!companyName.trim() || !userName.trim() || (isDemo && !isValidEmail(demoEmail)) || saving} className="w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition-all hover:brightness-110 hover:-translate-y-0.5 disabled:opacity-30 disabled:pointer-events-none" style={{ background: `linear-gradient(135deg, hsl(${BRAND_COLORS[selectedColor]}), hsl(190 90% 42%))`, boxShadow: `0 8px 30px hsl(${BRAND_COLORS[selectedColor]} / 0.3)` }}>
              {saving ? "Saving..." : <>{isDemo ? "Launch Demo" : `Launch as ${selectedRole}`} <ArrowRight size={16} /></>}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Onboarding;
