import { motion } from "framer-motion";
import { Check, Zap, MapPin, ArrowRight, Monitor } from "lucide-react";
import { Link } from "react-router-dom";

const tiers = [
  { name: "Tier 1", range: "1 – 15 Trucks", price: 17, perLabel: "/truck/mo" },
  { name: "Tier 2", range: "16 – 30 Trucks", price: 15, perLabel: "/truck/mo", popular: true },
  { name: "Tier 3", range: "31 – 75 Trucks", price: 13, perLabel: "/truck/mo" },
  { name: "Tier 4", range: "76+ Trucks", price: 0, perLabel: "", contact: true },
];

const aiFeatures = [
  "Fleet Operations Dashboard",
  "Workshop Management",
  "Finance & ZRA Smart Invoice Readiness",
  "AI Alerts & Insights",
  "Role-Based Dashboards",
  "Analytics & Reporting",
  "Cloud Platform Access",
];

const trackingFeatures = [
  "Real-Time GPS Tracking",
  "Trip History",
  "Geofencing Alerts",
  "Driver Behavior Monitoring",
  "Fleet Route Visibility",
  "Integrated with NEXUZ Ai Dashboards",
];

const PricingTable = ({
  title,
  icon: Icon,
  features,
  gradient,
  delay,
}: {
  title: string;
  icon: React.ElementType;
  features: string[];
  gradient: string;
  delay: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay }}
    className="flex-1 min-w-0"
  >
    {/* Product Header */}
    <div className={`rounded-t-2xl ${gradient} p-4 sm:p-5`}>
      <div className="flex items-center gap-2.5 mb-1">
        <div className="rounded-xl bg-primary-foreground/10 p-2 backdrop-blur-sm">
          <Icon size={18} className="text-primary-foreground" />
        </div>
        <h3 className="font-display text-lg sm:text-xl font-bold text-primary-foreground">{title}</h3>
      </div>
    </div>

    {/* Tier Cards */}
    <div className="space-y-0 border-x border-nexuz-dark-border">
      {tiers.map((t, i) => (
        <div
          key={i}
          className={`flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-nexuz-dark-border transition hover:bg-nexuz-dark-card/60 ${t.popular ? "bg-primary/5 border-l-2 border-l-primary" : "bg-nexuz-dark-card/30"}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div>
              <p className="text-sm font-bold text-primary-foreground">{t.name}</p>
              <p className="text-[11px] text-muted-foreground">{t.range}</p>
            </div>
            {t.popular && (
              <span className="hidden sm:inline-flex rounded-full bg-primary/20 px-2 py-0.5 text-[9px] font-bold text-primary uppercase tracking-wider">
                Popular
              </span>
            )}
          </div>
          <div className="text-right shrink-0">
            {t.contact ? (
              <Link to="/onboarding" className="text-sm font-bold text-primary hover:underline">
                Contact Us →
              </Link>
            ) : (
              <>
                <span className="font-display text-xl sm:text-2xl font-bold text-primary-foreground">${t.price}</span>
                <span className="text-xs text-muted-foreground">{t.perLabel}</span>
              </>
            )}
          </div>
        </div>
      ))}
    </div>

    {/* Features */}
    <div className="rounded-b-2xl border border-t-0 border-nexuz-dark-border bg-nexuz-dark-card/20 p-4 sm:p-5">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">All tiers include</p>
      <ul className="space-y-2">
        {features.map((f, j) => (
          <li key={j} className="flex items-center gap-2 text-sm text-muted-foreground">
            <Check size={13} className="text-nexuz-green shrink-0" /> {f}
          </li>
        ))}
      </ul>
    </div>
  </motion.div>
);

const PricingSection = () => (
  <section id="pricing" className="border-t border-nexuz-dark-border bg-nexuz-dark py-16 sm:py-24">
    <div className="mx-auto max-w-6xl px-5 sm:px-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-6 sm:mb-10 text-center">
        <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">Per-Truck Pricing</p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground lg:text-5xl">
          Simple fleet pricing
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
          All features included. Larger fleets receive lower per-truck pricing.
        </p>
      </motion.div>

      {/* Integration Note */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-8 sm:mb-12 mx-auto max-w-2xl rounded-xl nexuz-card-dark p-4 text-center"
      >
        <div className="flex items-center justify-center gap-2 mb-1.5">
          <Zap size={14} className="text-primary" />
          <span className="text-xs font-bold text-primary-foreground">Better Together</span>
        </div>
        <p className="text-xs text-muted-foreground">
          NEXUZ Ai and Core Track can be used independently or together as a fully integrated logistics platform.
        </p>
      </motion.div>

      {/* Two Pricing Tables */}
      <div className="flex flex-col gap-6 md:flex-row md:gap-8">
        <PricingTable
          title="NEXUZ Ai Platform"
          icon={Monitor}
          features={aiFeatures}
          gradient="bg-gradient-to-r from-primary/80 to-primary/40"
          delay={0}
        />
        <PricingTable
          title="Core Track — Our Tracking Partner"
          icon={MapPin}
          features={trackingFeatures}
          gradient="bg-gradient-to-r from-accent/80 to-accent/40"
          delay={0.15}
        />
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-8 sm:mt-12 text-center"
      >
        <Link
          to="/onboarding"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-4 text-sm font-bold text-primary-foreground transition hover:brightness-110 nexuz-glow"
        >
          Get Started <ArrowRight size={16} />
        </Link>
        <p className="mt-3 text-xs text-muted-foreground">All features included · Cancel anytime</p>
      </motion.div>
    </div>
  </section>
);

export default PricingSection;
