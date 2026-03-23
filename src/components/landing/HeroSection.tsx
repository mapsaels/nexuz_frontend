import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Truck, Shield, Sparkles, UserPlus } from "lucide-react";
const heroBgVideo = "/videos/hero-bg-robot.mp4";

const stats = [
  { icon: TrendingUp, value: "97.1%", label: "Uptime" },
  { icon: Truck, value: "84.7%", label: "Fleet Utilization" },
  { icon: Shield, value: "100%", label: "Compliance Rate" },
];

const HeroSection = () => {
  const navigate = useNavigate();

  const handleLaunchDemo = () => {
    localStorage.setItem("nexuz-demo", "true");
    localStorage.removeItem("nexuz-company");
    navigate("/onboarding");
  };

  return (
    <section className="nexuz-hero-gradient relative min-h-screen overflow-hidden pt-20 md:pt-24">
      <div className="absolute inset-0 bg-nexuz-dark flex items-center justify-center">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
          aria-hidden="true"
        >
          <source src={heroBgVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(222_47%_4%/0.3)] via-[hsl(222_47%_4%/0.15)] to-[hsl(222_47%_4%/0.6)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 py-16 sm:py-20 lg:py-32">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div className="mb-5 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2.5 sm:gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 backdrop-blur">
              <Sparkles size={13} className="text-primary" />
              <span className="text-xs sm:text-sm font-medium text-primary">Fleet Management AI — Built for Zambia</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-nexuz-green/30 bg-nexuz-green/10 px-3.5 py-1.5 backdrop-blur">
              <Shield size={13} className="text-nexuz-green" />
              <span className="text-xs sm:text-sm font-bold text-nexuz-green">ZRA Smart Invoice Certified</span>
            </div>
          </div>
          <h1 className="mb-5 sm:mb-6 max-w-3xl font-display text-[2.5rem] sm:text-5xl font-bold leading-[1.1] text-primary-foreground lg:text-7xl">
            Fleet, Staff, and Operations —<br />
            <span className="nexuz-gradient-text">All in One View.</span>
          </h1>
          <p className="mb-7 sm:mb-8 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
            From dispatch to delivery, from workshop to payroll — one intelligent platform manages every truck, every driver, every kwacha.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              onClick={handleLaunchDemo}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-4 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:brightness-110 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 nexuz-glow text-base focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
              aria-label="Launch interactive demo"
            >
              Launch Demo <ArrowRight size={18} />
            </button>
            <Link
              to="/auth?mode=signup"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 backdrop-blur-sm px-7 py-4 font-semibold text-primary-foreground transition-all hover:bg-primary/20 hover:border-primary/60 text-base focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
              aria-label="Create a new account"
            >
              <UserPlus size={18} /> Sign Up
            </Link>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-12 sm:mt-16 grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-3"
        >
          {stats.map((s, i) => (
            <div key={i} className="nexuz-card-dark flex items-center gap-4 rounded-xl p-4 sm:p-5 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
              <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary" aria-hidden="true">
                <s.icon size={20} />
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-bold text-primary-foreground">{s.value}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
