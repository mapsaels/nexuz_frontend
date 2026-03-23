import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-nexuz-dark-border bg-nexuz-dark px-5 sm:px-6 pt-8 pb-6" role="contentinfo">
    <div className="mx-auto max-w-7xl flex flex-col items-center gap-6 md:flex-row md:justify-between">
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
);

export default Footer;
