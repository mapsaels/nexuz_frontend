import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import Footer from "@/components/landing/Footer";

const Blog = () => (
  <>
    <Helmet>
      <title>Blog — Nexuz AI | Fleet Management & AI Automation Insights</title>
      <meta name="description" content="Read the latest insights on AI fleet management, workflow automation, ZRA compliance, and logistics technology from the Nexuz AI team." />
      <link rel="canonical" href="https://nexuzai.com/blog" />
    </Helmet>
    <div className="dark min-h-screen bg-nexuz-dark">
      <LandingNav />
      <main className="pt-20">
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-5 sm:px-6 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">Blog</p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-primary-foreground mb-5">
                Insights & <span className="nexuz-gradient-text">Updates</span>
              </h1>
              <div className="nexuz-card-dark rounded-2xl p-10 sm:p-14 mt-10">
                <FileText size={40} className="text-primary mx-auto mb-4" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-primary-foreground mb-2">Coming Soon</h2>
                <p className="text-sm text-muted-foreground">
                  We're preparing articles on AI fleet management, ZRA compliance tips, and SADC logistics insights. Stay tuned!
                </p>
              </div>
            </motion.div>
          </div>
        </section>
        <Footer />
      </main>
    </div>
  </>
);

export default Blog;
