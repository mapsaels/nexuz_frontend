import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import FeaturesSection from "@/components/landing/FeaturesSection";
import DashboardPreview from "@/components/landing/DashboardPreview";
import CTASection from "@/components/landing/CTASection";

const Features = () => (
  <>
    <Helmet>
      <title>Features — Nexuz AI | AI Fleet Management & Automation</title>
      <meta name="description" content="Explore Nexuz AI features: Hardlock System, Virtual Workshop, ZRA Smart Invoice, GPS tracking, AI alerts, trip analytics, and role-based dashboards." />
      <link rel="canonical" href="https://nexuzai.com/features" />
    </Helmet>
    <div className="dark min-h-screen bg-nexuz-dark">
      <LandingNav />
      <div className="pt-20">
        <FeaturesSection />
        <DashboardPreview />
        <CTASection />
      </div>
    </div>
  </>
);

export default Features;
