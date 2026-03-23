import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Zap, Mail, Lock, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, accountStatus, isAdmin, signIn, signUp, requestPasswordReset } = useAuth();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">(
    searchParams.get("mode") === "signup" ? "signup" : "login"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    if (isAdmin) {
      navigate("/admin", { replace: true });
      return;
    }

    if (accountStatus === "pending") {
      navigate("/pending", { replace: true });
      return;
    }

    if (user.profile?.is_onboarded) {
      navigate("/dashboard", { replace: true });
    } else {
      localStorage.removeItem("nexuz-company");
      navigate("/onboarding", { replace: true });
    }
  }, [user, accountStatus, isAdmin, navigate]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);

    try {
      if (mode === "forgot") {
        await requestPasswordReset(email);
        toast.success("Password reset request submitted. Check your email.");
        setMode("login");
      } else if (mode === "signup") {
        await signUp(email, password);
        toast.success("Account created. Your access is pending approval.");
        navigate("/pending", { replace: true });
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      toast.error(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = () => {
    toast.info("Google and Apple sign-in are not configured for the Laravel local setup yet.");
  };

  return (
    <>
      <Helmet>
        <title>Sign In - Nexuz AI</title>
        <meta name="description" content="Sign in or create an account to access the Nexuz AI fleet management platform." />
        <link rel="canonical" href="https://nexuzai.com/auth" />
      </Helmet>
      <div className="dark min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, hsl(222 47% 4%) 0%, hsl(222 47% 8%) 50%, hsl(240 30% 6%) 100%)" }}>
        <div className="fixed top-1/3 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full blur-[180px] pointer-events-none" style={{ background: "hsl(213 94% 48% / 0.08)" }} />

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative w-full max-w-sm"
        >
          <div className="rounded-2xl border border-white/[0.06] p-8 backdrop-blur-xl" style={{ background: "hsl(222 35% 8% / 0.8)" }}>
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg" style={{ background: "linear-gradient(135deg, hsl(213 94% 48%), hsl(190 90% 42%))" }}>
                <Zap size={24} className="text-white" />
              </div>
              <h1 className="font-display text-2xl font-bold text-white">
                Nexuz <span style={{ background: "linear-gradient(135deg, hsl(213 94% 48%), hsl(190 90% 50%))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Ai</span>
              </h1>
              <p className="mt-1 text-sm text-white/50">
                {mode === "login" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password"}
              </p>
            </div>

            {mode !== "forgot" && (
              <div className="space-y-2 mb-6">
                <button onClick={handleOAuth} className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm font-medium text-white hover:bg-white/[0.08] transition">
                  <svg className="h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                  Continue with Google
                </button>
                <button onClick={handleOAuth} className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm font-medium text-white hover:bg-white/[0.08] transition">
                  <svg className="h-4 w-4" fill="white" viewBox="0 0 24 24"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
                  Continue with Apple
                </button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/[0.06]" /></div>
                  <div className="relative flex justify-center"><span className="bg-transparent px-3 text-[10px] text-white/30 uppercase tracking-wider">or</span></div>
                </div>
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="space-y-3">
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" required className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-white/20 focus:ring-1 transition" />
              </div>

              {mode !== "forgot" && (
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required minLength={6} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-10 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-white/20 focus:ring-1 transition" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              )}

              {mode === "login" && (
                <div className="flex items-center justify-end">
                  <button type="button" onClick={() => setMode("forgot")} className="text-[11px] text-white/40 hover:text-white/60 transition">Forgot password?</button>
                </div>
              )}

              <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition-all hover:brightness-110 disabled:opacity-50" style={{ background: "linear-gradient(135deg, hsl(213 94% 48%), hsl(190 90% 42%))", boxShadow: "0 8px 30px hsl(213 94% 48% / 0.3)" }}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : <>{mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : "Send Reset Link"} <ArrowRight size={16} /></>}
              </button>
            </form>

            <p className="mt-6 text-center text-[11px] text-white/40">
              {mode === "login" ? (
                <>Don't have an account? <button onClick={() => setMode("signup")} className="text-white/70 hover:text-white font-medium">Sign up</button></>
              ) : mode === "signup" ? (
                <>Already have an account? <button onClick={() => setMode("login")} className="text-white/70 hover:text-white font-medium">Sign in</button></>
              ) : (
                <button onClick={() => setMode("login")} className="text-white/70 hover:text-white font-medium">Back to sign in</button>
              )}
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Auth;
