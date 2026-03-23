import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import DashboardPreview from "@/components/landing/DashboardPreview";
import DepartmentsSection from "@/components/landing/DepartmentsSection";
import ResultsSection from "@/components/landing/ResultsSection";
import PricingSection from "@/components/landing/PricingSection";
import SocialProofSection from "@/components/landing/SocialProofSection";
import FAQSection from "@/components/landing/FAQSection";
import CTASection from "@/components/landing/CTASection";

const Index = () => (
  <>
    <Helmet>
      <title>Nexuz AI — AI Business Automation Platform | Fleet, Staff & Operations</title>
      <meta name="description" content="Nexuz AI is an AI-powered business automation platform for fleet management, workflow automation, intelligent dashboards, and ZRA Smart Invoice compliance across Zambia & SADC." />
      <link rel="canonical" href="https://nexuzai.com" />
    </Helmet>
    <div className="dark min-h-screen bg-nexuz-dark">
      <LandingNav />
      <HeroSection />
      <FeaturesSection />
      <DashboardPreview />
      <DepartmentsSection />
      <ResultsSection />
      <PricingSection />
      <SocialProofSection />
      <FAQSection />
      <CTASection />
    </div>
  </>
);

export default Index;
