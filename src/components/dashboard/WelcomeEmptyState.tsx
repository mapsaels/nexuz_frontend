import { motion } from "framer-motion";
import { Truck, Users, FileText, ArrowRight, Sparkles, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCompany } from "@/contexts/CompanyContext";

const steps = [
  {
    icon: Truck,
    title: "Add Your First Truck",
    description: "Register your fleet vehicles with plate numbers, make, and model to start tracking operations.",
    href: "/assets",
    cta: "Go to Assets",
    color: "from-primary to-accent",
    delay: 0.1,
  },
  {
    icon: Users,
    title: "Register Your Drivers",
    description: "Add driver profiles with license details and assign them to trucks for trip management.",
    href: "/assets",
    cta: "Add Drivers",
    color: "from-nexuz-cyan to-nexuz-green",
    delay: 0.2,
  },
  {
    icon: FileText,
    title: "Create a Loading Order",
    description: "Set up your first trip with cargo details, route, and assigned trucks to begin operations.",
    href: "/trips",
    cta: "Create Trip",
    color: "from-nexuz-green to-nexuz-cyan",
    delay: 0.3,
  },
];

const WelcomeEmptyState = () => {
  const navigate = useNavigate();
  const { config } = useCompany();

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-border bg-gradient-to-br from-card to-muted/30 p-6 sm:p-8 text-center"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/20">
          <Sparkles size={28} className="text-primary" />
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          Welcome to {config.companyName || "Your Workspace"}! 🎉
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          Your fleet intelligence platform is ready. Follow these steps to set up your operations and unlock AI-powered insights.
        </p>
      </motion.div>

      {/* Setup Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((step, i) => (
          <motion.button
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: step.delay }}
            onClick={() => navigate(step.href)}
            className="group relative rounded-xl border border-border bg-card p-5 text-left transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5"
          >
            <div className="flex items-start gap-4">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${step.color} shadow-md`}>
                <step.icon size={18} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground">{i + 1}</span>
                  <h3 className="text-sm font-bold text-foreground">{step.title}</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">{step.description}</p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:gap-2 transition-all">
                  {step.cta} <ArrowRight size={12} />
                </span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Quick Stats Placeholder */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        {[
          { label: "Trucks", value: "0", icon: Truck },
          { label: "Drivers", value: "0", icon: Users },
          { label: "Active Trips", value: "0", icon: FileText },
          { label: "AI Alerts", value: "0", icon: Sparkles },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4 text-center">
            <stat.icon size={16} className="mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{stat.label}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default WelcomeEmptyState;
