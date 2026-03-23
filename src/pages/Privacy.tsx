import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import Footer from "@/components/landing/Footer";
import { Link } from "react-router-dom";

const PrivacyPolicy = () => (
  <>
    <Helmet>
      <title>Privacy Policy — Nexuz AI</title>
      <meta name="description" content="Read Nexuz AI's privacy policy covering data collection, security, retention, and your rights when using our AI fleet management platform." />
      <link rel="canonical" href="https://nexuzai.com/privacy" />
    </Helmet>
    <div className="dark min-h-screen bg-nexuz-dark">
      <LandingNav />
      <div className="mx-auto max-w-3xl px-5 sm:px-6 pt-28 pb-16">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground mb-8">Privacy Policy</h1>
        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground">
          <p className="text-sm"><strong className="text-primary-foreground">Last Updated:</strong> March 9, 2026</p>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">1. Information We Collect</h2>
            <p className="text-sm leading-relaxed">We collect information you provide when creating an account, including your name, email address, company name, and fleet details. We also collect usage data such as dashboard interactions, feature usage patterns, and device information to improve our platform.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">2. How We Use Your Information</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm">
              <li>To provide and maintain the NEXUZ Ai platform services</li>
              <li>To process your fleet management operations and generate reports</li>
              <li>To send you operational alerts, notifications, and AI-generated insights</li>
              <li>To ensure ZRA Smart Invoice compliance for Zambian operations</li>
              <li>To improve our platform through anonymized usage analytics</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">3. Data Security</h2>
            <p className="text-sm leading-relaxed">We implement industry-standard security measures including encryption in transit and at rest, role-based access controls, and regular security audits. Your fleet data, financial records, and operational information are stored securely and are never shared with third parties without your explicit consent.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">4. Data Retention</h2>
            <p className="text-sm leading-relaxed">We retain your data for as long as your account is active or as needed to provide services. Upon account deletion, your data will be permanently removed within 30 days, except where retention is required by law (e.g., ZRA compliance records).</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">5. Your Rights</h2>
            <p className="text-sm leading-relaxed">You have the right to access, correct, or delete your personal data. You may export your fleet data at any time through the platform. To exercise these rights, contact us at support@nexuzai.com.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-primary-foreground mt-8 mb-3">6. Contact Us</h2>
            <p className="text-sm leading-relaxed">For privacy-related inquiries, please contact us at <a href="mailto:Nexuzai2026@gmail.com" className="text-primary hover:underline">Nexuzai2026@gmail.com</a>.</p>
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

export default PrivacyPolicy;
