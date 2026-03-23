import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Download, Smartphone, Monitor, CheckCircle2, ArrowLeft, Share, MoreVertical, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const Install = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua));

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setDeferredPrompt(null);
  };

  return (
    <div className="dark min-h-screen flex flex-col items-center justify-center p-6" style={{ background: "linear-gradient(135deg, hsl(222 47% 4%) 0%, hsl(222 47% 8%) 50%, hsl(240 30% 6%) 100%)" }}>
      <Helmet>
        <title>Install Nexuz AI App</title>
        <meta name="description" content="Download the Nexuz AI app to your device for instant access to fleet management, dashboards, and AI-powered operations." />
      </Helmet>

      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 h-[400px] w-[400px] rounded-full blur-[180px] pointer-events-none bg-primary/10" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary-foreground transition mb-8">
          <ArrowLeft size={16} /> Back to website
        </Link>

        <div className="rounded-2xl border border-white/[0.06] p-8 backdrop-blur-xl" style={{ background: "hsl(222 35% 8% / 0.8)" }}>
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[hsl(190_90%_42%)] shadow-lg shadow-primary/30">
              <Zap size={28} className="text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-primary-foreground">
              Install Nexuz AI
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Get instant access from your home screen
            </p>
          </div>

          {isInstalled ? (
            <div className="text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-nexuz-green/20">
                <CheckCircle2 size={32} className="text-nexuz-green" />
              </div>
              <h2 className="text-lg font-bold text-primary-foreground">Already Installed!</h2>
              <p className="text-sm text-muted-foreground">Nexuz AI is on your home screen. Open it anytime for instant access.</p>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:brightness-110"
              >
                Open Dashboard
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Benefits */}
              <div className="space-y-3">
                {[
                  { icon: Smartphone, text: "Works like a native app on your phone" },
                  { icon: Monitor, text: "Also installable on desktop" },
                  { icon: Download, text: "No app store needed — instant install" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <item.icon size={16} className="text-primary" />
                    </div>
                    <span className="text-sm text-primary-foreground/80">{item.text}</span>
                  </div>
                ))}
              </div>

              {/* Install button or instructions */}
              {deferredPrompt ? (
                <button
                  onClick={handleInstall}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[hsl(190_90%_42%)] py-3.5 text-sm font-bold text-white transition hover:brightness-110 hover:-translate-y-0.5 shadow-lg shadow-primary/30"
                >
                  <Download size={18} /> Install Nexuz AI
                </button>
              ) : isIOS ? (
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/40">On iPhone / iPad</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-sm text-primary-foreground/80">
                      <Share size={16} className="shrink-0 text-primary" />
                      <span>Tap the <strong>Share</strong> button in Safari</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-primary-foreground/80">
                      <Download size={16} className="shrink-0 text-primary" />
                      <span>Select <strong>"Add to Home Screen"</strong></span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-primary-foreground/80">
                      <CheckCircle2 size={16} className="shrink-0 text-nexuz-green" />
                      <span>Tap <strong>"Add"</strong> to install</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/40">On Android / Desktop</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-sm text-primary-foreground/80">
                      <MoreVertical size={16} className="shrink-0 text-primary" />
                      <span>Open the <strong>browser menu</strong> (⋮)</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-primary-foreground/80">
                      <Download size={16} className="shrink-0 text-primary" />
                      <span>Select <strong>"Install app"</strong> or <strong>"Add to Home Screen"</strong></span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-primary-foreground/80">
                      <CheckCircle2 size={16} className="shrink-0 text-nexuz-green" />
                      <span>Confirm to install</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Install;
