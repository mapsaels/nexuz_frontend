import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import { motion } from "framer-motion";
import { Zap, Target, Users, Globe } from "lucide-react";
import CTASection from "@/components/landing/CTASection";
import Footer from "@/components/landing/Footer";

const values = [
  { icon: Target, title: "Mission", desc: "To digitize and automate fleet operations across Zambia and the SADC region, empowering businesses with AI-driven insights and compliance." },
  { icon: Users, title: "Built for Operators", desc: "Every feature is designed by people who understand haulage — from dispatch to delivery, from workshop to payroll." },
  { icon: Globe, title: "SADC Focus", desc: "Purpose-built for the corridors, regulations, and realities of Southern African transport and logistics." },
  { icon: Zap, title: "AI-First", desc: "Intelligent automation at every layer — alerts, analytics, compliance, and decision support powered by AI." },
];

const About = () => (
  <>
    <Helmet>
      <title>About Nexuz AI — AI Fleet Management for Zambia & SADC</title>
      <meta name="description" content="Learn about Nexuz AI's mission to digitize fleet operations across Zambia and SADC with AI-powered dashboards, workflow automation, and ZRA compliance." />
      <link rel="canonical" href="https://nexuzai.com/about" />
    </Helmet>
    <div className="dark min-h-screen bg-nexuz-dark">
      <LandingNav />
      <main className="pt-20">
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-4xl px-5 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-14">
              <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">About Us</p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-primary-foreground mb-5">
                The Future of Fleet Management in <span className="nexuz-gradient-text">Africa</span>
              </h1>
              <p className="mx-auto max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
                Nexuz AI was founded to solve a simple problem: fleet operators in Zambia and the SADC region deserve modern, intelligent tools — not spreadsheets and guesswork.
              </p>
            </motion.div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {values.map((v, i) => (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="nexuz-card-dark rounded-xl p-6 sm:p-8"
                >
                  <v.icon size={28} className="text-primary mb-3" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-primary-foreground mb-2">{v.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{v.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        <CTASection />
        <Footer />
      </main>
    </div>
  </>
);

export default About;
