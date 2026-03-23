import { motion } from "framer-motion";
import { Clock, Mail, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const PendingApproval = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="dark min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, hsl(222 47% 4%) 0%, hsl(222 47% 8%) 50%, hsl(240 30% 6%) 100%)" }}>
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full blur-[180px] pointer-events-none" style={{ background: "hsl(45 93% 47% / 0.06)" }} />

      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: "easeOut" }} className="relative w-full max-w-sm">
        <div className="rounded-2xl border border-white/[0.06] p-8 backdrop-blur-xl text-center" style={{ background: "hsl(222 35% 8% / 0.8)" }}>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg" style={{ background: "linear-gradient(135deg, hsl(45 93% 47%), hsl(25 95% 53%))" }}>
            <Clock size={24} className="text-white" />
          </div>

          <h1 className="font-display text-2xl font-bold text-white mb-2">Account Pending</h1>
          <p className="text-sm text-white/50 mb-6 leading-relaxed">
            Your account has been created successfully. Our client management team is reviewing your application. You&apos;ll receive an email once approved.
          </p>

          <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 mb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Mail size={14} className="text-white/40" />
              <span className="text-xs text-white/40">Registered email</span>
            </div>
            <p className="text-sm font-medium text-white/70">{user?.email || "-"}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[11px] text-white/30">
              <div className="h-1.5 w-1.5 rounded-full bg-nexuz-green animate-pulse" />
              <span>Typically approved within 24 hours</span>
            </div>
          </div>

          <button onClick={handleSignOut} className="mt-6 flex items-center justify-center gap-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm font-medium text-white/60 hover:bg-white/[0.08] transition">
            <ArrowLeft size={14} /> Back to Home
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default PendingApproval;
