import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Zap, Download } from "lucide-react";

const LandingNav = () => {
  const [open, setOpen] = useState(false);
  const links = [
    { label: "Home", href: "/" },
    { label: "Features", href: "/features" },
    { label: "Pricing", href: "/pricing" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Blog", href: "/blog" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-nexuz-dark-border bg-nexuz-dark/80 backdrop-blur-xl" aria-label="Main navigation">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg sm:text-xl font-bold text-primary-foreground" aria-label="Nexuz AI Home">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-md" aria-hidden="true">
            <Zap size={14} className="text-primary-foreground" />
          </div>
          Nexuz <span className="nexuz-gradient-text">Ai</span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link key={l.label} to={l.href} className="text-sm text-muted-foreground transition-colors hover:text-primary-foreground">
              {l.label}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/install" className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition hover:bg-primary/20">
            <Download size={14} /> Get App
          </Link>
          <Link to="/auth" className="rounded-lg border border-nexuz-dark-border px-4 py-2 text-sm text-primary-foreground transition hover:bg-nexuz-dark-card">
            Login
          </Link>
          <Link to="/auth?mode=signup" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:brightness-110 nexuz-glow">
            Sign Up
          </Link>
        </div>
        <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-primary-foreground md:hidden hover:bg-nexuz-dark-card transition" aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-nexuz-dark-border bg-nexuz-dark/95 backdrop-blur-xl px-5 py-5 md:hidden animate-fade-in">
          {links.map((l) => (
            <Link key={l.label} to={l.href} onClick={() => setOpen(false)} className="block rounded-lg py-3 px-3 text-base font-medium text-muted-foreground hover:text-primary-foreground hover:bg-nexuz-dark-card transition">
              {l.label}
            </Link>
          ))}
          <div className="mt-4 flex flex-col gap-2.5 border-t border-nexuz-dark-border pt-4">
            <Link to="/auth" onClick={() => setOpen(false)} className="rounded-xl border border-nexuz-dark-border px-4 py-3 text-center text-sm font-medium text-primary-foreground hover:bg-nexuz-dark-card transition">
              Login
            </Link>
            <Link to="/auth?mode=signup" onClick={() => setOpen(false)} className="rounded-xl bg-primary px-4 py-3 text-center text-sm font-bold text-primary-foreground nexuz-glow transition hover:brightness-110">
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default LandingNav;
