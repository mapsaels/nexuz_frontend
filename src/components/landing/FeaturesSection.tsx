import { motion } from "framer-motion";
import { Lock, ClipboardCheck, Truck, BarChart3, FileText, Bell, Users, Wallet, Wrench, Shield, MapPin } from "lucide-react";

type Feature = {
  icon: React.ElementType;
  title: string;
  desc: string;
  hsl: string; // raw HSL values for inline styles
  signature?: boolean;
  badge?: string;
};

const features: Feature[] = [
  // Signature — bright neon
  { icon: Lock, title: "Hardlock System", desc: "Truck ID enforcement, POD verification, and staff activity tracking — every action locked, tracked, and documented.", hsl: "50 100% 50%", signature: true },
  { icon: Wrench, title: "Virtual Workshop", desc: "Expert maintenance management with digital job cards, spares catalog, labor tracking & per-truck P/L — keeping your fleet in peak condition.", hsl: "213 94% 48%", signature: true },
  { icon: Shield, title: "ZRA Smart Invoice", desc: "Fully compliant with ZRA Smart Invoice regulations — automated validation, QR references, and audit-ready tax trails.", hsl: "152 69% 45%", signature: true, badge: "Certified" },
  // Standard — softer
  { icon: ClipboardCheck, title: "Fully Tracked & Documented", desc: "Every trip, every load, every transaction — digitally recorded with timestamps, photos, and audit trails.", hsl: "190 90% 50%" },
  { icon: MapPin, title: "Core Track GPS", desc: "Real-time GPS tracking across SADC corridors with geofence alerts and route optimization — powered by Core Track.", hsl: "175 50% 45%" },
  { icon: BarChart3, title: "Trip Analytics", desc: "Live revenue tracking, fleet utilization, and profit margins at a glance with beautiful charts.", hsl: "25 85% 55%" },
  { icon: FileText, title: "Automated Reporting", desc: "Smart loading orders with bulk IDs, status tracking, POD verification, and costing gate logic.", hsl: "270 50% 65%" },
  { icon: Bell, title: "Alerts & Notifications", desc: "Real-time notifications for geofence breaches, fuel anomalies, border delays, and maintenance deadlines.", hsl: "5 70% 58%" },
  { icon: Users, title: "Multi-Fleet Management", desc: "Director, Accountant, Transport Manager, and Workshop views with dedicated toolsets and role-based access.", hsl: "140 55% 50%" },
  { icon: Wallet, title: "Smart Billing", desc: "Dynamic Rate × Tonnage calculator with upfront percentages, K/$ toggle, and automated ZRA-compliant invoicing.", hsl: "210 60% 55%" },
];

const c = (hsl: string, alpha: number) => `hsla(${hsl.replace(/ /g, ", ")}, ${alpha})`;

const SignatureCard = ({ f, i }: { f: Feature; i: number }) => (
  <motion.div
    key={f.title}
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: i * 0.1 }}
    className="group relative cursor-pointer overflow-hidden rounded-2xl p-6 sm:p-7 transition-all hover:-translate-y-1.5"
    style={{
      border: `2px solid ${c(f.hsl, 0.4)}`,
      background: c(f.hsl, 0.05),
      boxShadow: "none",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = c(f.hsl, 0.6);
      e.currentTarget.style.boxShadow = `0 20px 40px -12px ${c(f.hsl, 0.2)}`;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = c(f.hsl, 0.4);
      e.currentTarget.style.boxShadow = "none";
    }}
  >
    <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full blur-3xl transition" style={{ background: c(f.hsl, 0.1) }} />
    <div className="relative">
      <div
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
        style={{ background: c(f.hsl, 0.2), color: `hsl(${f.hsl})`, boxShadow: `0 8px 20px -6px ${c(f.hsl, 0.15)}` }}
      >
        <f.icon size={28} />
      </div>
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <h3 className="font-display text-xl font-bold" style={{ color: `hsl(${f.hsl})` }}>{f.title}</h3>
        {f.badge && (
          <span
            className="rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider"
            style={{ background: c(f.hsl, 0.2), color: `hsl(${f.hsl})` }}
          >
            {f.badge}
          </span>
        )}
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
    </div>
  </motion.div>
);

const StandardCard = ({ f, i }: { f: Feature; i: number }) => (
  <motion.div
    key={f.title}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: i * 0.06 }}
    className="group cursor-pointer rounded-xl p-5 transition-all hover:-translate-y-1"
    style={{
      border: `1px solid ${c(f.hsl, 0.2)}`,
      background: c(f.hsl, 0.05),
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = c(f.hsl, 0.4);
      e.currentTarget.style.boxShadow = `0 12px 30px -8px ${c(f.hsl, 0.15)}`;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = c(f.hsl, 0.2);
      e.currentTarget.style.boxShadow = "none";
    }}
  >
    <div
      className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl transition"
      style={{ background: c(f.hsl, 0.15), color: `hsl(${f.hsl})` }}
    >
      <f.icon size={22} />
    </div>
    <h3 className="mb-1.5 font-display text-base font-semibold" style={{ color: `hsl(${f.hsl})` }}>{f.title}</h3>
    <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
  </motion.div>
);

const FeaturesSection = () => {
  const signature = features.filter(f => f.signature);
  const standard = features.filter(f => !f.signature);

  return (
    <section id="features" className="relative bg-nexuz-dark py-16 sm:py-24 overflow-hidden">
      {/* Background video */}
      <div className="absolute inset-0 pointer-events-none">
        <video autoPlay loop muted playsInline preload="auto" className="absolute inset-0 h-full w-full object-cover opacity-[0.04]" aria-hidden="true">
          <source src="/videos/hero-bg-robot.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-10 sm:mb-16 text-center">
          <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">Not just software</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground lg:text-5xl">
            An <span className="nexuz-gradient-text">AI co-pilot</span> for your fleet.
          </h2>
        </motion.div>

        {/* Signature — large cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 mb-5">
          {signature.map((f, i) => <SignatureCard key={f.title} f={f} i={i} />)}
        </div>

        {/* Standard — compact cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {standard.map((f, i) => <StandardCard key={f.title} f={f} i={i} />)}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
