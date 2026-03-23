import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Zap, Lock, ArrowRight, Loader2, Mail } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { resetPassword } = useAuth();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);
  const email = useMemo(() => searchParams.get("email") || "", [searchParams]);
  const ready = !!token && !!email;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6 || !ready) return;
    setLoading(true);
    try {
      await resetPassword(token, email, password);
      toast.success("Password updated. Redirecting to sign in...");
      setTimeout(() => navigate("/auth", { replace: true }), 1200);
    } catch (err: any) {
      toast.error(err.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="dark min-h-screen flex items-center justify-center" style={{ background: "hsl(222 47% 6%)" }}>
        <p className="text-white/50 text-sm">Invalid or expired reset link.</p>
      </div>
    );
  }

  return (
    <div className="dark min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, hsl(222 47% 4%) 0%, hsl(222 47% 8%) 50%, hsl(240 30% 6%) 100%)" }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="rounded-2xl border border-white/[0.06] p-8 backdrop-blur-xl" style={{ background: "hsl(222 35% 8% / 0.8)" }}>
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "linear-gradient(135deg, hsl(213 94% 48%), hsl(190 90% 42%))" }}>
              <Zap size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">Set New Password</h1>
            <p className="mt-2 flex items-center justify-center gap-2 text-xs text-white/40">
              <Mail size={12} /> {email}
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="relative">
              <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="New password (min 6 chars)" required minLength={6} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-white/20 focus:ring-1 transition" />
            </div>
            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition-all hover:brightness-110 disabled:opacity-50" style={{ background: "linear-gradient(135deg, hsl(213 94% 48%), hsl(190 90% 42%))" }}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <>Update Password <ArrowRight size={16} /></>}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
