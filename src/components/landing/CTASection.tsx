import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Shield, X, CheckCircle, QrCode } from "lucide-react";

const CTASection = () => {
  const [showZRAModal, setShowZRAModal] = useState(false);
  const navigate = useNavigate();

  const handleLaunchDemo = () => {
    localStorage.setItem("nexuz-demo", "true");
    localStorage.removeItem("nexuz-company");
    navigate("/onboarding");
  };
  return (
    <section className="border-t border-nexuz-dark-border bg-nexuz-dark py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 text-center">
        <h2 className="mb-4 font-display text-3xl sm:text-4xl font-bold text-primary-foreground lg:text-5xl">
          Ready to let AI <span className="nexuz-gradient-text">run your fleet?</span>
        </h2>
        <p className="mb-8 text-base sm:text-lg text-muted-foreground">
          Join Zambia's leading haulers who have already automated their operations with Nexuz.
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4 mb-8">
          <button
            onClick={handleLaunchDemo}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-base sm:text-lg font-semibold text-primary-foreground transition hover:brightness-110 nexuz-glow focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
            aria-label="Launch interactive demo"
          >
            Launch Demo <ArrowRight size={20} />
          </button>
        </div>

        {/* ZRA Smart Invoice Certified Badge */}
        <div className="mx-auto max-w-md">
          <button
            onClick={() => setShowZRAModal(true)}
            className="w-full rounded-xl border border-nexuz-green/30 bg-nexuz-green/5 px-5 sm:px-6 py-4 transition hover:bg-nexuz-green/10 hover:border-nexuz-green/50 group"
          >
            <div className="flex items-center justify-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-nexuz-green/20 shrink-0">
                <Shield size={20} className="text-nexuz-green" />
              </div>
              <div className="text-left">
                <p className="text-xs sm:text-sm font-bold text-primary-foreground flex items-center gap-1.5 flex-wrap">
                  NEXUZ Ai — ZRA Certified
                  <CheckCircle size={14} className="text-nexuz-green" />
                </p>
                <p className="text-[10px] sm:text-[11px] text-muted-foreground">Click to verify certification</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* ZRA Verification Modal */}
      {showZRAModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4" onClick={() => setShowZRAModal(false)}>
          <div className="w-full max-w-md rounded-2xl border border-nexuz-dark-border bg-nexuz-dark-card shadow-2xl p-5 sm:p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <div className="flex items-center gap-2">
                <Shield size={18} className="text-nexuz-green" />
                <h3 className="font-display text-base sm:text-lg font-bold text-primary-foreground">ZRA Verification</h3>
              </div>
              <button onClick={() => setShowZRAModal(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-nexuz-dark-card-hover transition">
                <X size={14} />
              </button>
            </div>

            <div className="rounded-xl border border-nexuz-green/30 bg-nexuz-green/5 p-4 sm:p-5 mb-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-nexuz-green/20 shrink-0">
                  <CheckCircle size={22} className="text-nexuz-green" />
                </div>
                <div>
                  <p className="text-sm font-bold text-primary-foreground">ZRA Smart Invoice — Certified ✅</p>
                  <p className="text-[11px] text-nexuz-green font-semibold">Active & Valid</p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { label: "Certification ID", value: "ZRA-2026-001" },
                  { label: "Platform", value: "NEXUZ Ai Workstation" },
                  { label: "Date Issued", value: "01 Mar 2026" },
                  { label: "Validity", value: "1 Year (until 01 Mar 2027)", green: true },
                  { label: "Invoice Types", value: "SI · PI · CN · DN", noBorder: true },
                ].map((item, i) => (
                  <div key={i} className={`flex justify-between items-center ${item.noBorder ? "" : "border-b border-nexuz-dark-border pb-2"}`}>
                    <span className="text-xs text-muted-foreground">{item.label}</span>
                    <span className={`font-mono text-xs font-bold ${item.green ? "text-nexuz-green" : "text-primary-foreground"}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg bg-nexuz-dark p-3 border border-nexuz-dark-border">
              <QrCode size={28} className="text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground">QR Reference</p>
                <p className="font-mono text-[11px] font-bold text-primary-foreground truncate">QR-ZM-2026-ZRA-CERT-001</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Scan or visit ZRA portal to verify</p>
              </div>
            </div>

            <button
              onClick={() => setShowZRAModal(false)}
              className="w-full mt-4 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <footer className="mx-auto mt-16 sm:mt-24 max-w-7xl border-t border-nexuz-dark-border px-5 sm:px-6 pt-8 pb-6" role="contentinfo">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <p className="font-display text-sm font-bold text-primary-foreground">
            Nexuz <span className="nexuz-gradient-text">Ai</span>
          </p>
          <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link to="/features" className="text-xs text-muted-foreground hover:text-primary-foreground transition">Features</Link>
            <Link to="/pricing" className="text-xs text-muted-foreground hover:text-primary-foreground transition">Pricing</Link>
            <Link to="/about" className="text-xs text-muted-foreground hover:text-primary-foreground transition">About</Link>
            <Link to="/contact" className="text-xs text-muted-foreground hover:text-primary-foreground transition">Contact</Link>
            <Link to="/blog" className="text-xs text-muted-foreground hover:text-primary-foreground transition">Blog</Link>
            <Link to="/privacy" className="text-xs text-muted-foreground hover:text-primary-foreground transition">Privacy</Link>
            <Link to="/terms" className="text-xs text-muted-foreground hover:text-primary-foreground transition">Terms</Link>
          </nav>
          <p className="text-xs text-muted-foreground">© 2026 Nexuz AI. All rights reserved.</p>
        </div>
      </footer>
    </section>
  );
};

export default CTASection;
