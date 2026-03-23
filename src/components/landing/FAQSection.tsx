import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "What is Nexuz AI?",
    a: "Nexuz AI is an AI-powered business automation platform designed for fleet management, workflow automation, intelligent dashboards, and ZRA Smart Invoice compliance across Zambia and the SADC region.",
  },
  {
    q: "How does Nexuz AI help with fleet management?",
    a: "Nexuz AI provides real-time GPS tracking, AI-powered alerts, trip analytics, driver management, digital job cards, and a virtual workshop module to manage your entire fleet from a single dashboard.",
  },
  {
    q: "Is Nexuz AI ZRA Smart Invoice certified?",
    a: "Yes, Nexuz AI is fully ZRA Smart Invoice certified. It provides automated validation, QR references, and audit-ready tax trails for complete compliance with Zambia Revenue Authority requirements.",
  },
  {
    q: "How much does Nexuz AI cost?",
    a: "Nexuz AI uses simple per-truck pricing starting at $17/truck/month for 1–15 trucks, $15 for 16–30 trucks, and $13 for 31–75 trucks. All features are included at every tier.",
  },
  {
    q: "What roles and departments does Nexuz AI support?",
    a: "Nexuz AI supports Director, Accountant, Transport Manager, and Workshop Manager roles — each with dedicated dashboards, toolsets, and role-based access controls tailored to their department.",
  },
  {
    q: "Can I try Nexuz AI before purchasing?",
    a: "Yes! You can launch an interactive demo directly from our website to explore the full platform before signing up.",
  },
];

const FAQItem = ({ q, a, open, toggle }: { q: string; a: string; open: boolean; toggle: () => void }) => (
  <div className="border-b border-nexuz-dark-border last:border-b-0">
    <button
      onClick={toggle}
      className="flex w-full items-center justify-between py-5 text-left transition hover:text-primary"
      aria-expanded={open}
    >
      <span className="pr-4 text-sm sm:text-base font-semibold text-primary-foreground">{q}</span>
      <ChevronDown
        size={18}
        className={`shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180 text-primary" : ""}`}
      />
    </button>
    <div
      className={`overflow-hidden transition-all duration-300 ${open ? "max-h-40 pb-5" : "max-h-0"}`}
    >
      <p className="text-sm leading-relaxed text-muted-foreground">{a}</p>
    </div>
  </div>
);

const FAQSection = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-nexuz-dark-border bg-nexuz-dark py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-10 text-center">
          <p className="mb-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-primary">FAQ</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground lg:text-5xl">
            Frequently Asked <span className="nexuz-gradient-text">Questions</span>
          </h2>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="nexuz-card-dark rounded-2xl p-5 sm:p-8"
        >
          {faqs.map((faq, i) => (
            <FAQItem
              key={i}
              q={faq.q}
              a={faq.a}
              open={openIdx === i}
              toggle={() => setOpenIdx(openIdx === i ? null : i)}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FAQSection;
