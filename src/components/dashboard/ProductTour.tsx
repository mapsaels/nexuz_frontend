import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Navigation, Truck, DollarSign, Wrench,
  Brain, ArrowRight, ArrowLeft, X, Sparkles, CheckCircle
} from "lucide-react";

export interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  selector?: string; // CSS selector to highlight
  position: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  gradient: string;
}

const tourSteps: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Nexuz AI",
    description: "Let's take a quick tour of your fleet management workstation. We'll walk you through the key features that help you manage trucks, drivers, finances, and operations — all from one dashboard.",
    icon: Sparkles,
    position: "center",
    gradient: "from-primary to-accent",
  },
  {
    id: "dashboard",
    title: "Fleet Dashboard",
    description: "Your command center. See real-time fleet status cards showing trucks On Track, Needs Attention, and Action Required — all updated live from Core Track GPS data.",
    icon: LayoutDashboard,
    selector: "[data-tour='fleet-status']",
    position: "top-left",
    gradient: "from-primary to-blue-500",
  },
  {
    id: "ai-insights",
    title: "AI-Powered Insights",
    description: "Nexuz AI continuously monitors your fleet and surfaces anomalies — route deviations, extended stops, fuel inefficiencies, and compliance risks — before they become problems.",
    icon: Brain,
    selector: "[data-tour='ai-insights']",
    position: "top-right",
    gradient: "from-purple-500 to-primary",
  },
  {
    id: "tracking",
    title: "Live GPS Tracking",
    description: "Powered by Core Track, see every truck on the map in real-time. Monitor border crossings, trip progress, and driver behavior across SADC corridors.",
    icon: Navigation,
    selector: "[data-tour='fleet-map']",
    position: "top-right",
    gradient: "from-nexuz-cyan to-nexuz-green",
  },
  {
    id: "assets",
    title: "Fleet & Driver Management",
    description: "Manage your entire fleet — trucks, trailers, and drivers. Track compliance documents, license expiries, service schedules, and assignment history.",
    icon: Truck,
    selector: "[data-tour='sidebar']",
    position: "top-left",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    id: "finance",
    title: "Finance & ZRA Compliance",
    description: "Create ZRA Smart Invoices, track revenue per truck, manage expenses, and generate audit-ready financial reports — all integrated with your fleet operations.",
    icon: DollarSign,
    selector: "[data-tour='sidebar']",
    position: "bottom-left",
    gradient: "from-nexuz-green to-emerald-500",
  },
  {
    id: "workshop",
    title: "Virtual Workshop",
    description: "Digital job cards, parts tracking, labour costing, and maintenance scheduling. The Hardlock System prevents trucks from being dispatched until repairs are signed off.",
    icon: Wrench,
    selector: "[data-tour='sidebar']",
    position: "bottom-left",
    gradient: "from-nexuz-purple to-violet-500",
  },
  {
    id: "roles",
    title: "Role-Based Access",
    description: "Switch between Director, Transport Manager, Accountant, and Workshop Staff views. Each role sees only the tools and data relevant to their department.",
    icon: LayoutDashboard,
    selector: "[data-tour='role-switcher']",
    position: "top-right",
    gradient: "from-primary to-accent",
  },
  {
    id: "done",
    title: "You're All Set!",
    description: "Explore the demo freely — click through dashboards, switch roles, and see how Nexuz AI can transform your fleet operations. When you're ready, sign up for full access.",
    icon: CheckCircle,
    position: "center",
    gradient: "from-nexuz-green to-nexuz-cyan",
  },
];

interface ProductTourProps {
  onComplete: () => void;
}

const ProductTour = ({ onComplete }: ProductTourProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const step = tourSteps[currentStep];
  const totalSteps = tourSteps.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const handleNext = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleClose();
    }
  }, [currentStep, totalSteps]);

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onComplete, 300);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter") handleNext();
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleNext]);

  // Highlight element
  useEffect(() => {
    if (step.selector) {
      const el = document.querySelector(step.selector);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("tour-highlight");
        return () => el.classList.remove("tour-highlight");
      }
    }
  }, [step]);

  const isCenter = step.position === "center";

  const positionClasses: Record<string, string> = {
    "center": "items-center justify-center",
    "top-left": "items-start justify-start pt-28 pl-6 md:pl-64",
    "top-right": "items-start justify-end pt-28 pr-6",
    "bottom-left": "items-end justify-start pb-20 pl-6 md:pl-64",
    "bottom-right": "items-end justify-end pb-20 pr-6",
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`fixed inset-0 z-[200] flex ${positionClasses[step.position]}`}
          style={{ background: isCenter ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.6)" }}
          onClick={(e) => { if (e.target === e.currentTarget && !isCenter) handleNext(); }}
        >
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="relative w-full max-w-md mx-4"
          >
            {/* Card */}
            <div className="rounded-2xl border border-white/[0.08] backdrop-blur-2xl overflow-hidden"
              style={{ background: "hsl(222 35% 8% / 0.95)" }}
            >
              {/* Progress bar */}
              <div className="h-1 w-full bg-white/[0.06]">
                <motion.div
                  className={`h-full bg-gradient-to-r ${step.gradient}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>

              <div className="p-6">
                {/* Step counter + close */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">
                    Step {currentStep + 1} of {totalSteps}
                  </span>
                  <button
                    onClick={handleClose}
                    className="rounded-lg p-1.5 text-white/30 hover:text-white/60 hover:bg-white/[0.06] transition"
                    aria-label="Close tour"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Icon */}
                <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${step.gradient} shadow-lg`}>
                  <step.icon size={22} className="text-white" />
                </div>

                {/* Content */}
                <h3 className="font-display text-xl font-bold text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-white/50">
                  {step.description}
                </p>

                {/* Navigation */}
                <div className="mt-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {currentStep > 0 && (
                      <button
                        onClick={handlePrev}
                        className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] px-4 py-2.5 text-xs font-semibold text-white/60 transition hover:bg-white/[0.04] hover:text-white"
                      >
                        <ArrowLeft size={13} /> Back
                      </button>
                    )}
                    {currentStep === 0 && (
                      <button
                        onClick={handleClose}
                        className="text-xs text-white/30 hover:text-white/50 transition"
                      >
                        Skip tour
                      </button>
                    )}
                  </div>

                  <button
                    onClick={handleNext}
                    className={`flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110 bg-gradient-to-r ${step.gradient} shadow-lg`}
                  >
                    {currentStep === totalSteps - 1 ? "Start Exploring" : "Next"}
                    <ArrowRight size={13} />
                  </button>
                </div>

                {/* Step dots */}
                <div className="mt-4 flex items-center justify-center gap-1.5">
                  {tourSteps.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentStep(i)}
                      className={`h-1.5 rounded-full transition-all ${
                        i === currentStep
                          ? `w-6 bg-gradient-to-r ${step.gradient}`
                          : i < currentStep
                          ? "w-1.5 bg-white/30"
                          : "w-1.5 bg-white/10"
                      }`}
                      aria-label={`Go to step ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProductTour;
