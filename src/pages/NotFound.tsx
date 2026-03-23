import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, ArrowLeft, Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="dark min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, hsl(222 47% 4%) 0%, hsl(222 47% 8%) 50%, hsl(240 30% 6%) 100%)" }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg" style={{ background: "linear-gradient(135deg, hsl(213 94% 48%), hsl(190 90% 42%))" }}>
          <Zap size={28} className="text-white" />
        </div>
        <h1 className="font-display text-7xl font-bold text-primary mb-2">404</h1>
        <p className="text-lg font-semibold text-primary-foreground mb-2">Route not found</p>
        <p className="text-sm text-muted-foreground mb-8">
          The page <span className="font-mono text-xs text-primary/70 bg-primary/10 px-1.5 py-0.5 rounded">{location.pathname}</span> doesn't exist.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 nexuz-glow focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <Home size={16} /> Go Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-6 py-3 text-sm font-medium text-primary-foreground transition hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <ArrowLeft size={16} /> Go Back
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
