import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import PricingSection from "@/components/landing/PricingSection";
import FAQSection from "@/components/landing/FAQSection";
import CTASection from "@/components/landing/CTASection";

const Pricing = () => (
  <>
    <Helmet>
      <title>Pricing — Nexuz AI | Simple Per-Truck Fleet Management Pricing</title>
      <meta name="description" content="Simple per-truck pricing from $13–$17/month. All features included at every tier." />
      <link rel="canonical" href="https://nexuzai.com/pricing" />
    </Helmet>
    <div className="dark min-h-screen bg-nexuz-dark">
      <LandingNav />
      <div className="pt-20">
        <PricingSection />
        <FAQSection />
        <CTASection />
      </div>
    </div>
  </>
);

export default Pricing;
