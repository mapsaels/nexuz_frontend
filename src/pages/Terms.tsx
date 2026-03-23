import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import Footer from "@/components/landing/Footer";
import { Link } from "react-router-dom";

const Terms = () => (
  <>
    <Helmet>
      <title>Terms of Service — Nexuz AI</title>
      <meta name="description" content="Read Nexuz AI's terms of service covering account usage, pricing, data ownership, ZRA compliance, and liability for our AI fleet management platform." />
      <link rel="canonical" href="https://nexuzai.com/terms" />
    </Helmet>
    <div className="dark min-h-screen bg-nexuz-dark">
      <LandingNav />
      <div className="mx-auto max-w-3xl px-5 sm:px-6 pt-28 pb-16">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground mb-8">Terms of Service</h1>
        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground">
          <p className="text-sm"><strong className="text-primary-foreground">Last Updated:</strong> March 9, 2026</p>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">1. Acceptance of Terms</h2>
            <p className="text-sm leading-relaxed">By accessing or using the NEXUZ Ai platform ("Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use the Service.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">2. Service Description</h2>
            <p className="text-sm leading-relaxed">NEXUZ Ai provides an AI-powered fleet management platform including but not limited to: real-time fleet tracking, workshop management, financial operations, driver management, and ZRA Smart Invoice compliance tools for transport operators in Zambia and the SADC region.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">3. User Accounts</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm">
              <li>You must provide accurate, complete information when creating an account</li>
              <li>You are responsible for maintaining the confidentiality of your login credentials</li>
              <li>Account approval is at the discretion of NEXUZ Ai management</li>
              <li>Demo accounts are provided for evaluation purposes only and contain simulated data</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">4. Subscription & Pricing</h2>
            <p className="text-sm leading-relaxed">Pricing is based on per-truck tiers: Tier 1 (1–15 trucks, $17/truck/mo), Tier 2 (16–30 trucks, $15/truck/mo), Tier 3 (31–75 trucks, $13/truck/mo), and Tier 4 (76+ trucks, custom pricing). All features are included at every tier.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">5. Data Ownership</h2>
            <p className="text-sm leading-relaxed">You retain full ownership of all data you input into the NEXUZ Ai platform. We do not claim any intellectual property rights over your fleet data, financial records, or operational information. You may export your data at any time.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">6. ZRA Compliance</h2>
            <p className="text-sm leading-relaxed">NEXUZ Ai is ZRA Smart Invoice certified (Certification ID: ZRA-2026-001). While we provide tools to assist with compliance, you remain responsible for ensuring your business operations comply with all applicable Zambian tax regulations.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">7. Limitation of Liability</h2>
            <p className="text-sm leading-relaxed">NEXUZ Ai shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of the platform. Our total liability shall not exceed the amount paid by you in the 12 months preceding the claim.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">8. Termination</h2>
            <p className="text-sm leading-relaxed">Either party may terminate the agreement with 30 days written notice. Upon termination, you will have 30 days to export your data before it is permanently deleted from our systems.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">9. Contact</h2>
            <p className="text-sm leading-relaxed">For questions about these terms, contact us at <a href="mailto:Nexuzai2026@gmail.com" className="text-primary hover:underline">Nexuzai2026@gmail.com</a>.</p>
          </section>
        </div>

        <div className="mt-12 border-t border-nexuz-dark-border pt-6">
          <Link to="/" className="text-sm text-primary hover:underline">← Back to Home</Link>
        </div>
      </div>
      <Footer />
    </div>
  </>
);

export default Terms;
