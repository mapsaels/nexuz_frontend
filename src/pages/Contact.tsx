import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import { motion } from "framer-motion";
import { Mail, MessageSquare, MapPin } from "lucide-react";
import Footer from "@/components/landing/Footer";

const Contact = () => (
  <>
    <Helmet>
      <title>Contact Nexuz AI — Get in Touch</title>
      <meta name="description" content="Contact the Nexuz AI team for sales inquiries, support, or partnership opportunities. We're here to help you automate your fleet operations." />
      <link rel="canonical" href="https://nexuzai.com/contact" />
    </Helmet>
    <div className="dark min-h-screen bg-nexuz-dark">
      <LandingNav />
      <main className="pt-20">
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-5 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-14">
              <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">Contact</p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-primary-foreground mb-5">
                Get in <span className="nexuz-gradient-text">Touch</span>
              </h1>
              <p className="mx-auto max-w-xl text-base text-muted-foreground">
                Ready to automate your fleet? Have questions? We'd love to hear from you.
              </p>
            </motion.div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {[
                { icon: Mail, title: "Email", detail: "Nexuzai2026@gmail.com", href: "mailto:Nexuzai2026@gmail.com" },
                { icon: MessageSquare, title: "Live Demo", detail: "Launch the interactive demo", href: "/onboarding" },
                { icon: MapPin, title: "Region", detail: "Zambia & SADC", href: null },
              ].map((c, i) => (
                <motion.div
                  key={c.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="nexuz-card-dark rounded-xl p-6 text-center"
                >
                  <c.icon size={28} className="text-primary mx-auto mb-3" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-primary-foreground mb-1">{c.title}</h2>
                  {c.href ? (
                    <a href={c.href} className="text-sm text-primary hover:underline">{c.detail}</a>
                  ) : (
                    <p className="text-sm text-muted-foreground">{c.detail}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        <Footer />
      </main>
    </div>
  </>
);

export default Contact;
